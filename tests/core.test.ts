import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { modelCatalogRank } from '../src/core/planeComparison.ts';
import { DEFAULT_PROFILE, PRESET_PROFILES, matchPreset, rankTools, snapPriority, toolExclusions, useCasePlanRoutes } from '../src/core/scoring.ts';
import type { SubscriptionRoute, ToolRecord, UseCase, UserProfile } from '../src/core/types.ts';
import { decodeProfileFragment, encodeProfileFragment } from '../src/core/urlState.ts';
import { modelCatalog as validateModelCatalog } from '../scripts/validate-data.mjs';

const neutral: UserProfile = {
  category: 'all',
  subscriptions: [],
  priorities: {
    mobileRemote: 0,
    privacy: 0,
    tokenSink: 0,
    voice: 0,
    automation: 0,
    extensibility: 0,
  },
  onlyOpenSource: false,
};
const supported: SubscriptionRoute = { level: 'yes', tone: 'cyan', summary: 'Supported.' };
const source = { label: 'Documentation', url: 'https://example.com/docs' };

function tool(id: string, overrides: Partial<ToolRecord> = {}): ToolRecord {
  return {
    id,
    name: id,
    tagline: 'Example tool.',
    category: 'control-plane',
    openSource: true,
    licenseLabel: 'MIT',
    homepage: 'https://example.com',
    repo: null,
    verifiedAt: '2026-11-26',
    labPilot: false,
    axes: { ...neutral.priorities },
    subscriptions: {
      'chatgpt-plus': supported,
      'claude-pro': supported,
      'google-ai-pro': supported,
      'github-copilot': supported,
      cursor: supported,
      'opencode-go': supported,
      'api-keys': supported,
    },
    harnesses: ['Example harness'],
    surfaces: {
      web: 'yes',
      desktop: 'no',
      terminal: 'yes',
      mobile: 'partial',
      transport: 'LAN',
      hosting: 'self-hosted',
    },
    privacy: {
      telemetryDefault: 'none',
      optOutQuality: 'No telemetry.',
      authFileReads: 'No credential reads.',
      relayExposure: 'Direct access.',
      verdictTone: 'cyan',
      summary: 'The tool stores data locally.',
    },
    capabilities: {
      voiceDictation: 'no',
      customStt: 'no',
      voiceSummary: 'Use the system keyboard.',
      browserUse: 'no',
      computerUse: 'no',
      cicdSchedules: 'no',
      worktreesDelegation: 'yes',
      sessionImport: 'no',
      domainsSummary: 'The tool supports worktrees.',
    },
    modelCatalog: {
      mode: 'dynamic-host',
      tone: 'cyan',
      escapeHatch: 'Pass --model on launch.',
      summary: 'Queries the host CLI live.',
      verifiedAt: '2026-12-21',
      sourceUrl: source.url,
    },
    bestFor: 'Local use.',
    keyGap: 'No voice input.',
    workflow: ['Start the host.', 'Connect a client.', 'Review the result.'],
    privacySignal: 'Local state only',
    demos: [{ ...source, kind: 'docs' }],
    sources: [source],
    ...overrides,
  };
}

test('rankTools orders tools by overall fit', () => {
  const profile = { ...neutral, priorities: { ...neutral.priorities, mobileRemote: 100 } };
  const slower = tool('slower', { axes: { ...neutral.priorities, mobileRemote: 20 } });
  const stronger = tool('stronger', { axes: { ...neutral.priorities, mobileRemote: 95 } });
  assert.deepEqual(rankTools([slower, stronger], profile).map(({ tool, score }) => [tool.id, score]), [
    ['stronger', 97],
    ['slower', 46],
  ]);
});

