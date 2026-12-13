import type {
  HarnessAuthRoute,
  HarnessAuthStatus,
  HarnessComparisonRecord,
  HarnessFilterState,
  HarnessProfileMode,
  HarnessProviderId,
  HarnessRequirementId,
  SemanticTone,
  ToolRecord,
} from './types.ts';

export interface HarnessProviderMeta {
  id: HarnessProviderId;
  label: string;
  shortLabel: string;
  hint: string;
  group: 'subscription' | 'enterprise';
}

export const HARNESS_PROVIDERS: readonly HarnessProviderMeta[] = [
  {
    id: 'github-copilot',
    label: 'GitHub Copilot',
    shortLabel: 'GitHub Copilot',
    hint: 'Pro · Business · Enterprise seat login',
    group: 'subscription',
  },
  {
    id: 'claude-plan',
    label: 'Claude plan',
    shortLabel: 'Claude plan',
    hint: 'Pro · Max · Team · Enterprise login',
    group: 'subscription',
  },
  {
    id: 'chatgpt-plan',
    label: 'ChatGPT plan',
    shortLabel: 'ChatGPT plan',
    hint: 'Plus · Pro · Team · Enterprise login',
    group: 'subscription',
  },
  {
    id: 'google-ai-plan',
    label: 'Google AI Pro / Ultra',
    shortLabel: 'Google AI Pro / Ultra',
    hint: 'Personal Google AI Pro or Ultra sign-in. Check each harness for eligible tiers.',
    group: 'subscription',
  },
  {
    id: 'opencode-go',
    label: 'OpenCode Go',
    shortLabel: 'OpenCode Go',
    hint: 'Flat coding plan API key',
    group: 'subscription',
  },
  {
    id: 'aws-bedrock',
    label: 'AWS Bedrock',
    shortLabel: 'AWS Bedrock',
    hint: 'Corporate AWS tenant & IAM/SSO',
    group: 'enterprise',
  },
  {
    id: 'google-vertex',
    label: 'Google Vertex AI',
    shortLabel: 'Vertex AI',
    hint: 'GCP tenant & ADC / service account',
    group: 'enterprise',
  },
  {
    id: 'azure-foundry',
    label: 'Azure AI Foundry',
    shortLabel: 'Azure Foundry',
    hint: 'Entra ID / Azure OpenAI tenant',
    group: 'enterprise',
  },
  {
    id: 'custom-gateway',
    label: 'Custom Gateway / API',
    shortLabel: 'Gateway / API',
    hint: 'LiteLLM, corporate proxy, or direct keys',
    group: 'enterprise',
  },
  {
    id: 'local-models',
    label: 'Local models',
    shortLabel: 'Local (Ollama)',
    hint: 'Ollama, vLLM, or LM Studio on-device',
    group: 'enterprise',
  },
];

export const HARNESS_PROVIDER_IDS = HARNESS_PROVIDERS.map(({ id }) => id);
export const HARNESS_PROVIDER_META: Readonly<Record<HarnessProviderId, HarnessProviderMeta>> =
  Object.fromEntries(HARNESS_PROVIDERS.map((item) => [item.id, item])) as Record<HarnessProviderId, HarnessProviderMeta>;

export interface HarnessRequirementMeta {
  id: HarnessRequirementId;
  label: string;
  description: string;
  check: (harness: HarnessComparisonRecord) => boolean;
  failReason: string;
}

