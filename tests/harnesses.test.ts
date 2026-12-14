import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  DEFAULT_HARNESS_STATES,
  HARNESS_PRESETS,
  classifyHarnessHash,
  controlPlaneCompareKey,
  decodeHarnessFragment,
  encodeHarnessFragment,
  evaluateHarnesses,
  matchHarnessPreset,
  providerCompareKey,
} from '../src/core/harnessFilter.ts';
import type { HarnessComparisonRecord, HarnessFilterState, HarnessRecord, HarnessWorkflowGuide, ToolRecord } from '../src/core/types.ts';

const HARNESSES: readonly HarnessRecord[] = JSON.parse(
  readFileSync('src/data/harnesses.json', 'utf8'),
);

const HARNESS_COMPARE = HARNESSES.filter((h): h is HarnessComparisonRecord => h.kind === 'harness');

test('organization mode with GitHub Copilot and sanctioned auth excludes impersonating harnesses with reasons', () => {
  const result = evaluateHarnesses(HARNESS_COMPARE, DEFAULT_HARNESS_STATES.organization);
  const matchedIds = result.matched.map(({ harness }) => harness.id);
  const excludedById = new Map(result.excluded.map((item) => [item.harness.id, item.reasons]));

  assert.equal(matchedIds[0], 'copilot-cli', 'GitHub Copilot CLI should rank first for sanctioned Copilot Enterprise');
  assert.ok(matchedIds.includes('opencode'), 'OpenCode is an official GitHub Copilot partner');
  assert.ok(matchedIds.includes('cline'), 'Cline uses the official VS Code Language Model API');

  assert.ok(excludedById.has('pi'), 'Pi must be excluded under sanctioned auth');
  assert.match(excludedById.get('pi')![0], /impersonates/i);
  assert.ok(excludedById.has('oh-my-pi'), 'Oh My Pi must be excluded under sanctioned auth');
  assert.match(excludedById.get('oh-my-pi')![0], /impersonates/i);
  assert.ok(excludedById.has('claude-code'), 'Claude Code has no native GitHub Copilot route');
});

test('turning off sanctionedOnly in individual mode lets impersonating Copilot routes appear with caution', () => {
  const state: HarnessFilterState = {
    mode: 'individual',
    providers: ['github-copilot'],
    sanctionedOnly: false,
    requirements: [],
  };
  const result = evaluateHarnesses(HARNESS_COMPARE, state);
  const omp = result.matched.find(({ harness }) => harness.id === 'oh-my-pi');
  const pi = result.matched.find(({ harness }) => harness.id === 'pi');

  assert.ok(omp, 'Oh My Pi should match when sanctionedOnly is off');
  assert.equal(omp.fitTone, 'violet');
  assert.ok(pi, 'Pi should match when sanctionedOnly is off');
  assert.equal(pi.fitTone, 'violet');
});

test('hard requirements remove harnesses that fail them and record clear reasons', () => {
  const state: HarnessFilterState = {
    mode: 'individual',
    providers: [],
    sanctionedOnly: false,
    requirements: ['cross-harness', 'os-sandbox'],
  };
  const result = evaluateHarnesses(HARNESS_COMPARE, state);
  assert.ok(result.matched.length > 0);
  for (const { harness } of result.matched) {
    assert.ok(harness.surfaces.acpClient === 'yes' || harness.surfaces.acpClient === 'partial');
    assert.equal(harness.agentic.osSandbox, 'yes');
  }
  const opencode = result.excluded.find(({ harness }) => harness.id === 'opencode');
  assert.ok(opencode);
  assert.ok(opencode.reasons.length >= 1);
});

test('harness filter fragment encodes, decodes, and matches presets cleanly', () => {
  for (const preset of HARNESS_PRESETS) {
    assert.equal(matchHarnessPreset(preset.state)?.id, preset.id);
    const encoded = encodeHarnessFragment(preset.state, 'surfaces', ['opencode', 'oh-my-pi', 'pi']);
    const decoded = decodeHarnessFragment(encoded);
    assert.deepEqual(decoded.state, preset.state);
    assert.equal(decoded.tab, 'surfaces');
    assert.deepEqual(decoded.compareIds, ['opencode', 'oh-my-pi', 'pi']);
  }

  const invalid = decodeHarnessFragment('#mode=bogus&providers=unknown,github-copilot&sanctioned=0&req=nope,os-sandbox&cmp=BAD!,opencode');
  assert.equal(invalid.state.mode, 'organization');
  assert.deepEqual(invalid.state.providers, ['github-copilot']);
  assert.equal(invalid.state.sanctionedOnly, false);
  assert.deepEqual(invalid.state.requirements, ['os-sandbox']);
  assert.equal(invalid.compareIds, null);
});

