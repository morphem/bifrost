import { readFileSync } from 'node:fs';

import { checked, clients, clientSources, playbookHost, playbooks, playbookWorkflow } from '../src/data/playbooks.ts';
import { isCalendarDay } from '../src/core/notices.ts';
import { AXIS_IDS, SUBSCRIPTION_META } from '../src/core/scoring.ts';
import { HARNESS_PROVIDER_IDS } from '../src/core/harnessFilter.ts';

const categories = ['control-plane', 'autonomous-bot', 'acp-editor'];
const subscriptionIds = Object.keys(SUBSCRIPTION_META);
const support = choice(['yes', 'partial', 'caution', 'no', 'unverified']);
const tone = choice(['cyan', 'sky', 'amber', 'violet', 'dim']);
const harnessAuthStatus = choice(['native', 'official', 'cloud-api', 'unofficial', 'impersonation', 'no', 'unverified']);
const copilotPosture = choice(['official', 'partner', 'editor-api', 'impersonation', 'none', 'unverified']);
const windowsSupport = choice(['native', 'partial', 'wsl', 'unverified']);
const harnessTelemetry = choice(['none', 'opt-in', 'minimal', 'on', 'unverified']);

export function isRepository(value) {
  return typeof value === 'string'
    && /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}\/[\w.-]{1,100}$/i.test(value)
    && !/\/\.{1,2}$|\.git$/i.test(value);
}

export function isIsoDate(value) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:[0-5]\d))?$/.test(value) ||
      !Number.isFinite(Date.parse(value))) return false;

  return isCalendarDay(value.slice(0, 10));
}

function check(valid, path, expected) {
  if (!valid) throw new Error(path + ': ' + expected);
}

function string(value, path) {
  check(typeof value === 'string' && value.trim().length > 0, path, 'Enter a non-empty string.');
}

function boolean(value, path) {
  check(typeof value === 'boolean', path, 'Enter a boolean.');
}

function id(value, path) {
  check(typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
    path, 'Enter a lowercase ID with hyphens between words.');
}

function date(value, path) {
  check(isIsoDate(value), path, 'Enter a valid ISO date or timestamp.');
}

function calendarDay(value, path) {
  check(isCalendarDay(value), path, 'Enter a valid date in YYYY-MM-DD format.');
}

function repository(value, path) {
  check(isRepository(value), path, 'Enter a GitHub repository in owner/repo format.');
}