export const HARNESS_REQUIREMENTS: readonly HarnessRequirementMeta[] = [
  {
    id: 'windows-native',
    label: 'Native Windows',
    description: 'Official Windows install without requiring WSL.',
    check: (h) => h.enterprise.windowsSupport === 'native',
    failReason: 'Requires WSL or has only partial/unverified native Windows support.',
  },
  {
    id: 'os-sandbox',
    label: 'OS sandbox',
    description: 'Isolates tool execution with OS sandboxing (Seatbelt, bubblewrap, AppContainer, Docker, or remote sandbox).',
    check: (h) => h.agentic.osSandbox === 'yes',
    failReason: 'No verified built-in OS sandbox.',
  },
  {
    id: 'parallel-subagents',
    label: 'Parallel subagents',
    description: 'Can run multiple subagents concurrently.',
    check: (h) => h.agentic.subagents === 'yes' && h.agentic.parallel === 'yes',
    failReason: 'Does not ship verified parallel subagents.',
  },
  {
    id: 'worktree-isolation',
    label: 'Worktree isolation',
    description: 'Isolates parallel tasks in separate git worktrees.',
    check: (h) => h.agentic.worktreeIsolation === 'yes' || h.agentic.worktreeIsolation === 'partial',
    failReason: 'No verified git worktree isolation for subagents.',
  },
  {
    id: 'cross-harness',
    label: 'Delegates to other harnesses',
    description: 'Can act as an ACP client or run external coding harnesses as subagents.',
    check: (h) => h.surfaces.acpClient === 'yes' || h.surfaces.acpClient === 'partial',
    failReason: 'Does not delegate to external coding harnesses over ACP.',
  },
  {
    id: 'acp-server',
    label: 'Native ACP server',
    description: 'Ships a built-in ACP server so control planes (Paseo, Zed, T3 Code) can drive it directly.',
    check: (h) => h.surfaces.acpServer === 'yes',
    failReason: 'No native ACP server (requires an adapter or unsupported).',
  },
  {
    id: 'ide-bridge',
    label: 'IDE / VS Code integration',
    description: 'Ships an official IDE extension or native VS Code bridge.',
    check: (h) => h.surfaces.ide === 'yes',
    failReason: 'No native IDE extension (ACP editor integration only or none).',
  },
  {
    id: 'telemetry-off',
    label: 'Telemetry off by default',
    description: 'Telemetry is off, opt-in, or absent by default.',
    check: (h) => h.privacy.telemetryDefault === 'none' || h.privacy.telemetryDefault === 'opt-in',
    failReason: 'Telemetry is on by default or unverified.',
  },
  {
    id: 'open-source',
    label: 'Open source',
    description: 'OSI-approved open-source license with public source code.',
    check: (h) => h.openSource,
    failReason: 'Closed-source or proprietary license.',
  },
];

export const HARNESS_REQUIREMENT_IDS = HARNESS_REQUIREMENTS.map(({ id }) => id);
const REQUIREMENT_BY_ID: Readonly<Record<HarnessRequirementId, HarnessRequirementMeta>> =
  Object.fromEntries(HARNESS_REQUIREMENTS.map((item) => [item.id, item])) as Record<HarnessRequirementId, HarnessRequirementMeta>;

export interface HarnessPreset {
  id: string;
  mode: HarnessProfileMode;
  label: string;
  description: string;
  state: HarnessFilterState;
}

export const HARNESS_PRESETS: readonly HarnessPreset[] = [
  {
    id: 'org-copilot',
    mode: 'organization',
    label: 'GitHub Copilot Enterprise',
    description: 'Sanctioned replacements for OpenCode when your organization gives you a GitHub Copilot seat.',
    state: {
      mode: 'organization',
      providers: ['github-copilot'],
      sanctionedOnly: true,
      requirements: [],
    },
  },
  {
    id: 'org-copilot-windows',
    mode: 'organization',
    label: 'Copilot Enterprise · Native Windows',
    description: 'Sanctioned Copilot routes that install natively on corporate Windows without WSL.',
    state: {
      mode: 'organization',
      providers: ['github-copilot'],
      sanctionedOnly: true,
      requirements: ['windows-native'],
    },
  },
  {
    id: 'org-cloud',
    mode: 'organization',
    label: 'Cloud tenants (Bedrock · Vertex · Foundry)',
    description: 'Harnesses that run inside your company cloud tenant with an OS sandbox.',
    state: {
      mode: 'organization',
      providers: ['aws-bedrock', 'google-vertex', 'azure-foundry'],
      sanctionedOnly: true,
      requirements: ['os-sandbox'],
    },
  },
  {
    id: 'ind-multisub',
    mode: 'individual',
    label: 'Multi-subscription coding',
    description: 'Personal coding across Claude, ChatGPT, Google AI Pro or Ultra, and GitHub Copilot plans.',
    state: {
      mode: 'individual',
      providers: ['claude-plan', 'chatgpt-plan', 'google-ai-plan', 'github-copilot'],
      sanctionedOnly: false,
      requirements: [],
    },
  },
  {
    id: 'ind-parallel',
    mode: 'individual',
    label: 'Parallel subagents & sandbox',
    description: 'Terminal harnesses built for parallel agent runs with OS sandboxing.',
    state: {
      mode: 'individual',
      providers: [],
      sanctionedOnly: false,
      requirements: ['parallel-subagents', 'os-sandbox'],
    },
  },
  {
    id: 'ind-oss-local',
    mode: 'individual',
    label: 'Open source & local models',
    description: 'Open-source harnesses that work with Ollama or local OpenAI-compatible servers.',
    state: {
      mode: 'individual',
      providers: ['local-models'],
      sanctionedOnly: false,
      requirements: ['open-source'],
    },
  },
];

