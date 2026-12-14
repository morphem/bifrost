import type { HarnessRecord } from '../core/types.ts';
import { getGitHubSnapshot } from '../data/index.ts';
import { el, link } from './dom.ts';

export function harnessFacts(harness: HarnessRecord): HTMLElement {
  const snapshot = harness.kind === 'harness' ? getGitHubSnapshot(harness.repo) : null;
  if (!snapshot) return el('span', { class: 'muted' },
    harness.kind === 'protocol' ? 'Protocol reference' : 'No GitHub snapshot');
  const release = snapshot.latestRelease && snapshot.latestReleaseDate
    ? `Repository release ${snapshot.latestRelease} · ${snapshot.latestReleaseDate.slice(0, 10)}`
    : 'No stable release listed';
  const stars = snapshot.stars === null ? 'Stars unverified' : `${snapshot.stars.toLocaleString('en')} stars`;
  return el('span', { class: 'sbs-note' },
    link(`GitHub · ${snapshot.fetchedAt.slice(0, 10)}`, snapshot.sourceUrl),
    ` · ${stars} · ${release}`);
}
