import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { evaluateHarnesses } from '../src/core/harnessFilter.ts';
import { isCalendarDay, pilotStatus, resolveHarnessPilots, resolveToolPilots } from '../src/core/notices.ts';
import { DEFAULT_PROFILE, rankTools } from '../src/core/scoring.ts';
import type { HarnessComparisonRecord, PilotNotice, ToolRecord } from '../src/core/types.ts';
import { routesFor } from '../src/ui/bifrostCanvas.ts';

const notices: PilotNotice[] = JSON.parse(readFileSync('src/data/notices.json', 'utf8'));
const tools: ToolRecord[] = JSON.parse(readFileSync('src/data/tools.json', 'utf8'));
const harnesses: HarnessComparisonRecord[] = JSON.parse(readFileSync('src/data/harnesses.json', 'utf8'))
  .filter((entry: { kind: string }) => entry.kind === 'harness');
const notice = notices[0];
const before = new Date('2026-12-08T23:59:59.999Z');
const lastDay = new Date('2027-01-09T23:59:59.999Z');
const after = new Date('2027-01-10T00:00:00.000Z');

test('the pilot starts and ends on inclusive UTC calendar days', () => {
  assert.equal(pilotStatus(notice, before), 'upcoming');
  assert.equal(pilotStatus(notice, new Date('2026-12-09T00:00:00Z')), 'active');
  assert.equal(pilotStatus(notice, lastDay), 'active');
  assert.equal(pilotStatus(notice, after), 'expired');
});

test('malformed dates cannot activate a pilot route', () => {
  assert.equal(isCalendarDay('2028-02-29'), true);
  const opencode = tools.find(({ id }) => id === 'opencode')!;
  for (const endsAt of ['2027-02-29', '2027-01-09T00:00:00Z', '2027-1-09', '2027-01-09\n', '', '2026-12-08']) {
    const invalid = { ...notice, endsAt };
    assert.equal(pilotStatus(invalid, lastDay), 'invalid');
    const route = resolveToolPilots(opencode, [invalid], lastDay).subscriptions['google-ai-pro'];
    assert.equal(route.level, 'unverified');
    assert.match(route.summary, /pending verification/);
  }
  assert.equal(pilotStatus(notice, new Date(NaN)), 'invalid');
});

test('only the pilot-only tool route loses its verified status outside the pilot window', () => {
  const opencode = tools.find(({ id }) => id === 'opencode')!;
  const early = resolveToolPilots(opencode, notices, before).subscriptions['google-ai-pro'];
  assert.equal(early.level, 'unverified');
  assert.match(early.summary, /starts on 2026-12-09/);
  assert.equal(resolveToolPilots(opencode, notices, lastDay), opencode);

  const expired = tools.map((tool) => resolveToolPilots(tool, notices, after));
  assert.deepEqual(expired.filter((tool, index) => tool !== tools[index]).map(({ id }) => id), ['opencode']);
  const patched = expired.find(({ id }) => id === 'opencode')!;
  const route = patched.subscriptions['google-ai-pro'];
  assert.equal(route.level, 'unverified');
  assert.equal(route.tone, 'dim');
  assert.match(route.summary, /ended on 2027-01-09 \(UTC\).*pending verification/);
  assert.equal(patched.subscriptions['chatgpt-plus'], opencode.subscriptions['chatgpt-plus']);
  assert.equal(opencode.subscriptions['google-ai-pro'].level, 'partial');
  const profile = { ...DEFAULT_PROFILE, subscriptions: ['google-ai-pro'] as const };
  const ranked = rankTools([patched], { ...profile, subscriptions: [...profile.subscriptions] });
  assert.equal(ranked[0].subscriptionScore, 0);
  assert.equal(routesFor(['google-ai-pro'], ranked, [])[0].harness, 'Harness unverified');
});

test('expired pilot harness routes cannot match a sanctioned Google plan filter', () => {
  const filter = { mode: 'individual', providers: ['google-ai-plan'], sanctionedOnly: true, requirements: [] } as const;
  const evaluate = (now: Date) => evaluateHarnesses(
    harnesses.map((harness) => resolveHarnessPilots(harness, notices, now)),
    { ...filter, providers: [...filter.providers], requirements: [] },
  );
  assert.deepEqual(evaluate(lastDay).matched.map(({ harness }) => harness.id).sort(),
    ['amp', 'antigravity-cli', 'fx', 'hermes', 'oh-my-pi', 'opencode', 'pi']);
  for (const now of [before, after]) {
    const { matched, excluded } = evaluate(now);
    assert.deepEqual(matched.map(({ harness }) => harness.id), ['antigravity-cli']);
    for (const id of ['opencode', 'pi', 'hermes', 'oh-my-pi', 'amp', 'fx']) {
      const route = excluded.find(({ harness }) => harness.id === id)!.harness.providers['google-ai-plan'];
      assert.equal(route.status, 'unverified');
      assert.equal(route.tone, 'dim');
      assert.match(route.summary, /pending verification/);
    }
  }
});