export const DEFAULT_HARNESS_STATES: Readonly<Record<HarnessProfileMode, HarnessFilterState>> = {
  organization: structuredClone(HARNESS_PRESETS[0].state),
  individual: structuredClone(HARNESS_PRESETS[3].state),
};

export const DEFAULT_COMPARE_IDS: readonly string[] = ['opencode', 'copilot-cli', 'claude-code'];

export interface HarnessComparePreset {
  id: string;
  label: string;
  description: string;
  ids: readonly string[];
}

export const HARNESS_COMPARE_PRESETS: readonly HarnessComparePreset[] = [
  {
    id: 'opencode-copilot-claude',
    label: 'OpenCode vs Copilot app vs Claude Code',
    description: 'Corporate Copilot Enterprise & transparent open-source benchmark trio.',
    ids: ['opencode', 'copilot-cli', 'claude-code'],
  },
  {
    id: 'opencode-omp-pi',
    label: 'OpenCode vs Oh My Pi vs Pi',
    description: 'Compare formal GitHub Copilot partnership against OAuth client ID spoofing.',
    ids: ['opencode', 'oh-my-pi', 'pi'],
  },
  {
    id: 'frontier-native',
    label: 'Claude Code vs Codex CLI vs Antigravity CLI',
    description: 'The three native frontier vendor harnesses side by side.',
    ids: ['claude-code', 'codex-cli', 'antigravity-cli'],
  },
  {
    id: 'enterprise-multi',
    label: 'OpenCode vs Copilot app vs Goose vs Cline',
    description: 'Enterprise-ready desktop, IDE, and Linux Foundation open-source options.',
    ids: ['opencode', 'copilot-cli', 'goose', 'cline'],
  },
];

export const AUTH_STATUS_LABELS: Readonly<Record<HarnessAuthStatus, string>> = {
  native: 'Native',
  official: 'Official',
  'cloud-api': 'Cloud / API',
  unofficial: 'Conditional',
  impersonation: 'Spoofed ID',
  no: 'Unavailable',
  unverified: 'Unverified',
};

const ROUTE_RANK: Readonly<Record<HarnessAuthStatus, number>> = {
  native: 5,
  official: 4,
  'cloud-api': 3,
  unofficial: 2,
  impersonation: 1,
  unverified: 0,
  no: 0,
};

export function isUsableAuth(status: HarnessAuthStatus): boolean {
  return status === 'native' || status === 'official' || status === 'cloud-api'
    || status === 'unofficial' || status === 'impersonation';
}

export function isSanctionedAuth(status: HarnessAuthStatus): boolean {
  return status === 'native' || status === 'official' || status === 'cloud-api';
}

export interface EvaluatedHarness {
  harness: HarnessComparisonRecord;
  rank: number;
  fitLabel: string;
  fitTone: SemanticTone;
  bestRoute: { provider: HarnessProviderId; route: HarnessAuthRoute } | null;
  matchedProviders: HarnessProviderId[];
  cautionProviders: HarnessProviderId[];
}

export interface ExcludedHarness {
  harness: HarnessComparisonRecord;
  reasons: string[];
}

export interface HarnessEvaluation {
  matched: EvaluatedHarness[];
  excluded: ExcludedHarness[];
}

function capabilityWeight(h: HarnessComparisonRecord): number {
  let score = 0;
  if (h.agentic.subagents === 'yes') score += 6;
  if (h.agentic.parallel === 'yes') score += 6;
  if (h.agentic.worktreeIsolation === 'yes') score += 5;
  else if (h.agentic.worktreeIsolation === 'partial') score += 2;
  if (h.agentic.osSandbox === 'yes') score += 6;
  if (h.surfaces.acpServer === 'yes') score += 5;
  else if (h.surfaces.acpServer === 'partial') score += 2;
  if (h.surfaces.acpClient === 'yes') score += 4;
  else if (h.surfaces.acpClient === 'partial') score += 2;
  if (h.surfaces.ide === 'yes') score += 4;
  if (h.enterprise.windowsSupport === 'native') score += 4;
  if (h.privacy.telemetryDefault === 'none' || h.privacy.telemetryDefault === 'opt-in') score += 3;
  return score;
}