test('rankTools calculates weighted satisfaction and axis gaps', () => {
  const profile = { ...neutral, priorities: { ...neutral.priorities, mobileRemote: 80, privacy: 40 } };
  const candidate = tool('candidate', {
    axes: { ...neutral.priorities, mobileRemote: 40, privacy: 50, automation: 10 },
  });
  const [result] = rankTools([candidate], profile);
  const mobileGap = { axis: 'mobileRemote', target: 80, capability: 40, gap: 40, aligned: false };

  assert.equal(result.priorityScore, 60);
  assert.equal(result.score, 73);
  assert.equal(result.axisBreakdown.length, 6);
  assert.deepEqual(result.axisBreakdown.slice(0, 2), [
    mobileGap,
    { axis: 'privacy', target: 40, capability: 50, gap: 0, aligned: true },
  ]);
  assert.deepEqual(result.biggestGap, mobileGap);
  assert.equal(result.topStrength, 'mobileRemote');
});

test('rankTools uses weighted gaps and treats a ten-point gap as aligned', () => {
  const profile = { ...neutral, priorities: { ...neutral.priorities, mobileRemote: 100, privacy: 40, voice: 50 } };
  const candidate = tool('candidate', {
    axes: { ...neutral.priorities, mobileRemote: 80, privacy: 10, voice: 40 },
  });
  const [result] = rankTools([candidate], profile);

  assert.equal(result.axisBreakdown.find(({ axis }) => axis === 'voice')?.aligned, true);
  assert.equal(result.biggestGap?.axis, 'mobileRemote');
});

test('rankTools applies category and open-source filters together', () => {
  const candidates = [
    tool('plane'),
    tool('closed-bot', { category: 'autonomous-bot', openSource: false }),
    tool('open-bot', { category: 'autonomous-bot' }),
    tool('editor', { category: 'acp-editor' }),
  ];
  const bots: UserProfile = { ...neutral, category: 'autonomous-bot' };

  assert.deepEqual(rankTools(candidates, bots).map(({ tool }) => tool.id), ['closed-bot', 'open-bot']);
  assert.deepEqual(rankTools(candidates, { ...bots, onlyOpenSource: true }).map(({ tool }) => tool.id), ['open-bot']);
  assert.deepEqual(rankTools(candidates, { ...neutral, onlyOpenSource: true }).map(({ tool }) => tool.id), [
    'editor', 'open-bot', 'plane',
  ]);
  assert.deepEqual(rankTools([], neutral), []);
});

test('rankTools applies violet and amber ToS penalties and groups subscription routes', () => {
  const candidate = tool('candidate');
  const tosNote = 'Policy caveat.';
  candidate.subscriptions['google-ai-pro'] = { ...supported, tone: 'violet', tosNote };
  candidate.subscriptions['claude-pro'] = { ...supported, level: 'caution', tone: 'amber', tosNote };
  candidate.subscriptions['opencode-go'] = { ...supported, level: 'partial', tone: 'sky' };
  candidate.subscriptions['api-keys'] = { ...supported, level: 'no', tone: 'dim' };
  const profile: UserProfile = { ...neutral, subscriptions: [
    'chatgpt-plus', 'claude-pro', 'google-ai-pro', 'opencode-go', 'api-keys',
  ] };
  const [result] = rankTools([candidate], profile);

  assert.equal(result.tosPenalty, 10);
  assert.equal(result.subscriptionScore, 47);
  assert.equal(result.score, 53);
  assert.deepEqual(result.matchedSubscriptions, ['chatgpt-plus']);
  assert.deepEqual(result.cautionSubscriptions, ['claude-pro', 'opencode-go']);
  assert.deepEqual(result.missingSubscriptions, ['google-ai-pro', 'api-keys']);

  const [violet] = rankTools([candidate], { ...profile, subscriptions: ['google-ai-pro'] });
  const [amber] = rankTools([candidate], { ...profile, subscriptions: ['claude-pro'] });
  assert.equal(violet.tosPenalty, 8);
  assert.equal(violet.subscriptionScore, 15);
  assert.equal(amber.tosPenalty, 2);
  assert.equal(amber.subscriptionScore, 65);
});

