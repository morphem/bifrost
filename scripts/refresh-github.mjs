import { randomUUID } from 'node:crypto';
import { renameSync, rmSync, writeFileSync } from 'node:fs';

import { isIsoDate, readData, repositorySet } from './validate-data.mjs';

const snapshotPath = 'src/data/github-snapshot.json';
const api = 'https://api.github.com';
const headers = { Accept: 'application/vnd.github+json' };
if (process.env.GH_TOKEN) headers.Authorization = 'Bearer ' + process.env.GH_TOKEN;

async function request(path, expectList = false) {
  const response = await fetch(api + path, {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw Object.assign(new Error('GitHub returned HTTP ' + response.status + '.'), { status: response.status });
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

export function latestStable(releases) {
  let latest = null;
  for (const item of releases) {
    if (typeof item?.draft !== 'boolean' || typeof item.prerelease !== 'boolean') {
      throw new Error('GitHub returned invalid release flags.');
    }
    if (item.draft || item.prerelease) continue;
    if (!isText(item.tag_name) || !isIsoDate(item.published_at)) throw new Error('GitHub returned invalid release metadata.');
    if (!latest || Date.parse(item.published_at) > Date.parse(latest.published_at)) latest = item;
  }
  return latest;
}

const MAX_RELEASE_PAGES = 5;

export async function findLatestStable(loadPage, loadLatest = null, maxPages = MAX_RELEASE_PAGES) {
  for (let page = 1; page <= maxPages; page += 1) {
    const releases = await loadPage(page);
    const release = latestStable(releases);
    if (release) return release;
    if (releases.length < 100) return null;
  }
  if (loadLatest) {
    try {
      const latest = await loadLatest();
      if (latest && !latest.draft && !latest.prerelease) {
        if (!isText(latest.tag_name) || !isIsoDate(latest.published_at)) {
          throw new Error('GitHub returned invalid release metadata.');
        }
        return latest;
      }
    } catch (error) {
      if (error.status !== 404) throw error;
    }
  }
  return null;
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

  // Do not start with /releases/latest: GitHub can mark an old release as "latest" (OpenCode marks
  // v1.19.6). Scan up to five pages of releases for the newest non-draft, non-prerelease entry,
  // and fall back to /releases/latest only if earlier pages are saturated with prereleases.
  const release = await findLatestStable(
    (page) => request(path + '/releases?per_page=100&page=' + page, true),
    () => request(path + '/releases/latest', false),
  );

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

export async function collectUpdates(repos, load = refreshRepository, warn = console.warn) {
  const updates = new Map();
  for (const repo of repos) {
    try {
      updates.set(repo, await load(repo));
    } catch (error) {
      const message = error.name === 'TimeoutError' || error.name === 'AbortError'
        ? 'The GitHub request timed out.'
        : error.message;
      warn(repo + ': ' + message + ' Keep the existing snapshot entry.');
      if (error.status === 429 || error.status === 403) break;
    }
  }

  return updates;
}

async function refresh() {
  const repos = repositorySet(readData('tools.json'), readData('harnesses.json'));
  const current = readSnapshot();
  const targets = process.argv.includes('--missing') ? [...repos].filter((repo) => !Object.hasOwn(current, repo)) : [...repos];
  if (!process.env.GH_TOKEN && targets.length * 2 > 60) {
    console.warn('GH_TOKEN is not set. Unauthenticated GitHub requests are limited to 60 per hour and may stop before all ' + targets.length + ' repositories finish.');
  }
  const updates = await collectUpdates(targets);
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
  console.log('Refreshed ' + updates.size + ' of ' + targets.length + ' requested entries across ' + repos.size + ' repositories.');
}

if (import.meta.main) {
  try {
    await refresh();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
