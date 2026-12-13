import type {
  FieldNote,
  GitHubSnapshot,
  HarnessComparisonRecord,
  HarnessRecord,
  HarnessWorkflowGuide,
  PilotNotice,
  ProviderPolicy,
  ToolRecord,
  UseCase,
} from '../core/types';
import fieldNotesJson from './field-notes.json';
import githubSnapshotJson from './github-snapshot.json';
import harnessCompareJson from './harness-compare.json';
import harnessWorkflowsJson from './harness-workflows.json';
import harnessesJson from './harnesses.json';
import noticesJson from './notices.json';
import policiesJson from './policies.json';
import toolsJson from './tools.json';
import useCasesJson from './use-cases.json';

// JSON imports widen string unions to `string`, so the records need a cast.
// scripts/validate-data.mjs checks enum values against src/core/types.ts.
export const TOOLS: readonly ToolRecord[] = toolsJson as unknown as ToolRecord[];

export const GITHUB_SNAPSHOTS: Readonly<Record<string, GitHubSnapshot>> =
  githubSnapshotJson as unknown as Record<string, GitHubSnapshot>;

export const HARNESSES: readonly HarnessRecord[] = harnessesJson as unknown as HarnessRecord[];

export const HARNESS_COMPARE: readonly HarnessComparisonRecord[] =
  harnessCompareJson as unknown as HarnessComparisonRecord[];

export const HARNESS_WORKFLOWS: readonly HarnessWorkflowGuide[] =
  harnessWorkflowsJson as unknown as HarnessWorkflowGuide[];

export const PROVIDER_POLICIES: readonly ProviderPolicy[] =
  policiesJson as unknown as ProviderPolicy[];

export const PILOT_NOTICES: readonly PilotNotice[] = noticesJson as unknown as PilotNotice[];

export const FIELD_NOTES: readonly FieldNote[] = fieldNotesJson as unknown as FieldNote[];

export const USE_CASES: readonly UseCase[] = useCasesJson as unknown as UseCase[];

/** Verification date range across all tools: one date, or "min – max". */
export function verifiedRange(tools: readonly Pick<ToolRecord, 'verifiedAt'>[]): string {
  const dates = tools.map((tool) => tool.verifiedAt.slice(0, 10)).sort();
  if (dates.length === 0) return '';
  const first = dates[0];
  const last = dates[dates.length - 1];
  return first === last ? first : `${first} – ${last}`;
}

export const DATA_VERIFIED_AT = verifiedRange(TOOLS);
export const HARNESS_VERIFIED_AT = verifiedRange(HARNESS_COMPARE);

export function getGitHubSnapshot(repo: string | null): GitHubSnapshot | null {
  if (repo === null) return null;
  return GITHUB_SNAPSHOTS[repo] ?? null;
}

export function getFieldNotesForTool(toolId: string): FieldNote[] {
  return FIELD_NOTES.filter((note) => note.toolId === toolId);
}

export function getUseCasesForTool(toolId: string): UseCase[] {
  return USE_CASES.filter((useCase) => useCase.toolIds.includes(toolId));
}