test('rankTools applies ToS penalties only to routes with a ToS note', () => {
  const candidate = tool('candidate');
  candidate.subscriptions['google-ai-pro'] = { level: 'no', tone: 'violet', summary: 'Locked to another vendor.' };
  candidate.subscriptions['claude-pro'] = { level: 'unverified', tone: 'amber', summary: 'Unverified.' };
  const profile: UserProfile = { ...neutral, subscriptions: ['claude-pro', 'google-ai-pro'] };

  const [withoutNotes] = rankTools([candidate], profile);
  assert.equal(withoutNotes.tosPenalty, 0);
  assert.equal(withoutNotes.subscriptionScore, 0);
  assert.deepEqual(withoutNotes.missingSubscriptions, ['google-ai-pro']);
  assert.deepEqual(withoutNotes.cautionSubscriptions, ['claude-pro']);

  candidate.subscriptions['google-ai-pro'] = { ...candidate.subscriptions['google-ai-pro'], tosNote: 'Terms forbid it.' };
  candidate.subscriptions['claude-pro'] = { ...candidate.subscriptions['claude-pro'], tosNote: 'Human-driven only.' };
  const [withNotes] = rankTools([candidate], profile);
  assert.equal(withNotes.tosPenalty, 10);
  assert.equal(withNotes.score, withoutNotes.score - 10);
});

test('unavailable and unverified routes earn zero subscription credit with any tone', () => {
  const candidate = tool('candidate');
  const profile: UserProfile = { ...neutral, subscriptions: ['google-ai-pro'] };
  for (const level of ['no', 'unverified'] as const) {
    for (const tone of ['dim', 'violet', 'amber', 'cyan', 'sky'] as const) {
      candidate.subscriptions['google-ai-pro'] = { ...supported, level, tone };
      const [result] = rankTools([candidate], profile);
      assert.equal(result.subscriptionScore, 0, `${level} and ${tone}`);
      assert.equal(result.score, 48, `${level} and ${tone}`);
    }
  }
});

test('rankTools sorts score and subscription ties by lab pilot before tool name', () => {
  const profile: UserProfile = { ...neutral, subscriptions: ['chatgpt-plus'] };
  const alpha = tool('alpha', { name: 'Alpha' });
  const zulu = tool('zulu', { name: 'Zulu', labPilot: true });
  for (const candidates of [[alpha, zulu], [zulu, alpha]]) {
    const ranked = rankTools(candidates, profile);
    assert.equal(ranked[0].score, ranked[1].score);
    assert.deepEqual(ranked.map(({ tool }) => tool.id), ['zulu', 'alpha']);
  }
});

test('rankTools sorts score ties by subscription score and then by tool name', () => {
  const profile: UserProfile = {
    ...neutral,
    subscriptions: ['chatgpt-plus'],
    priorities: { ...neutral.priorities, mobileRemote: 100 },
  };
  const zulu = tool('zulu', { name: 'Zulu', axes: { ...neutral.priorities, mobileRemote: 50 } });
  const bravo = tool('bravo', { name: 'Bravo', axes: { ...neutral.priorities, mobileRemote: 50 } });
  const alpha = tool('alpha', { name: 'Alpha', axes: { ...neutral.priorities, mobileRemote: 71 } });
  alpha.subscriptions['chatgpt-plus'] = { ...supported, level: 'partial' };

  for (const candidates of [[zulu, alpha, bravo], [bravo, alpha, zulu]]) {
    const ranked = rankTools(candidates, profile);
    assert.deepEqual(ranked.map(({ score }) => score), [66, 66, 66]);
    assert.deepEqual(ranked.map(({ tool }) => tool.id), ['bravo', 'zulu', 'alpha']);
  }
});