export function evaluateHarnesses(
  harnesses: readonly HarnessComparisonRecord[],
  state: HarnessFilterState,
): HarnessEvaluation {
  const matched: EvaluatedHarness[] = [];
  const excluded: ExcludedHarness[] = [];

  for (const harness of harnesses) {
    const reasons: string[] = [];

    // 1. Provider match check (when one or more providers are selected, require at least one route).
    const matchedProviders: HarnessProviderId[] = [];
    const cautionProviders: HarnessProviderId[] = [];
    const impersonatedSelected: HarnessProviderId[] = [];
    const unofficialSelected: HarnessProviderId[] = [];
    let bestRoute: { provider: HarnessProviderId; route: HarnessAuthRoute } | null = null;

    if (state.providers.length > 0) {
      for (const providerId of state.providers) {
        const route = harness.providers[providerId];
        if (!isUsableAuth(route.status)) continue;

        if (state.sanctionedOnly && !isSanctionedAuth(route.status)) {
          if (route.status === 'impersonation') impersonatedSelected.push(providerId);
          else unofficialSelected.push(providerId);
          continue;
        }

        matchedProviders.push(providerId);
        if (route.status === 'unofficial' || route.status === 'impersonation' || route.tone === 'amber' || route.tone === 'violet') {
          cautionProviders.push(providerId);
        }
        if (!bestRoute || ROUTE_RANK[route.status] > ROUTE_RANK[bestRoute.route.status]) {
          bestRoute = { provider: providerId, route };
        }
      }

      if (matchedProviders.length === 0) {
        if (impersonatedSelected.length > 0) {
          const names = impersonatedSelected.map((id) => HARNESS_PROVIDER_META[id].shortLabel).join(', ');
          reasons.push(`Blocked by Sanctioned auth only: impersonates another OAuth client or copies IDE tokens for ${names}.`);
        } else if (unofficialSelected.length > 0) {
          const names = unofficialSelected.map((id) => HARNESS_PROVIDER_META[id].shortLabel).join(', ');
          reasons.push(`Blocked by Sanctioned auth only: relies on an unofficial adapter or workaround for ${names}.`);
        } else {
          const names = state.providers.map((id) => HARNESS_PROVIDER_META[id].shortLabel).join(' or ');
          reasons.push(`No verified route for ${names}.`);
        }
      }
    }

    // 2. Hard requirements check.
    for (const reqId of state.requirements) {
      const req = REQUIREMENT_BY_ID[reqId];
      if (!req.check(harness)) {
        reasons.push(req.failReason);
      }
    }

    if (reasons.length > 0) {
      excluded.push({ harness, reasons });
      continue;
    }

    // 3. Determine transparent fit badge and sort rank.
    let fitLabel = 'Matches filters';
    let fitTone: SemanticTone = 'cyan';
    let routeScore = 0;

    if (bestRoute) {
      const { status } = bestRoute.route;
      routeScore = ROUTE_RANK[status] * 25 + matchedProviders.length * 8;
      if (status === 'native') {
        fitLabel = state.mode === 'organization' ? 'Official native runtime' : 'Native plan login';
        fitTone = 'cyan';
      } else if (status === 'official') {
        fitLabel = harness.enterprise.copilotPosture === 'partner' && bestRoute.provider === 'github-copilot'
          ? 'Official GitHub partner'
          : harness.enterprise.copilotPosture === 'editor-api' && bestRoute.provider === 'github-copilot'
            ? 'Official VS Code LM API'
            : 'Official integration';
        fitTone = 'cyan';
      } else if (status === 'cloud-api') {
        fitLabel = 'Enterprise cloud / API';
        fitTone = 'cyan';
      } else if (status === 'unofficial') {
        fitLabel = 'Conditional / ToS caveat';
        fitTone = 'amber';
      } else if (status === 'impersonation') {
        fitLabel = 'OAuth impersonation';
        fitTone = 'violet';
      }
    } else if (state.mode === 'organization') {
      fitLabel = harness.agentic.osSandbox === 'yes' ? 'Sandboxed harness' : 'No OS sandbox';
      fitTone = harness.agentic.osSandbox === 'yes' ? 'cyan' : 'dim';
    }

    const copilotBonus = state.providers.includes('github-copilot')
      ? (harness.id === 'copilot-cli' ? 28
        : harness.enterprise.copilotPosture === 'partner' ? 26
          : harness.enterprise.copilotPosture === 'editor-api' ? 14
            : 0)
      : 0;

    const rank = routeScore + capabilityWeight(harness)
      + (state.mode === 'organization' && harness.enterprise.gheSso === 'yes' ? 8 : 0)
      + copilotBonus;

    matched.push({
      harness,
      rank,
      fitLabel,
      fitTone,
      bestRoute,
      matchedProviders,
      cautionProviders,
    });
  }

  matched.sort((a, b) => b.rank - a.rank || a.harness.name.localeCompare(b.harness.name, 'en'));
  excluded.sort((a, b) => a.reasons.length - b.reasons.length || a.harness.name.localeCompare(b.harness.name, 'en'));

  return { matched, excluded };
}