test('shared harness comparison links preserve differences mode', () => {
  const state = DEFAULT_HARNESS_STATES.individual;
  const ids = ['copilot-cli', 'cursor-agent'];
  const encoded = encodeHarnessFragment(state, 'surfaces', ids, true);
  assert.match(encoded, /&diff=1$/);
  assert.deepEqual(decodeHarnessFragment(encoded), { state, tab: 'surfaces', compareIds: ids, onlyDifferences: true });
  assert.equal(decodeHarnessFragment(encodeHarnessFragment(state, 'auth', ids)).onlyDifferences, false);
  assert.equal(decodeHarnessFragment('#mode=ind&diff=0').onlyDifferences, false);
  assert.equal(decodeHarnessFragment('#harness-compare').onlyDifferences, false);
});

test('control plane comparison uses tool IDs even when counts match', () => {
  const tools: ToolRecord[] = JSON.parse(readFileSync('src/data/tools.json', 'utf8'));
  const copilot = controlPlaneCompareKey('copilot-cli', tools);
  const cursor = controlPlaneCompareKey('cursor-agent', tools);
  assert.equal(copilot.split(',').length, cursor.split(',').length);
  assert.equal(copilot, controlPlaneCompareKey('copilot-cli', tools.filter((t) => t.category === 'control-plane')));
  assert.equal(cursor, controlPlaneCompareKey('cursor-agent', tools.filter((t) => t.category === 'control-plane')));
  assert.notEqual(copilot, cursor);
  assert.equal(controlPlaneCompareKey('copilot-cli', [...tools].reverse()), copilot);
});

test('the canonical registry contains 17 comparable harnesses and one protocol', () => {
  assert.deepEqual(HARNESSES.filter((h) => h.kind === 'protocol').map((h) => h.id), ['acp-protocol']);
  for (const entry of HARNESSES) {
    assert.match(entry.verifiedAt, /^\d{4}-\d{2}-\d{2}$/);
    for (const field of ['starsLabel', 'latestRelease', 'wrapsOrImportedBy']) assert.ok(!(field in entry));
  }
  const ids = new Set(HARNESSES.map(({ id }) => id));
  assert.equal(HARNESS_COMPARE.length, 17);
  assert.equal(ids.size, HARNESSES.length);
  for (const entry of HARNESS_COMPARE) {
    assert.ok(entry.sources.length > 0, `${entry.id} must have at least one primary source`);
  }
});

test('featured harness workflows link to valid presets and harness IDs', () => {
  const workflows = JSON.parse(readFileSync('src/data/harness-workflows.json', 'utf8'));
  const presetIds = new Set(HARNESS_PRESETS.map(({ id }) => id));
  const compareIds = new Set(HARNESS_COMPARE.map(({ id }) => id));
  assert.ok(workflows.length >= 3);
  for (const wf of workflows) {
    assert.ok(presetIds.has(wf.presetId), `Unknown presetId ${wf.presetId}`);
    for (const path of wf.paths) {
      for (const hId of path.harnessIds) {
        assert.ok(compareIds.has(hId), `Unknown harnessId ${hId}`);
      }
    }
  }
});

test('classifyHarnessHash keeps section anchors separate from state fragments and tab panels', () => {
  assert.deepEqual(classifyHarnessHash('#mode=ind&cmp=opencode,oh-my-pi,pi'), { kind: 'state' });
  assert.deepEqual(classifyHarnessHash('#panel-surfaces'), { kind: 'tab', tab: 'surfaces' });
  assert.deepEqual(classifyHarnessHash('#harness-compare'), { kind: 'anchor' });
  assert.deepEqual(classifyHarnessHash('#harness-finder'), { kind: 'anchor' });
  assert.deepEqual(classifyHarnessHash('#harness-comparison'), { kind: 'anchor' });
  assert.deepEqual(classifyHarnessHash(''), { kind: 'anchor' });
});

