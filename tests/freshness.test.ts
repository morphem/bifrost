import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectUpdates, findLatestStable, latestStable } from '../scripts/refresh-github.mjs';

const timeoutError = () => Object.assign(new Error('timed out'), { name: 'TimeoutError' });
const statusError = (status: number) => Object.assign(new Error(`HTTP ${status}`), { status });

function fakeLoader(failures: Record<string, Error>) {
  const calls: string[] = [];
  const load = async (repo: string) => {
    calls.push(repo);
    if (failures[repo]) throw failures[repo];
    return { repo, stars: repo.length };
  };
  return { calls, load };
}

test('collectUpdates skips a timed out or malformed key with a warning and keeps the rest', async () => {
  const { calls, load } = fakeLoader({ 'o/b': timeoutError(), 'o/c': new Error('malformed data') });
  const warnings: string[] = [];
  const result = await collectUpdates(['o/a', 'o/b', 'o/c', 'o/d'], load, (m: string) => warnings.push(m));
  assert.deepEqual([...result.keys()], ['o/a', 'o/d']);
  assert.deepEqual(calls, ['o/a', 'o/b', 'o/c', 'o/d']);
  assert.equal(warnings.length, 2);
  const snapshot: Record<string, object> = { 'o/a': { old: 1 }, 'o/b': { old: 2 }, 'o/c': { old: 3 } };
  for (const [key, value] of result) snapshot[key] = value;
  assert.deepEqual(snapshot['o/a'], { repo: 'o/a', stars: 3 });
  assert.deepEqual(snapshot['o/b'], { old: 2 });
  assert.deepEqual(snapshot['o/c'], { old: 3 });
  assert.deepEqual(snapshot['o/d'], { repo: 'o/d', stars: 3 });
});

for (const status of [429, 403]) {
  test(`collectUpdates stops the batch on HTTP ${status} and keeps earlier successes`, async () => {
    const { calls, load } = fakeLoader({ 'o/b': statusError(status) });
    const warnings: string[] = [];
    const result = await collectUpdates(['o/a', 'o/b', 'o/c'], load, (m: string) => warnings.push(m));
    assert.deepEqual([...result.keys()], ['o/a']);
    assert.deepEqual(calls, ['o/a', 'o/b']);
    assert.ok(warnings.length >= 1);
    const snapshot: Record<string, object> = { 'o/b': { old: 2 }, 'o/c': { old: 3 } };
    for (const [key, value] of result) snapshot[key] = value;
    assert.deepEqual(snapshot, { 'o/a': { repo: 'o/a', stars: 3 }, 'o/b': { old: 2 }, 'o/c': { old: 3 } });
  });
}

const release = (tag_name: string, published_at: string, draft = false, prerelease = false) =>
  ({ tag_name, published_at, draft, prerelease });

test('latestStable returns the newest stable release by published_at', () => {
  const releases = [
    release('v1.0.0', '2026-11-01T10:00:00Z'),
    release('v1.2.0', '2026-12-01T10:00:00Z'),
    release('v1.1.0', '2026-11-15T10:00:00Z'),
    release('v2.0.0-rc.1', '2026-12-10T10:00:00Z', false, true),
    release('v2.0.0', '2026-12-12T10:00:00Z', true, false),
  ];
  const result = latestStable(releases);
  assert.equal(result, releases[1]);
});

test('latestStable returns null for no releases or only prereleases', () => {
  assert.equal(latestStable([]), null);
  assert.equal(latestStable([release('v1.0.0-beta', '2026-12-01T10:00:00Z', false, true)]), null);
});

test('latestStable throws on a malformed stable date or an empty tag_name', () => {
  assert.throws(() => latestStable([release('v1.0.0', 'not-a-date')]));
  assert.throws(() => latestStable([release('', '2026-12-01T10:00:00Z')]));
});

test('findLatestStable paginates past prerelease-saturated pages and falls back cleanly', async () => {
  const prereleasePage = Array.from({ length: 100 }, (_, i) =>
    release(`v0.1.0-nightly.${i}`, '2026-12-30T00:00:00Z', false, true));
  const stable = release('v0.1.18', '2026-12-26T00:00:00Z');
  const pagesRead: number[] = [];
  const found = await findLatestStable(async (page: number) => {
    pagesRead.push(page);
    return page === 1 ? prereleasePage : [stable];
  });
  assert.equal(found, stable);
  assert.deepEqual(pagesRead, [1, 2]);

  const fallback = await findLatestStable(
    async () => prereleasePage,
    async () => stable,
    2,
  );
  assert.equal(fallback, stable);

  const noStable = await findLatestStable(
    async () => prereleasePage,
    async () => { throw statusError(404); },
    2,
  );
  assert.equal(noStable, null);
});
