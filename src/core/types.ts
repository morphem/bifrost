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
  livePreview?: string;
  manualProfiles?: string;
  voiceSummary: string;
  browserUse: SupportLevel;
  computerUse: SupportLevel;
  cicdSchedules: SupportLevel;
  worktreesDelegation: SupportLevel;
  sessionImport: SupportLevel;
  domainsSummary: string;
}

export type ModelCatalogMode =
  | 'pass-through'
  | 'dynamic-host'
  | 'remote-manifest'
  | 'dynamic-bundled-sdk'
  | 'hardcoded';

export interface ModelCatalogInfo {
  mode: ModelCatalogMode;
  tone: SemanticTone;
  escapeHatch: string;
  summary: string;
  verifiedAt: string;
  sourceUrl: string;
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
  modelCatalog: ModelCatalogInfo;
  bestFor: string;
  keyGap: string;
  workflow: [string, string, string];
  privacySignal: string;
  demos: DemoLink[];
  sources: SourceRef[];
}

export interface HarnessRecord {
  kind: 'harness' | 'protocol';
  id: string;
  name: string;
  repo: string | null;
  license: string;
  verifiedAt: string;
  sources: SourceRef[];
  acpSupport: SupportLevel;
  acpNote: string;
  subscriptions: string;
  plansLabel: string;
  tosTone: SemanticTone;
  tosNote: string;
}

export interface ProviderPolicy {
  id: SubscriptionId;
  name: string;
  priceLabel: string;
  nativeHarness: string;
  thirdPartyPosture: string;
  hardLine: string;
  tone: SemanticTone;
  verifiedAt: string;
  sources: SourceRef[];
}

export interface PilotNotice {
  id: string;
  title: string;
  summary: string;
  startsAt: string;
  endsAt: string;
  policyId: SubscriptionId;
  harnessProviderId: HarnessProviderId;
  verifiedAt: string;
  sources: SourceRef[];
  pilotOnlyToolIds: string[];
  pilotOnlyHarnessIds: string[];
}

export const TOOL_REQUIREMENTS = ['mobile', 'voice', 'custom-stt', 'no-telemetry'] as const;
export type ToolRequirement = typeof TOOL_REQUIREMENTS[number];

export interface UserProfile {
  requirements?: ToolRequirement[];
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
  /** UTC calendar day (YYYY-MM-DD) of the last check of the tool list and evidence. */
  verifiedAt: string;
}

export type HarnessProviderId =
  | 'github-copilot'
  | 'claude-plan'
  | 'chatgpt-plan'
  | 'google-ai-plan'
  | 'opencode-go'
  | 'aws-bedrock'
  | 'google-vertex'
  | 'azure-foundry'
  | 'custom-gateway'
  | 'local-models';

export type HarnessAuthStatus =
  | 'native'
  | 'official'
  | 'cloud-api'
  | 'unofficial'
  | 'impersonation'
  | 'no'
  | 'unverified';

export interface HarnessAuthRoute {
  status: HarnessAuthStatus;
  tone: SemanticTone;
  summary: string;
  enterpriseNote?: string;
  sourceUrl?: string;
}

export type HarnessCopilotPosture =
  | 'official'
  | 'partner'
  | 'editor-api'
  | 'impersonation'
  | 'none'
  | 'unverified';

export type HarnessWindowsSupport = 'native' | 'partial' | 'wsl' | 'unverified';

export type HarnessTelemetryDefault = 'none' | 'opt-in' | 'minimal' | 'on' | 'unverified';

export interface HarnessComparisonRecord extends HarnessRecord {
  kind: 'harness';
  tagline: string;
  openSource: boolean;
  homepage: string;
  providers: Record<HarnessProviderId, HarnessAuthRoute>;
  enterprise: {
    copilotPosture: HarnessCopilotPosture;
    gheSso: SupportLevel;
    windowsSupport: HarnessWindowsSupport;
    windowsNote: string;
    summary: string;
  };
  agentic: {
    subagents: SupportLevel;
    parallel: SupportLevel;
    worktreeIsolation: SupportLevel;
    crossHarness: SupportLevel;
    planMode: SupportLevel;
    schedules: SupportLevel;
    osSandbox: SupportLevel;
    mcpClient: SupportLevel;
    summary: string;
    sandboxNote: string;
  };
  surfaces: {
    terminal: SupportLevel;
    desktop: SupportLevel;
    web: SupportLevel;
    ide: SupportLevel;
    headless: SupportLevel;
    sdk: SupportLevel;
    acpServer: SupportLevel;
    acpClient: SupportLevel;
    summary: string;
  };
  tools: {
    vision: SupportLevel;
    browserUse: SupportLevel;
    computerUse: SupportLevel;
    webSearch: SupportLevel;
    extensibilityNote: string;
    summary: string;
  };
  governance: {
    infrastructureNote: string;
    wslNote: string;
  };
  privacy: {
    telemetryDefault: HarnessTelemetryDefault;
    optOut: string;
    tone: SemanticTone;
    summary: string;
  };
  benchmark: {
    aaLunaScore: number | null;
    aaLunaCostUsd: number | null;
    aaNote: string;
  };
  bestFor: string;
  keyGap: string;
}

export type HarnessProfileMode = 'organization' | 'individual';

export type HarnessRequirementId =
  | 'windows-native'
  | 'os-sandbox'
  | 'parallel-subagents'
  | 'worktree-isolation'
  | 'cross-harness'
  | 'acp-server'
  | 'ide-bridge'
  | 'telemetry-off'
  | 'open-source';

export interface HarnessFilterState {
  mode: HarnessProfileMode;
  providers: HarnessProviderId[];
  sanctionedOnly: boolean;
  requirements: HarnessRequirementId[];
}

export interface HarnessWorkflowPath {
  label: string;
  badge: string;
  tone: SemanticTone;
  stack: string;
  summary: string;
  caveat: string;
  harnessIds: string[];
}

export interface HarnessWorkflowGuide {
  id: string;
  mode: HarnessProfileMode;
  shortLabel: string;
  eyebrow: string;
  title: string;
  summary: string;
  presetId: string;
  /** UTC calendar day (YYYY-MM-DD) of the last check of the paths and sources. */
  verifiedAt: string;
  paths: [HarnessWorkflowPath, HarnessWorkflowPath, HarnessWorkflowPath];
  auditNote: string;
  sources: SourceRef[];
}