test('rankTools uses neutral subscription fit for an empty selection', () => {
  const candidate = tool('candidate');
  candidate.subscriptions['google-ai-pro'] = { ...supported, tone: 'violet' };
  const [result] = rankTools([candidate], neutral);

  assert.equal(result.subscriptionScore, 100);
  assert.equal(result.priorityScore, 70);
  assert.equal(result.tosPenalty, 0);
  assert.equal(result.score, 80);
  assert.deepEqual(result.matchedSubscriptions, []);
  assert.deepEqual(result.cautionSubscriptions, []);
  assert.deepEqual(result.missingSubscriptions, []);
  assert.equal(result.biggestGap, null);
});

test('profile fragments round-trip custom choices and a selected tab', () => {
  const profile: UserProfile = {
    category: 'acp-editor',
    subscriptions: ['github-copilot', 'cursor', 'api-keys'],
    priorities: { mobileRemote: 25, privacy: 100, tokenSink: 50, voice: 0, automation: 75, extensibility: 75 },
    onlyOpenSource: true,
  };
  const fragment = encodeProfileFragment(profile, 'privacy');
  assert.ok(fragment.startsWith('#'));
  assert.deepEqual(decodeProfileFragment(fragment), { profile, tab: 'privacy' });
  assert.deepEqual(decodeProfileFragment(fragment.slice(1)), { profile, tab: 'privacy' });
  assert.deepEqual(decodeProfileFragment(encodeProfileFragment(neutral, 'subscriptions')), {
    profile: neutral,
    tab: null,
  });
});

test('profile fragments round-trip an optional use case and stay backward compatible', () => {
  const profile: UserProfile = { ...structuredClone(neutral), useCase: 'phone-commute' };
  const fragment = encodeProfileFragment(profile);
  assert.ok(fragment.includes('u=phone-commute'));
  assert.deepEqual(decodeProfileFragment(fragment), { profile, tab: null });

  const legacy = decodeProfileFragment(encodeProfileFragment(neutral));
  assert.equal(legacy.profile.useCase, undefined);
  assert.equal('useCase' in legacy.profile, false);
  assert.equal(decodeProfileFragment('#u=Bad%20ID').profile.useCase, undefined);
});

test('decodeProfileFragment clamps and snaps numeric priorities to 5 levels', () => {
  const { profile } = decodeProfileFragment('#m=-43&p=131&t=49.7&v=NaN&a=Infinity&e=82');
  assert.deepEqual(profile.priorities, {
    ...DEFAULT_PROFILE.priorities,
    mobileRemote: 0,
    privacy: 100,
    tokenSink: 50,
    extensibility: 75,
  });
  assert.equal(snapPriority(12), 0);
  assert.equal(snapPriority(13), 25);
  assert.equal(snapPriority(62), 50);
  assert.equal(snapPriority(88), 100);
});

test('matchPreset detects exact priority matches regardless of plans or category filter', () => {
  const privacy = PRESET_PROFILES.find(({ id }) => id === 'privacy-first')!;
  const matched = matchPreset({
    category: 'autonomous-bot',
    onlyOpenSource: true,
    priorities: { ...privacy.priorities },
    subscriptions: ['github-copilot', 'cursor'],
  });
  assert.equal(matched?.id, 'privacy-first');

  const edited = matchPreset({
    category: 'all',
    onlyOpenSource: false,
    priorities: { ...privacy.priorities, voice: 100 },
    subscriptions: ['github-copilot'],
  });
  assert.equal(edited, null);
});

test('decodeProfileFragment ignores invalid category and subscription tokens', () => {
  const { profile } = decodeProfileFragment('#cat=other&oss=maybe&subs=bogus,api-keys,%20claude-pro,api-keys');
  assert.equal(profile.category, DEFAULT_PROFILE.category);
  assert.equal(profile.onlyOpenSource, false);
  assert.deepEqual(profile.subscriptions, ['api-keys', 'claude-pro']);
});