function https(value, path) {
  string(value, path);
  check(/^https:\/\/[^/?#\s\\][^\s\\]*$/i.test(value) && URL.canParse(value), path, 'Enter a valid HTTPS URL.');
  const url = new URL(value);
  check(!url.username && !url.password, path, 'Remove credentials from the URL.');
}

function choice(options) {
  return (value, path) => check(options.includes(value), path, 'Use one of: ' + options.join(', ') + '.');
}

function integer(minimum, maximum) {
  return (value, path) => check(Number.isSafeInteger(value) && value >= minimum && value <= maximum,
    path, maximum === Number.MAX_SAFE_INTEGER
      ? 'Enter a non-negative safe integer.'
      : 'Enter an integer from ' + minimum + ' to ' + maximum + '.');
}

function finiteNumber(minimum, maximum) {
  return (value, path) => check(typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum,
    path, 'Enter a number from ' + minimum + ' to ' + maximum + '.');
}

function nullable(validate) {
  return (value, path) => {
    if (value !== null) validate(value, path);
  };
}

function array(validate) {
  return (value, path) => {
    check(Array.isArray(value) && value.length > 0, path, 'Enter a non-empty array.');
    value.forEach((item, index) => validate(item, path + '[' + index + ']'));
  };
}

function object(value, path) {
  check(value !== null && typeof value === 'object' && !Array.isArray(value),
    path, 'Enter an object.');
}

function record(required, optional = {}) {
  return (value, path) => {
    object(value, path);
    for (const [field, validate] of Object.entries(required)) {
      check(Object.hasOwn(value, field), path + '.' + field, 'Add the required field.');
      validate(value[field], path + '.' + field);
    }
    for (const field of Object.keys(value)) {
      if (Object.hasOwn(required, field)) continue;
      check(Object.hasOwn(optional, field), path + '.' + field, 'Remove the unknown field.');
      optional[field](value[field], path + '.' + field);
    }
  };
}

function maxLength(limit) {
  return (value, path) => {
    string(value, path);
    check(value.length <= limit, path, 'Use ' + limit + ' characters or fewer (now ' + value.length + ').');
  };
}

function tuple(length, validate) {
  return (value, path) => {
    check(Array.isArray(value) && value.length === length, path, 'Enter exactly ' + length + ' items.');
    value.forEach((item, index) => validate(item, path + '[' + index + ']'));
  };
}

function fields(keys, validate) {
  return record(Object.fromEntries(keys.map((key) => [key, validate])));
}

const sources = array(record({ label: string, url: https }));
const route = record({ level: support, tone, summary: string }, { tosNote: string, sourceUrl: https });
const surfaces = record({
  web: support,
  desktop: support,
  terminal: support,
  mobile: support,
  transport: string,
  hosting: choice(['self-hosted', 'hybrid', 'cloud']),
});
const privacy = record({
  telemetryDefault: choice(['none', 'minimal', 'on', 'cloud-required', 'unverified']),
  optOutQuality: string,
  authFileReads: string,
  relayExposure: string,
  verdictTone: tone,
  summary: string,
});
const capabilities = record({
  voiceDictation: support,
  customStt: support,
  voiceSummary: string,
  browserUse: support,
  computerUse: support,
  cicdSchedules: support,
  worktreesDelegation: support,
  sessionImport: support,
  domainsSummary: string,
}, { livePreview: string, manualProfiles: string });
const modelCatalogTone = choice(['cyan', 'amber', 'violet']);
export const modelCatalog = record({
  mode: choice(['pass-through', 'dynamic-host', 'remote-manifest', 'dynamic-bundled-sdk', 'hardcoded']),
  tone: modelCatalogTone,
  escapeHatch: string,
  summary: string,
  verifiedAt: calendarDay,
  sourceUrl: https,
});
const demos = array(record({
  label: string,
  url: https,
  kind: choice(['video', 'gif', 'screenshot', 'interactive', 'docs']),
}));
const tools = array(record({
  id,
  name: string,
  tagline: string,
  category: choice(categories),
  openSource: boolean,
  licenseLabel: string,
  homepage: https,
  repo: nullable(repository),
  verifiedAt: date,
  labPilot: boolean,
  axes: fields(AXIS_IDS, integer(0, 100)),
  subscriptions: fields(subscriptionIds, route),
  harnesses: array(id),
  surfaces,
  privacy,
  capabilities,
  modelCatalog,
  bestFor: string,
  keyGap: string,
  workflow: tuple(3, string),
  privacySignal: string,
  demos,
  sources,
}, { labNote: string }));

const catalogFields = {
  id, name: string, repo: nullable(repository), license: string, verifiedAt: calendarDay, sources,
  acpSupport: support, acpNote: string, subscriptions: string, plansLabel: string, tosTone: tone, tosNote: string,
};
const protocol = record({ ...catalogFields, kind: choice(['protocol']) });

const harnessAuthRoute = record({
  status: harnessAuthStatus,
  tone,
  summary: string,
}, {
  enterpriseNote: string,
  sourceUrl: https,
});

const client = record({
  ...catalogFields,
  kind: choice(['harness']),
  tagline: string,
  openSource: boolean,
  homepage: https,
  providers: fields(HARNESS_PROVIDER_IDS, harnessAuthRoute),
  enterprise: record({
    copilotPosture,
    gheSso: support,
    windowsSupport,
    windowsNote: string,
    summary: string,
  }),
  agentic: record({
    subagents: support,
    parallel: support,
    worktreeIsolation: support,
    crossHarness: support,
    planMode: support,
    schedules: support,
    osSandbox: support,
    mcpClient: support,
    summary: string,
    sandboxNote: string,
  }),
  surfaces: record({
    terminal: support,
    desktop: support,
    web: support,
    ide: support,
    headless: support,
    sdk: support,
    acpServer: support,
    acpClient: support,
    summary: string,
  }),
  tools: record({
    vision: support,
    browserUse: support,
    computerUse: support,
    webSearch: support,
    extensibilityNote: string,
    summary: string,
  }),
  governance: record({
    infrastructureNote: string,
    wslNote: string,
  }),
  privacy: record({
    telemetryDefault: harnessTelemetry,
    optOut: string,
    tone,
    summary: string,
  }),
  benchmark: record({
    aaLunaScore: nullable(finiteNumber(0, 100)),
    aaLunaCostUsd: nullable(finiteNumber(0, 500)),
    aaNote: string,
  }),
  bestFor: string,
  keyGap: string,
});

const harnesses = array((entry, path) => {
  const isProtocol = entry?.id === 'acp-protocol';
  (isProtocol ? protocol : client)(entry, path);
});

const harnessWorkflowPath = record({
  label: string,
  badge: string,
  tone,
  stack: string,
  summary: string,
  caveat: string,
  harnessIds: array(id),
});

const harnessWorkflows = array(record({
  id,
  mode: choice(['organization', 'individual']),
  shortLabel: string,
  eyebrow: string,
  title: string,
  summary: string,
  presetId: id,
  verifiedAt: calendarDay,
  paths: tuple(3, harnessWorkflowPath),
  auditNote: string,
  sources,
}));
const policies = array(record({
  id: choice(subscriptionIds),
  name: string,
  priceLabel: string,
  nativeHarness: string,
  thirdPartyPosture: string,
  hardLine: string,
  tone,
  verifiedAt: calendarDay,
  sources,
}));

const notices = array(record({
  id,
  title: string,
  summary: string,
  startsAt: calendarDay,
  endsAt: calendarDay,
  policyId: choice(subscriptionIds),
  harnessProviderId: choice(HARNESS_PROVIDER_IDS),
  verifiedAt: calendarDay,
  sources,
  pilotOnlyToolIds: array(id),
  pilotOnlyHarnessIds: array(id),
}));

const sourceRef = record({ label: string, url: https });
const axisList = array(choice([...AXIS_IDS]));
const fieldNotes = array(record({
  id,
  toolId: id,
  kind: choice(['praise', 'friction', 'caveat']),
  provenance: choice(['lab', 'practitioner', 'issue-tracker', 'vendor']),
  claim: maxLength(120),
  axes: axisList,
  source: sourceRef,
  observedAt: date,
}, { context: maxLength(200), version: string }));
const useCases = array(record({
  id,
  title: maxLength(48),
  summary: maxLength(140),
  persona: choice(['solo-dev', 'homelab', 'team', 'voice-first']),
  steps: tuple(3, string),
  toolIds: array(id),
  plans: array(choice(subscriptionIds)),
  evidence: array(sourceRef),
  verifiedAt: calendarDay,
}));

const count = nullable(integer(0, Number.MAX_SAFE_INTEGER));
const snapshotEntry = record({
  repo: repository,
  stars: count,
  license: string,
  latestRelease: nullable(string),
  latestReleaseDate: nullable(date),
  lastPush: nullable(date),
  openIssuesAndPrs: count,
  fetchedAt: date,
  sourceUrl: https,
}, { forks: count });

// A protocol is a reference. Only products get repository statistics.
export function repositorySet(tools, registry) {
  const repos = new Set();
  const spellings = new Map();
  for (const rows of [tools, registry]) {
    check(Array.isArray(rows) && rows.length, 'catalog', 'Enter a non-empty array.');
    for (const row of rows) {
      if (rows === registry) {
        check(row?.kind === (row?.id === 'acp-protocol' ? 'protocol' : 'harness'), 'harnesses.json', 'Check the entry kind.');
        if (row.kind === 'protocol') continue;
      }
      if (row?.repo === null) continue;
      repository(row?.repo, 'catalog.repo');
      const key = row.repo.toLowerCase();
      check(!spellings.has(key) || spellings.get(key) === row.repo, 'catalog.repo', 'Use consistent repository casing.');
      spellings.set(key, row.repo);
      repos.add(row.repo);
    }
  }
  return repos;
}

export function validateSnapshot(snapshot, repositories) {
  const path = 'src/data/github-snapshot.json';
  object(snapshot, path);
  for (const repo of repositories) {
    check(Object.hasOwn(snapshot, repo), path, 'Add the snapshot entry for "' + repo + '".');
  }
  for (const [repo, entry] of Object.entries(snapshot)) {
    const entryPath = path + '[' + JSON.stringify(repo) + ']';
    check(repositories.has(repo), entryPath, 'Use an active tool or harness repository.');
    snapshotEntry(entry, entryPath);
    check(entry.sourceUrl === 'https://api.github.com/repos/' + repo, entryPath, 'Match the GitHub API source to the key.');
    check(entry.repo === repo, entryPath + '.repo', 'Match the repository to its snapshot key.');
    check((entry.latestRelease === null) === (entry.latestReleaseDate === null),
      entryPath + '.latestReleaseDate', 'Set the release tag and date together.');
  }
}

export function readData(file) {
  const path = 'src/data/' + file;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(path + ': Cannot read JSON. ' + error.message);
  }
}

function validateFile(file, validate) {
  const path = 'src/data/' + file;
  const data = readData(file);
  validate(data, path);

  const ids = new Set();
  for (const [index, item] of data.entries()) {
    check(!ids.has(item.id), path + '[' + index + '].id', 'Remove duplicate ID "' + item.id + '".');
    ids.add(item.id);
  }
  return data;
}

const SUPPORTED = ['yes', 'partial'];

/**
 * Evidence ceilings: an axis score above a limit needs matching capability evidence.
 * This stops axis scores from drifting above what the cited sources show.
 */
export function evidenceCeilingErrors(tool) {
  const errors = [];
  const { axes, capabilities: c, privacy: p } = tool;
  if (axes.automation > 60) {
    const handsOn = SUPPORTED.includes(c.browserUse) || SUPPORTED.includes(c.computerUse);
    const triggers = SUPPORTED.includes(c.cicdSchedules);
    if (!triggers || !(handsOn || c.cicdSchedules === 'yes')) {
      errors.push('axes.automation: Use 60 or less, or verify browser/computer use and schedules (yes or partial).');
    }
  }
  if (axes.voice > 60 && (c.customStt === 'no' || !SUPPORTED.includes(c.voiceDictation))) {
    errors.push('axes.voice: Use 60 or less, or verify dictation and a custom STT path that is not "no".');
  }
  if (axes.privacy > 85 && p.telemetryDefault !== 'none') {
    errors.push('axes.privacy: Use 85 or less, or verify that telemetry is off by default.');
  }
  if (axes.privacy >= 90 && !tool.labPilot) {
    errors.push('axes.privacy: Use less than 90, or add a lab source review (labPilot).');
  }
  return errors;
}

export function validateData() {
  const toolRecords = validateFile('tools.json', tools);
  for (const [index, tool] of toolRecords.entries()) {
    const path = 'src/data/tools.json[' + index + ']';
    for (const [subId, item] of Object.entries(tool.subscriptions)) {
      check(item.tone !== 'amber' || Boolean(item.tosNote), path + '.subscriptions.' + subId + '.tosNote',
        'Add a ToS note for an amber route, or use tone "dim".');
      if (item.sourceUrl !== undefined) {
        check(tool.sources.some((source) => source.url === item.sourceUrl), path + '.subscriptions.' + subId + '.sourceUrl',
          'Add the route source URL to the tool sources.');
      }
      if ((subId === 'github-copilot' || subId === 'cursor') && item.level === 'yes') {
        check(item.sourceUrl !== undefined, path + '.subscriptions.' + subId + '.sourceUrl',
          'Add a primary source URL for a supported Copilot or Cursor route.');
      }
    }
    check(tool.sources.some((source) => source.url === tool.modelCatalog.sourceUrl),
      path + '.modelCatalog.sourceUrl',
      'Add the model catalog source URL to the tool sources.');
    const ceiling = evidenceCeilingErrors(tool);
    check(ceiling.length === 0, path + ' (' + tool.id + ')', ceiling.join(' '));
  }
  const harnessRecords = validateFile('harnesses.json', harnesses);
  const harnessCompareRecords = harnessRecords.filter((row) => row.kind === 'harness');
  check(harnessRecords.some((row) => row.kind === 'protocol'), 'harnesses.json', 'Include the ACP protocol.');
  const harnessWorkflowRecords = validateFile('harness-workflows.json', harnessWorkflows);
  const policyRecords = validateFile('policies.json', policies);
  const harnessIds = new Set(harnessRecords.map((harness) => harness.id));
  const compareIds = new Set(harnessCompareRecords.map((entry) => entry.id));
  for (const [index, wf] of harnessWorkflowRecords.entries()) {
    const wfPath = 'src/data/harness-workflows.json[' + index + ']';
    for (const [pIdx, routePath] of wf.paths.entries()) {
      for (const [hIdx, hId] of routePath.harnessIds.entries()) {
        check(compareIds.has(hId), wfPath + '.paths[' + pIdx + '].harnessIds[' + hIdx + ']',
          'Select a comparable harness from harnesses.json.');
      }
    }
  }
  for (const [index, entry] of harnessRecords.entries()) {
    if (entry.kind === 'protocol') continue;
    const entryPath = 'src/data/harnesses.json[' + index + ']';
    for (const [providerId, route] of Object.entries(entry.providers)) {
      if (route.sourceUrl !== undefined) {
        check(entry.sources.some((source) => source.url === route.sourceUrl),
          entryPath + '.providers.' + providerId + '.sourceUrl',
          'Add the route source URL to the harness sources.');
      }
    }
  }
  for (const [index, tool] of toolRecords.entries()) {
    const ids = new Set();
    for (const [harnessIndex, harnessId] of tool.harnesses.entries()) {
      const path = 'src/data/tools.json[' + index + '].harnesses[' + harnessIndex + ']';
      check(harnessIds.has(harnessId), path, 'Use a harness ID from harnesses.json.');
      check(!ids.has(harnessId), path, 'Remove duplicate harness ID "' + harnessId + '".');
      ids.add(harnessId);
    }
  }
  const toolById = new Map(toolRecords.map((tool) => [tool.id, tool]));
  const noteRecords = validateFile('field-notes.json', fieldNotes);
  const guidePath = 'src/data/playbooks.ts';
  calendarDay(checked, guidePath + '.checked');
  sources(clientSources, guidePath + '.clientSources');
  const host = toolById.get(playbookHost);
  check(host?.category === 'control-plane', guidePath, 'Choose a control plane.');
  check(harnessWorkflowRecords.some((wf) => wf.id === playbookWorkflow && wf.mode === 'individual'),
    guidePath, 'Link an individual workflow.');
  const nativePlans = { 'codex-cli': ['chatgpt-plan', 'chatgpt-plus'], 'claude-code': ['claude-plan', 'claude-pro'] };
  check(clients.length === 2 && new Set(clients.map((c) => c.harnessId)).size === 2, guidePath, 'Select two clients.');
  for (const { harnessId, providerId, planId } of clients) {
    const provider = harnessCompareRecords.find((h) => h.id === harnessId)?.providers[providerId];
    const route = host.subscriptions[planId];
    check(nativePlans[harnessId]?.[0] === providerId && nativePlans[harnessId]?.[1] === planId &&
      host.harnesses.includes(harnessId) && provider?.status === 'native' && provider.sourceUrl &&
      route?.level === 'yes' && route.tone === 'cyan' && route.sourceUrl && policyRecords.some((p) => p.id === planId),
      guidePath, 'Check the native client, plan, policy and sources for ' + harnessId + '.');
  }
  check(new Set(playbooks.map((b) => b.id)).size === playbooks.length, guidePath, 'Use distinct playbook IDs.');
  for (const book of playbooks) {
    const path = guidePath + '.' + book.id;
    id(book.id, path);
    sources(book.sources, path);
    check(book.planes.length >= 2 && book.planes.length <= 4 && book.planes.includes(playbookHost) &&
      new Set(book.planes).size === book.planes.length && book.planes.every((slug) => toolById.get(slug)?.category === 'control-plane'),
      path, 'Compare the host with one to three other control planes.');
    if (book.fieldNote) check(noteRecords.some((n) => n.id === book.fieldNote && n.toolId === playbookHost),
      path, 'Use a field note for the host.');
    for (const step of book.steps) {
      string(step.text, path);
      if (step.copy !== undefined || step.label !== undefined) {
        string(step.copy, path);
        string(step.label, path);
      }
    }
  }
  const notesPerTool = new Map();
  for (const [index, note] of noteRecords.entries()) {
    const path = 'src/data/field-notes.json[' + index + ']';
    const tool = toolById.get(note.toolId);
    check(tool !== undefined, path + '.toolId', 'Use a tool ID from tools.json.');
    check(note.provenance !== 'lab' || tool.labPilot, path + '.provenance',
      'Use "lab" only for a tool with labPilot: true.');
    check(!/(^|\s)@[\w-]/.test(note.claim), path + '.claim', 'Remove personal handles from the claim.');
    const counts = notesPerTool.get(note.toolId) ?? { praise: 0, other: 0 };
    counts[note.kind === 'praise' ? 'praise' : 'other'] += 1;
    notesPerTool.set(note.toolId, counts);
    check(counts.praise <= 3 && counts.other <= 3, path,
      'Use at most 3 praise and 3 friction or caveat notes for "' + note.toolId + '".');
  }
  const useCaseRecords = validateFile('use-cases.json', useCases);
  for (const [index, useCase] of useCaseRecords.entries()) {
    const path = 'src/data/use-cases.json[' + index + ']';
    for (const [toolIndex, toolId] of useCase.toolIds.entries()) {
      check(toolById.has(toolId), path + '.toolIds[' + toolIndex + ']', 'Use a tool ID from tools.json.');
    }
  }

  const policyIds = new Set(policyRecords.map((policy) => policy.id));
  for (const id of subscriptionIds) {
    check(policyIds.has(id), 'src/data/policies.json', 'Add the policy for "' + id + '".');
  }

  const noticeRecords = validateFile('notices.json', notices);
  for (const [index, notice] of noticeRecords.entries()) {
    const path = 'src/data/notices.json[' + index + ']';
    const policy = policyRecords.find(({ id }) => id === notice.policyId);
    check(notice.startsAt <= notice.endsAt, path + '.endsAt', 'Use an end date on or after the start date.');
    check(policy, path + '.policyId', 'Use a policy ID from policies.json.');
    const urls = new Set(notice.sources.map(({ url }) => url));
    for (const url of urls) {
      check(policy.sources.some((source) => source.url === url), path + '.sources', 'Add the notice source to its policy.');
    }

    const toolPath = path + '.pilotOnlyToolIds';
    check(new Set(notice.pilotOnlyToolIds).size === notice.pilotOnlyToolIds.length, toolPath, 'Remove duplicate tool IDs.');
    for (const id of notice.pilotOnlyToolIds) {
      const route = toolById.get(id)?.subscriptions[notice.policyId];
      check(route && urls.has(route.sourceUrl) && ['yes', 'partial', 'caution'].includes(route.level),
        toolPath, 'Use an ID with a supported route that cites this pilot: ' + id + '.');
    }

    const harnessPath = path + '.pilotOnlyHarnessIds';
    check(new Set(notice.pilotOnlyHarnessIds).size === notice.pilotOnlyHarnessIds.length, harnessPath, 'Remove duplicate harness IDs.');
    for (const id of notice.pilotOnlyHarnessIds) {
      const route = harnessCompareRecords.find((entry) => entry.id === id)?.providers[notice.harnessProviderId];
      check(route?.status === 'official' && urls.has(route.sourceUrl),
        harnessPath, 'Use an ID with an official route that cites this pilot: ' + id + '.');
    }
  }

  const repositories = repositorySet(toolRecords, harnessRecords);
  validateSnapshot(readData('github-snapshot.json'), repositories);

  return {
    tools: toolRecords.length,
    harnesses: harnessCompareRecords.length,
    repositories: repositories.size,
    fieldNotes: noteRecords.length,
    useCases: useCaseRecords.length,
  };
}

if (import.meta.main) {
  try {
    const result = validateData();
    console.log('Validated ' + result.tools + ' tools, ' + result.harnesses + ' harnesses, ' + result.repositories + ' GitHub snapshot entries, '
      + result.fieldNotes + ' field notes, and ' + result.useCases + ' use cases.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
