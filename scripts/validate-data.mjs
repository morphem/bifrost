import { readFileSync } from 'node:fs';

import { AXIS_IDS, SUBSCRIPTION_META } from '../src/core/scoring.ts';

const categories = ['control-plane', 'autonomous-bot', 'acp-editor'];
const subscriptionIds = Object.keys(SUBSCRIPTION_META);
const support = choice(['yes', 'partial', 'caution', 'no', 'unverified']);
const tone = choice(['cyan', 'sky', 'amber', 'violet', 'dim']);

export function isRepository(value) {
  return typeof value === 'string'
    && /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}\/[\w.-]{1,100}$/i.test(value)
    && !/\/\.{1,2}$|\.git$/i.test(value);
}

export function isIsoDate(value) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:[0-5]\d))?$/.test(value) ||
      !Number.isFinite(Date.parse(value))) return false;

  const date = value.slice(0, 10);
  return new Date(date).toISOString().slice(0, 10) === date;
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

function fields(keys, validate) {
  return record(Object.fromEntries(keys.map((key) => [key, validate])));
}

const sources = array(record({ label: string, url: https }));
const route = record({ level: support, tone, summary: string }, { tosNote: string });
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
  bestFor: string,
  keyGap: string,
  demos,
  sources,
}, { labNote: string }));

const harnesses = array(record({
  id,
  name: string,
  repo: repository,
  starsLabel: string,
  license: string,
  latestRelease: string,
  acpSupport: support,
  acpNote: string,
  subscriptions: string,
  wrapsOrImportedBy: string,
  tosTone: tone,
  tosNote: string,
  sourceUrl: https,
}));

const policies = array(record({
  id: choice(subscriptionIds),
  name: string,
  priceLabel: string,
  nativeHarness: string,
  thirdPartyPosture: string,
  hardLine: string,
  tone,
  sources,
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

export function validateData() {
  const toolRecords = validateFile('tools.json', tools);
  const harnessRecords = validateFile('harnesses.json', harnesses);
  const policyRecords = validateFile('policies.json', policies);
  const harnessIds = new Set(harnessRecords.map((harness) => harness.id));
  for (const [index, tool] of toolRecords.entries()) {
    const ids = new Set();
    for (const [harnessIndex, harnessId] of tool.harnesses.entries()) {
      const path = 'src/data/tools.json[' + index + '].harnesses[' + harnessIndex + ']';
      check(harnessIds.has(harnessId), path, 'Use a harness ID from harnesses.json.');
      check(!ids.has(harnessId), path, 'Remove duplicate harness ID "' + harnessId + '".');
      ids.add(harnessId);
    }
  }
  const policyIds = new Set(policyRecords.map((policy) => policy.id));
  for (const id of subscriptionIds) {
    check(policyIds.has(id), 'src/data/policies.json', 'Add the policy for "' + id + '".');
  }

  const snapshot = readData('github-snapshot.json');
  const path = 'src/data/github-snapshot.json';
  object(snapshot, path);
  const repositories = new Set(toolRecords.map((tool) => tool.repo).filter((repo) => repo !== null));
  for (const repo of repositories) {
    check(Object.hasOwn(snapshot, repo), path, 'Add the snapshot entry for "' + repo + '".');
  }
  for (const [repo, entry] of Object.entries(snapshot)) {
    const entryPath = path + '[' + JSON.stringify(repo) + ']';
    check(repositories.has(repo), entryPath, 'Use a repository from tools.json.');
    snapshotEntry(entry, entryPath);
    check(entry.repo === repo, entryPath + '.repo', 'Match the repository to its snapshot key.');
    check((entry.latestRelease === null) === (entry.latestReleaseDate === null),
      entryPath + '.latestReleaseDate', 'Set the release tag and date together.');
  }

  return { tools: toolRecords.length, repositories: repositories.size };
}

if (import.meta.main) {
  try {
    const result = validateData();
    console.log('Validated ' + result.tools + ' tools and ' + result.repositories + ' GitHub snapshot entries.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