test('decodeProfileFragment falls back to independent defaults for absent choices', () => {
  for (const fragment of ['', '#', '#unknown=value']) {
    const { profile, tab } = decodeProfileFragment(fragment);
    assert.deepEqual(profile, DEFAULT_PROFILE);
    assert.equal(tab, null);
    assert.notEqual(profile.priorities, DEFAULT_PROFILE.priorities);
    assert.notEqual(profile.subscriptions, DEFAULT_PROFILE.subscriptions);
  }
});

const toolsFile = new URL('../src/data/tools.json', import.meta.url);
test('tool data covers the comparison categories and includes HTTPS sources', {
  skip: !existsSync(toolsFile) && 'The tool data file is absent.',
}, () => {
  const data = JSON.parse(readFileSync(toolsFile, 'utf8')) as ToolRecord[];

  assert.ok(Array.isArray(data) && data.length >= 12, 'Include at least 12 tools.');
  const categories = [...new Set(data.map(({ category }) => category))].sort();
  assert.deepEqual(categories, ['acp-editor', 'autonomous-bot', 'control-plane']);
  for (const id of ['paseo', 't3-code', 'openclaw', 'zed']) {
    assert.ok(data.some((tool) => tool.id === id), 'Include ' + id + '.');
  }
  for (const item of data) {
    assert.ok(item.verifiedAt && Number.isFinite(Date.parse(item.verifiedAt)), item.id + ': Enter a verification date.');
    assert.ok(Array.isArray(item.sources) && item.sources.length >= 2, item.id + ': Include at least two sources.');
    for (const source of item.sources) {
      assert.ok(/^https:\/\//i.test(source.url) && URL.canParse(source.url), item.id + ': Use HTTPS source URLs.');
    }
  }
});

test('real data: each preset with the default plans surfaces its specialists', {
  skip: !existsSync(toolsFile) && 'The tool data file is absent.',
}, () => {
  const data = JSON.parse(readFileSync(toolsFile, 'utf8')) as ToolRecord[];
  const top3 = (presetId: string, subscriptions = DEFAULT_PROFILE.subscriptions) => {
    const preset = PRESET_PROFILES.find(({ id }) => id === presetId)!;
    return rankTools(data, { ...DEFAULT_PROFILE, subscriptions, priorities: { ...preset.priorities } })
      .slice(0, 3)
      .map(({ tool }) => tool.id);
  };

  // A data or weight change that moves these verdicts must update this snapshot on purpose.
  assert.deepEqual(top3('phone-multi-sub'), ['paseo', 'hapi', 'herdr']);
  assert.deepEqual(top3('privacy-first'), ['paseo', 'agent-of-empires', 'hapi']);
  assert.deepEqual(top3('hands-off-automation'), ['paseo', 'codeg', 'orca']);
  assert.deepEqual(top3('desktop-power'), ['paseo', 'herdr', 'multica']);

  // With only an OpenAI plan, the plan routes no longer hide the autonomous bots.
  assert.deepEqual(top3('hands-off-automation', ['chatgpt-plus']), ['hermes-agent', 'openclaw', 'codeg']);

  // The presets must not all agree on the top 3.
  const verdicts = new Set(PRESET_PROFILES.map(({ id }) => top3(id).join(',')));
  assert.ok(verdicts.size >= 3, 'Presets must give at least 3 different top-3 lists.');
});

test('strict requirements preserve scores and reject incomplete evidence', () => {
  const match = tool('match');
  match.surfaces.mobile = 'yes';
  match.capabilities.customStt = 'yes';
  const strict: UserProfile = { ...neutral, requirements: ['mobile', 'voice', 'custom-stt', 'no-telemetry'] };
  const other = tool('other');
  other.axes.mobileRemote = 100;
  other.privacy.telemetryDefault = 'minimal';
  for (const level of ['partial', 'no', 'caution', 'unverified'] as const) {
    other.surfaces.mobile = level;
    other.capabilities.voiceDictation = level;
    other.capabilities.customStt = level;
    assert.deepEqual(toolExclusions(other, strict), strict.requirements);
    assert.deepEqual(rankTools([other, match], strict), rankTools([match], neutral));
  }
  other.capabilities.voiceDictation = 'yes';
  assert.deepEqual(toolExclusions(other, strict), ['mobile', 'custom-stt', 'no-telemetry']);
  assert.deepEqual(toolExclusions(other, { ...neutral, requirements: ['voice'] }), []);
});

test('tool requirements survive sharing and discard duplicate or unknown IDs', () => {
  const { profile } = decodeProfileFragment('#req=voice,mobile,voice,bogus&u=phone-commute');
  assert.deepEqual(profile.requirements, ['mobile', 'voice']);
  assert.deepEqual(decodeProfileFragment(encodeProfileFragment(profile, 'privacy')), { profile, tab: 'privacy' });
  assert.deepEqual(decodeProfileFragment('#req=unknown').profile, DEFAULT_PROFILE);
  assert.ok(!encodeProfileFragment(DEFAULT_PROFILE).includes('req='));
});

test('every use case has a verification date, known tools, and HTTPS evidence', () => {
  const tools = JSON.parse(readFileSync(toolsFile, 'utf8')) as ToolRecord[];
  const useCases = JSON.parse(readFileSync('src/data/use-cases.json', 'utf8')) as UseCase[];
  const toolIds = new Set(tools.map(({ id }) => id));
  assert.equal(useCases.length, 7);
  for (const useCase of useCases) {
    assert.match(useCase.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, useCase.id + ': Enter verifiedAt as YYYY-MM-DD.');
    assert.equal(new Date(useCase.verifiedAt + 'T00:00:00Z').toISOString().slice(0, 10), useCase.verifiedAt,
      useCase.id + ': Enter a real calendar day.');
    for (const id of useCase.toolIds) assert.ok(toolIds.has(id), useCase.id + ': Unknown tool ' + id + '.');
    for (const { url } of useCase.evidence) assert.ok(/^https:\/\//.test(url), useCase.id + ': Use HTTPS evidence.');
  }
  const byId = new Map(useCases.map((useCase) => [useCase.id, useCase]));
  assert.ok(byId.get('parallel-worktrees')!.toolIds.includes('paseo'));
  assert.ok(byId.get('split-build-review')!.toolIds.includes('paseo'));
  assert.ok(byId.get('day-zero-models')!.toolIds.includes('t3-code'));
  assert.ok(!byId.get('day-zero-models')!.toolIds.includes('paseo'));
});

test('use case plan routes come from each tool, not from the scenario plan list', () => {
  const tools = JSON.parse(readFileSync(toolsFile, 'utf8')) as ToolRecord[];
  const useCases = JSON.parse(readFileSync('src/data/use-cases.json', 'utf8')) as UseCase[];
  const remote = tools.find(({ id }) => id === 'claude-remote-control')!;
  const phone = useCases.find(({ id }) => id === 'phone-commute')!;
  assert.ok(phone.toolIds.includes(remote.id), 'Claude Remote Control supports the phone commute on a Claude plan.');

  const routes = new Map(useCasePlanRoutes(remote, phone).map(({ plan, route }) => [plan, route.level]));
  assert.deepEqual([...routes.keys()], phone.plans);
  assert.equal(routes.get('chatgpt-plus'), 'no', 'Claude Remote Control has no ChatGPT Plus route.');
  assert.equal(routes.get('claude-pro'), 'yes');
});

test('modelCatalog ranking orders cyan above amber above violet and breaks ties by mode', () => {
  const mk = (mode: ToolRecord['modelCatalog']['mode'], tone: ToolRecord['modelCatalog']['tone']) =>
    tool(`${mode}-${tone}`, {
      modelCatalog: {
        mode,
        tone,
        escapeHatch: 'Pass --model.',
        summary: 'Summary.',
        verifiedAt: '2026-12-21',
        sourceUrl: source.url,
      },
    });
  const nativeCyan = mk('pass-through', 'cyan');
  const liveCyan = mk('dynamic-host', 'cyan');
  const remoteCyan = mk('remote-manifest', 'cyan');
  const liveAmber = mk('dynamic-host', 'amber');
  const bundledAmber = mk('dynamic-bundled-sdk', 'amber');
  const hardcodedAmber = mk('hardcoded', 'amber');
  const bundledViolet = mk('dynamic-bundled-sdk', 'violet');
  const hardcodedViolet = mk('hardcoded', 'violet');

  assert.ok(modelCatalogRank(nativeCyan) > modelCatalogRank(liveCyan));
  assert.equal(modelCatalogRank(liveCyan), modelCatalogRank(remoteCyan));
  assert.ok(modelCatalogRank(remoteCyan) > modelCatalogRank(liveAmber));
  assert.ok(modelCatalogRank(liveAmber) > modelCatalogRank(bundledAmber));
  assert.ok(modelCatalogRank(bundledAmber) > modelCatalogRank(hardcodedAmber));
  assert.ok(modelCatalogRank(hardcodedAmber) > modelCatalogRank(bundledViolet));
  assert.ok(modelCatalogRank(bundledViolet) > modelCatalogRank(hardcodedViolet));
});

test('real data: day-zero-models tools have cyan non-static modelCatalog entries and independent verifiedAt', () => {
  const tools = JSON.parse(readFileSync(toolsFile, 'utf8')) as ToolRecord[];
  const useCases = JSON.parse(readFileSync('src/data/use-cases.json', 'utf8')) as UseCase[];
  const byId = new Map(tools.map((t) => [t.id, t]));
  const dayZero = useCases.find(({ id }) => id === 'day-zero-models')!;

  for (const t of tools) {
    assert.match(t.modelCatalog.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, t.id + ': modelCatalog.verifiedAt must be YYYY-MM-DD.');
    assert.ok(['cyan', 'amber', 'violet'].includes(t.modelCatalog.tone), t.id + ': disallowed modelCatalog tone.');
    assert.ok(t.sources.some((s) => s.url === t.modelCatalog.sourceUrl), t.id + ': modelCatalog.sourceUrl missing from sources.');
  }
  for (const id of dayZero.toolIds) {
    const t = byId.get(id)!;
    assert.equal(t.modelCatalog.tone, 'cyan', id + ': day-zero-models tool must be cyan.');
    assert.ok(['pass-through', 'dynamic-host', 'remote-manifest'].includes(t.modelCatalog.mode),
      id + ': day-zero-models tool must not be bundled-sdk or hardcoded.');
  }
});

test('validateModelCatalog rejects invalid modes, disallowed tones, and non-HTTPS sources', () => {
  const valid = {
    mode: 'dynamic-host',
    tone: 'cyan',
    escapeHatch: 'Use --model.',
    summary: 'Queries live.',
    verifiedAt: '2026-12-21',
    sourceUrl: 'https://example.com/model-catalog',
  };
  assert.doesNotThrow(() => validateModelCatalog(valid, 'tool.modelCatalog'));
  assert.throws(() => validateModelCatalog({ ...valid, mode: 'unknown' }, 'tool.modelCatalog'));
  assert.throws(() => validateModelCatalog({ ...valid, tone: 'sky' }, 'tool.modelCatalog'));
  assert.throws(() => validateModelCatalog({ ...valid, tone: 'dim' }, 'tool.modelCatalog'));
  assert.throws(() => validateModelCatalog({ ...valid, verifiedAt: '2026-02-30' }, 'tool.modelCatalog'));
  assert.throws(() => validateModelCatalog({ ...valid, sourceUrl: 'http://example.com' }, 'tool.modelCatalog'));
});
