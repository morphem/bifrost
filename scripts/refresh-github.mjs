import { randomUUID } from 'node:crypto';
import { renameSync, rmSync, writeFileSync } from 'node:fs';

import { isIsoDate, isRepository, readData } from './validate-data.mjs';

const snapshotPath = 'src/data/github-snapshot.json';
const api = 'https://api.github.com';
const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GH_TOKEN) headers.Authorization = 'Bearer ' + process.env.GH_TOKEN;

async function request(path, allowMissingRelease = false, expectList = false) {
  const response = await fetch(api + path, {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (allowMissingRelease && response.status === 404) return null;
  if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status + '.');
  try {
    const body = await response.json();
    if (!body || typeof body !== 'object' || Array.isArray(body) !== expectList) throw new Error();
    return body;
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') throw error;
    throw new Error('GitHub returned invalid JSON data.');
  }
}

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

async function refreshRepository(repo) {
  const path = '/repos/' + repo;
  const metadata = await request(path);
  const license = metadata.license;
  const licenseLabel = license === null ? 'Unknown'
    : license?.spdx_id === 'NOASSERTION' ? license.name
    : license?.spdx_id;
  if (!isCount(metadata.stargazers_count) || !isCount(metadata.forks_count) ||
      !isCount(metadata.open_issues_count) || !isText(licenseLabel) ||
      (metadata.pushed_at !== null && !isIsoDate(metadata.pushed_at))) {
    throw new Error('GitHub returned invalid repository metadata.');
  }

  // Do not use /releases/latest: GitHub can mark an old release as "latest" (OpenCode marks
  // v1.19.6). Use the newest published release that is not a draft or a prerelease.
  const releases = await request(path + '/releases?per_page=30', true, true);
  const release = (releases ?? [])
    .filter((item) => item && !item.draft && !item.prerelease && isText(item.published_at))
    .sort((a, b) => b.published_at.localeCompare(a.published_at))[0] ?? null;
  if (release && (!isText(release.tag_name) || !isIsoDate(release.published_at))) {
    throw new Error('GitHub returned invalid release metadata.');
  }

  return {
    repo,
    stars: metadata.stargazers_count,
    forks: metadata.forks_count,
    license: licenseLabel,
    latestRelease: release?.tag_name ?? null,
    latestReleaseDate: release?.published_at ?? null,
    lastPush: metadata.pushed_at,
    openIssuesAndPrs: metadata.open_issues_count,
    fetchedAt: new Date().toISOString(),
    sourceUrl: api + path,
  };
}

function readSnapshot() {
  const snapshot = readData('github-snapshot.json');
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    throw new Error(snapshotPath + ': Enter an object with GitHub repository keys.');
  }
  return snapshot;
}

async function refresh() {
  const tools = readData('tools.json');
  if (!Array.isArray(tools) || tools.length === 0) {
    throw new Error('src/data/tools.json: Enter a non-empty tool array.');
  }
  const repos = new Set();
  for (const [index, tool] of tools.entries()) {
    if (tool?.repo === null) continue;
    if (!isRepository(tool?.repo)) {
      throw new Error('src/data/tools.json[' + index + '].repo: Enter a GitHub repository in owner/repo format.');
    }
    repos.add(tool.repo);
  }

  readSnapshot();
  const updates = new Map();
  for (const repo of repos) {
    try {
      updates.set(repo, await refreshRepository(repo));
    } catch (error) {
      const message = error.name === 'TimeoutError' || error.name === 'AbortError'
        ? 'The GitHub request timed out.'
        : error.message;
      console.warn(repo + ': ' + message + ' Keep the existing snapshot entry.');
    }
  }

  if (updates.size > 0) {
    // Read the current snapshot before applying the updates.
    const snapshot = readSnapshot();
    for (const [repo, entry] of updates) snapshot[repo] = entry;
    const temporary = snapshotPath + '.' + randomUUID() + '.tmp';
    try {
      writeFileSync(temporary, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' });
      renameSync(temporary, snapshotPath);
    } finally {
      rmSync(temporary, { force: true });
    }
  }
  console.log('Refreshed ' + updates.size + ' of ' + repos.size + ' GitHub snapshot entries.');
}

try {
  await refresh();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