export function matchHarnessPreset(state: HarnessFilterState): HarnessPreset | null {
  for (const preset of HARNESS_PRESETS) {
    const s = preset.state;
    if (s.mode !== state.mode || s.sanctionedOnly !== state.sanctionedOnly) continue;
    if (s.providers.length !== state.providers.length || s.requirements.length !== state.requirements.length) continue;
    const sameProviders = s.providers.every((id) => state.providers.includes(id));
    const sameReqs = s.requirements.every((id) => state.requirements.includes(id));
    if (sameProviders && sameReqs) return preset;
  }
  return null;
}

const VALID_PROVIDER_SET = new Set<string>(HARNESS_PROVIDER_IDS);
const VALID_REQ_SET = new Set<string>(HARNESS_REQUIREMENT_IDS);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function controlPlaneCompareKey(harnessId: string, tools: readonly ToolRecord[]): string {
  const ids = tools.filter((tool) => tool.harnesses.includes(harnessId)).map((tool) => tool.id);
  return [...new Set(ids)].sort().join(',');
}

export function encodeHarnessFragment(
  state: HarnessFilterState,
  activeTab?: string,
  compareIds?: readonly string[],
  onlyDifferences = false,
): string {
  const params = new URLSearchParams();
  params.set('mode', state.mode === 'organization' ? 'org' : 'ind');
  params.set('providers', state.providers.join(','));
  params.set('sanctioned', state.sanctionedOnly ? '1' : '0');
  if (state.requirements.length > 0) {
    params.set('req', state.requirements.join(','));
  }
  if (activeTab && activeTab !== 'auth') {
    params.set('tab', activeTab);
  }
  if (compareIds && compareIds.length >= 2) {
    const isDefault = compareIds.length === DEFAULT_COMPARE_IDS.length
      && compareIds.every((id, index) => id === DEFAULT_COMPARE_IDS[index]);
    if (!isDefault) {
      params.set('cmp', compareIds.join(','));
    }
  }
  if (onlyDifferences) params.set('diff', '1');
  return `#${params.toString()}`;
}

export function decodeHarnessFragment(
  fragment: string,
): { state: HarnessFilterState; tab: string | null; compareIds: string[] | null; onlyDifferences: boolean } {
  const raw = fragment.startsWith('#') ? fragment.slice(1) : fragment;
  if (!raw || !raw.includes('=')) {
    return { state: structuredClone(DEFAULT_HARNESS_STATES.organization), tab: null, compareIds: null, onlyDifferences: false };
  }

  const params = new URLSearchParams(raw);
  const modeParam = params.get('mode');
  const mode: HarnessProfileMode = modeParam === 'ind' || modeParam === 'individual' ? 'individual' : 'organization';
  const base = structuredClone(DEFAULT_HARNESS_STATES[mode]);

  if (params.has('providers')) {
    const rawProviders = params.get('providers') ?? '';
    base.providers = Array.from(new Set(
      rawProviders
        .split(',')
        .map((item) => item.trim())
        .filter((item): item is HarnessProviderId => VALID_PROVIDER_SET.has(item)),
    ));
  }

  if (params.has('sanctioned')) {
    base.sanctionedOnly = params.get('sanctioned') === '1';
  }

  if (params.has('req')) {
    const rawReqs = params.get('req') ?? '';
    base.requirements = Array.from(new Set(
      rawReqs
        .split(',')
        .map((item) => item.trim())
        .filter((item): item is HarnessRequirementId => VALID_REQ_SET.has(item)),
    ));
  }

  let compareIds: string[] | null = null;
  if (params.has('cmp')) {
    const parsed = Array.from(new Set(
      (params.get('cmp') ?? '')
        .split(',')
        .map((item) => item.trim())
        .filter((item) => SLUG_RE.test(item)),
    )).slice(0, 4);
    if (parsed.length >= 2) compareIds = parsed;
  }

  return { state: base, tab: params.get('tab'), compareIds, onlyDifferences: params.get('diff') === '1' };
}

export type HarnessHashAction =
  | { kind: 'state' }
  | { kind: 'tab'; tab: string }
  | { kind: 'anchor' };

export function classifyHarnessHash(hash: string): HarnessHashAction {
  if (hash.includes('=')) return { kind: 'state' };
  const panelMatch = /^#panel-(.+)$/.exec(hash);
  if (panelMatch) return { kind: 'tab', tab: panelMatch[1] };
  return { kind: 'anchor' };
}

export function providerCompareKey(route: { status: HarnessAuthStatus; summary: string }): string {
  if (route.status === 'no' || route.status === 'unverified') {
    return route.status;
  }
  return `${route.status}:${route.summary.trim()}`;
}
