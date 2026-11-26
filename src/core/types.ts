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
  tosNote?: string;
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
  demos: DemoLink[];
  sources: SourceRef[];
}

export interface HarnessRecord {
  id: string;
  name: string;
  repo: string;
  starsLabel: string;
  license: string;
  latestRelease: string;
  acpSupport: SupportLevel;
  acpNote: string;
  subscriptions: string;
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