test('providerCompareKey keeps distinct auth notes visible under Show only differences', () => {
  const byId = new Map(HARNESS_COMPARE.map((h) => [h.id, h]));
  const omp = byId.get('oh-my-pi')!;
  const pi = byId.get('pi')!;

  assert.equal(omp.providers['github-copilot'].status, 'impersonation');
  assert.equal(pi.providers['github-copilot'].status, 'impersonation');
  assert.notEqual(
    providerCompareKey(omp.providers['github-copilot']),
    providerCompareKey(pi.providers['github-copilot']),
    'Oh My Pi and Pi spoof different OAuth client IDs and must stay visible under Show only differences',
  );

  assert.equal(
    providerCompareKey({ status: 'no', summary: 'Not supported in harness A.' }),
    providerCompareKey({ status: 'no', summary: 'Not supported in harness B.' }),
    'Unavailable routes with no visible detail should collapse as equal',
  );
  assert.equal(
    providerCompareKey({ status: 'unverified', summary: 'Unverified A.' }),
    providerCompareKey({ status: 'unverified', summary: 'Unverified B.' }),
    'Unverified routes with no visible detail should collapse as equal',
  );
});

test('Google AI Ultra pilot apps have an official amber route, and unlisted harnesses stay unavailable', () => {
  const byId = new Map(HARNESS_COMPARE.map((h) => [h.id, h]));
  for (const id of ['opencode', 'pi', 'hermes', 'oh-my-pi']) {
    const route = byId.get(id)!.providers['google-ai-plan'];
    assert.equal(route.status, 'official', `${id} is on Google's 7-app Ultra pilot list`);
    assert.equal(route.tone, 'amber', `${id} carries the Unpaid Services and Pro exclusion caveat`);
    assert.match(route.summary, /Google AI Pro is not eligible/);
    assert.match(route.summary, /2027-01-09/);
  }
  for (const id of ['claude-code', 'codex-cli', 'cline']) {
    assert.equal(byId.get(id)!.providers['google-ai-plan'].status, 'no', `${id} is not on the Ultra pilot list`);
  }
  assert.equal(byId.get('antigravity-cli')!.providers['google-ai-plan'].status, 'native');
});

const WORKFLOWS: readonly HarnessWorkflowGuide[] = JSON.parse(
  readFileSync('src/data/harness-workflows.json', 'utf8'),
);

test('featured harness workflows have a verification date and no marketing overstatements', () => {
  const banned = [/zero tos friction/i, /already approved in most orgs/i, /already-approved/i, /zero-retention terms/i];
  for (const wf of WORKFLOWS) {
    assert.match(wf.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, `${wf.id}: Enter verifiedAt as YYYY-MM-DD.`);
    assert.equal(new Date(`${wf.verifiedAt}T00:00:00Z`).toISOString().slice(0, 10), wf.verifiedAt);
    const text = JSON.stringify(wf);
    for (const pattern of banned) assert.doesNotMatch(text, pattern, `${wf.id}: Remove the overstatement ${pattern}.`);
  }
});

test('featured workflow presets disclose each named harness that they exclude', () => {
  // The presets stay strict. The Harnesses page shows these exclusions on each path card.
  const expected: Record<string, string[]> = {
    'org-copilot-wsl-migration': [],
    'org-cloud-tenants': ['goose', 'opencode'],
    'ind-multi-sub': ['deepseek-harness', 'qwen-code'],
  };
  assert.deepEqual(WORKFLOWS.map(({ id }) => id).sort(), Object.keys(expected).sort());
  for (const wf of WORKFLOWS) {
    const preset = HARNESS_PRESETS.find(({ id }) => id === wf.presetId)!;
    const result = evaluateHarnesses(HARNESS_COMPARE, preset.state);
    const matched = new Set(result.matched.map(({ harness }) => harness.id));
    const excluded = new Map(result.excluded.map(({ harness, reasons }) => [harness.id, reasons]));
    const named = [...new Set(wf.paths.flatMap(({ harnessIds }) => harnessIds))];
    for (const id of named) {
      assert.ok(matched.has(id) !== excluded.has(id), `${wf.id}: ${id} must be either matched or excluded.`);
      if (excluded.has(id)) assert.ok(excluded.get(id)!.length > 0, `${wf.id}: ${id} needs an exclusion reason.`);
    }
    assert.deepEqual(named.filter((id) => excluded.has(id)).sort(), expected[wf.id], wf.id);
  }
  const sandbox = (id: string) => HARNESS_COMPARE.find((h) => h.id === id)!.agentic.osSandbox;
  assert.notEqual(sandbox('goose'), 'yes', 'Do not mark a sandbox as verified to fit a preset.');
  assert.notEqual(sandbox('opencode'), 'yes', 'Do not mark a sandbox as verified to fit a preset.');
});
