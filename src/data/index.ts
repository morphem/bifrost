import type { GitHubSnapshot, HarnessRecord, ProviderPolicy, ToolRecord } from '../core/types';
import githubSnapshotJson from './github-snapshot.json';
import harnessesJson from './harnesses.json';
import policiesJson from './policies.json';
import toolsJson from './tools.json';

// JSON imports widen string unions to `string`, so the records need a cast.
// The dataset author checks enum values against src/core/types.ts.
export const TOOLS: readonly ToolRecord[] = toolsJson as unknown as ToolRecord[];

export const GITHUB_SNAPSHOTS: Readonly<Record<string, GitHubSnapshot>> =
  githubSnapshotJson as unknown as Record<string, GitHubSnapshot>;

export const HARNESSES: readonly HarnessRecord[] = harnessesJson as unknown as HarnessRecord[];

export const PROVIDER_POLICIES: readonly ProviderPolicy[] =
  policiesJson as unknown as ProviderPolicy[];

export const DATA_VERIFIED_AT = '2026-11-26';

export function getGitHubSnapshot(repo: string | null): GitHubSnapshot | null {
  if (repo === null) return null;
  return GITHUB_SNAPSHOTS[repo] ?? null;
}
