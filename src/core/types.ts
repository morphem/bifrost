export type ToolCategory = 'control-plane' | 'autonomous-bot' | 'acp-editor';

export type SubscriptionId =
  | 'chatgpt-plus'
  | 'claude-pro'
  | 'google-ai-pro'
  | 'github-copilot'
  | 'cursor'
  | 'opencode-go'
  | 'api-keys';

export type PriorityLevel = 0 | 25 | 50 | 75 | 100;

export type AxisId =
  | 'mobileRemote'
  | 'privacy'
  | 'tokenSink'
  | 'voice'
  | 'automation'
  | 'extensibility';

export type SupportLevel = 'yes' | 'partial' | 'caution' | 'no' | 'unverified';

export type SemanticTone = 'cyan' | 'sky' | 'amber' | 'violet' | 'dim';

export interface SourceRef {
  label: string;
  url: string;
}

export interface SubscriptionRoute {
  level: SupportLevel;
  tone: SemanticTone;
  summary: string;
  /** Policy caveat. Amber and violet routes cost ranking points only when this is set. */
  tosNote?: string;
  /** Primary HTTPS source for this route. The same URL is also in the tool's `sources[]`. */
  sourceUrl?: string;
}

export interface GitHubSnapshot {
  repo: string;
  stars: number | null;
  forks?: number | null;
  license: string;
  latestRelease: string | null;
  latestReleaseDate: string | null;
  lastPush: string | null;
  openIssuesAndPrs: number | null;
  fetchedAt: string;
  sourceUrl: string;
}

export interface SurfaceMatrix {
  web: SupportLevel;
  desktop: SupportLevel;
  terminal: SupportLevel;
  mobile: SupportLevel;
  transport: string;
  hosting: 'self-hosted' | 'hybrid' | 'cloud';
}

export interface PrivacyAudit {
  telemetryDefault: 'none' | 'minimal' | 'on' | 'cloud-required' | 'unverified';
  optOutQuality: string;
  authFileReads: string;
  relayExposure: string;
  verdictTone: SemanticTone;
  summary: string;
}

export interface DomainCapabilities {
  voiceDictation: SupportLevel;
  customStt: SupportLevel;
  voiceSummary: string;
  browserUse: SupportLevel;
  computerUse: SupportLevel;
  cicdSchedules: SupportLevel;
  worktreesDelegation: SupportLevel;
  sessionImport: SupportLevel;
  domainsSummary: string;
}

export interface DemoLink {
  label: string;
  url: string;
  kind: 'video' | 'gif' | 'screenshot' | 'interactive' | 'docs';
}

export interface ToolRecord {
  id: string;
  name: string;
  tagline: string;
  category: ToolCategory;
  openSource: boolean;
  licenseLabel: string;
  homepage: string;
  repo: string | null;
  verifiedAt: string;
  labPilot: boolean;
  labNote?: string;
  axes: Record<AxisId, number>;
  subscriptions: Record<SubscriptionId, SubscriptionRoute>;
  harnesses: string[];
  surfaces: SurfaceMatrix;
  privacy: PrivacyAudit;
  capabilities: DomainCapabilities;
  bestFor: string;
  keyGap: string;
  workflow: [string, string, string];
  privacySignal: string;
  demos: DemoLink[];
  sources: SourceRef[];
}

export interface HarnessRecord {
  id: string;
  name: string;
  /** GitHub `owner/repo`, or `null` when no public source repository exists (use `sourceUrl`). */
  repo: string | null;
  starsLabel: string;
  license: string;
  latestRelease: string;
  acpSupport: SupportLevel;
  acpNote: string;
  subscriptions: string;
  plansLabel: string;
  wrapsOrImportedBy: string;
  tosTone: SemanticTone;
  tosNote: string;
  sourceUrl: string;
}

export interface ProviderPolicy {
  id: SubscriptionId;
  name: string;
  priceLabel: string;
  nativeHarness: string;
  thirdPartyPosture: string;
  hardLine: string;
  tone: SemanticTone;
  sources: SourceRef[];
}

export interface UserProfile {
  category: ToolCategory | 'all';
  subscriptions: SubscriptionId[];
  priorities: Record<AxisId, number>;
  onlyOpenSource: boolean;
  /** Optional use-case filter (`UseCase.id`). It filters the list and never changes scores. */
  useCase?: string;
}

export interface AxisBreakdown {
  axis: AxisId;
  target: number;
  capability: number;
  gap: number;
  aligned: boolean;
}

export interface RankedTool {
  tool: ToolRecord;
  score: number;
  subscriptionScore: number;
  priorityScore: number;
  tosPenalty: number;
  matchedSubscriptions: SubscriptionId[];
  cautionSubscriptions: SubscriptionId[];
  missingSubscriptions: SubscriptionId[];
  axisBreakdown: AxisBreakdown[];
  topStrength: AxisId;
  biggestGap: AxisBreakdown | null;
}

export type FieldNoteKind = 'praise' | 'friction' | 'caveat';

export type FieldNoteProvenance = 'lab' | 'practitioner' | 'issue-tracker' | 'vendor';

export interface FieldNote {
  id: string;
  toolId: string;
  kind: FieldNoteKind;
  /** `lab` is allowed only for tools with `labPilot: true`. */
  provenance: FieldNoteProvenance;
  /** One sentence, 120 characters or fewer. No personal handles. */
  claim: string;
  /** 200 characters or fewer. */
  context?: string;
  axes: AxisId[];
  source: SourceRef;
  observedAt: string;
  version?: string;
}

export type UseCasePersona = 'solo-dev' | 'homelab' | 'team' | 'voice-first';

export interface UseCase {
  id: string;
  /** 48 characters or fewer. */
  title: string;
  /** 140 characters or fewer. */
  summary: string;
  persona: UseCasePersona;
  steps: [string, string, string];
  toolIds: string[];
  plans: SubscriptionId[];
  evidence: SourceRef[];
}
