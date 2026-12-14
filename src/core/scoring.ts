import type {
  AxisBreakdown,
  AxisId,
  PriorityLevel,
  RankedTool,
  SubscriptionId,
  SubscriptionRoute,
  SupportLevel,
  ToolRecord,
  ToolRequirement,
  UseCase,
  UserProfile,
} from './types.ts';

export const AXIS_IDS: readonly AxisId[] = [
  'mobileRemote',
  'privacy',
  'tokenSink',
  'voice',
  'automation',
  'extensibility',
] as const;

export const PRIORITY_LEVELS: readonly {
  value: PriorityLevel;
  label: string;
  description: string;
}[] = [
  { value: 0, label: 'Off', description: 'Does not affect ranking' },
  { value: 25, label: 'Low', description: 'Nice to have' },
  { value: 50, label: 'Med', description: 'Useful in daily work' },
  { value: 75, label: 'High', description: 'Strong requirement' },
  { value: 100, label: 'Must', description: 'Top priority' },
] as const;

export function snapPriority(value: number): PriorityLevel {
  if (!Number.isFinite(value)) return 50;
  const clamped = Math.max(0, Math.min(100, value));
  const snapped = Math.round(clamped / 25) * 25;
  return snapped as PriorityLevel;
}

export const AXIS_META: Record<
  AxisId,
  { label: string; shortLabel: string; hint: string }
> = {
  mobileRemote: {
    label: 'Mobile & remote access',
    shortLabel: 'Mobile',
    hint: 'Phone app or PWA, Tailscale/LAN direct access, desk-to-phone handoff.',
  },
  privacy: {
    label: 'Privacy & zero telemetry',
    shortLabel: 'Privacy',
    hint: 'Off-by-default telemetry, no silent auth-file reads, local state, auditable source.',
  },
  tokenSink: {
    label: 'Multi-sub token sink',
    shortLabel: 'Token sink',
    hint: 'Routing across multiple subscriptions safely across sessions and subagents.',
  },
  voice: {
    label: 'Voice & custom dictation',
    shortLabel: 'Voice / STT',
    hint: 'Built-in dictation, streaming partials, custom OpenAI-compatible STT (e.g. Huginn).',
  },
  automation: {
    label: 'Browser, computer use & CI',
    shortLabel: 'Automation',
    hint: 'Browser control, desktop computer use, schedules, webhooks, and CI triggers.',
  },
  extensibility: {
    label: 'Harnesses, MCP & session import',
    shortLabel: 'Extensibility',
    hint: 'ACP/MCP support, plugins, Git worktrees, and importing existing harness sessions.',
  },
};

export const SUBSCRIPTION_META: Record<
  SubscriptionId,
  {
    label: string;
    shortLabel: string;
    tierHint: string;
    group: 'major' | 'optional';
  }
> = {
  'chatgpt-plus': {
    label: 'OpenAI / ChatGPT',
    shortLabel: 'OpenAI',
    tierHint: 'Plus · Pro · Team',
    group: 'major',
  },
  'claude-pro': {
    label: 'Anthropic / Claude',
    shortLabel: 'Claude',
    tierHint: 'Pro · Max · Ultra',
    group: 'major',
  },
  'google-ai-pro': {
    label: 'Google AI Pro / Ultra',
    shortLabel: 'Google AI',
    tierHint: 'AI Pro · Ultra',
    group: 'major',
  },
  'github-copilot': {
    label: 'GitHub Copilot',
    shortLabel: 'Copilot',
    tierHint: 'Pro · Business · Enterprise',
    group: 'major',
  },
  cursor: {
    label: 'Cursor',
    shortLabel: 'Cursor',
    tierHint: 'Pro · Ultra · Teams',
    group: 'major',
  },
  'opencode-go': {
    label: 'OpenCode Go',
    shortLabel: 'OpenCode Go',
    tierHint: 'Optional plan',
    group: 'optional',
  },
  'api-keys': {
    label: 'Direct API keys',
    shortLabel: 'API keys',
    tierHint: 'Pay per token',
    group: 'optional',
  },
};

export interface PresetDefinition {
  id: string;
  label: string;
  description: string;
  priorities: Record<AxisId, PriorityLevel>;
}

// Presets are peaked on purpose: focus axes at 75-100, other axes at 0-50, so each
// preset surfaces its specialists. tests/core.test.ts locks the real-data top 3.
export const PRESET_PROFILES: readonly PresetDefinition[] = [
  {
    id: 'phone-multi-sub',
    label: 'Phone & multi-sub',
    description: 'Drive several provider plans from phone and desktop with strict privacy and custom STT.',
    priorities: {
      mobileRemote: 100,
      privacy: 75,
      tokenSink: 100,
      voice: 75,
      automation: 25,
      extensibility: 50,
    },
  },
  {
    id: 'privacy-first',
    label: 'Privacy first',
    description: 'Zero default telemetry, local-only state, no mandatory cloud relay.',
    priorities: {
      mobileRemote: 50,
      privacy: 100,
      tokenSink: 50,
      voice: 25,
      automation: 25,
      extensibility: 50,
    },
  },
  {
    id: 'hands-off-automation',
    label: 'Hands-off automation',
    description: 'Always-on schedules, chat channels, browser and computer use, voice wake.',
    priorities: {
      mobileRemote: 25,
      privacy: 25,
      tokenSink: 25,
      voice: 75,
      automation: 100,
      extensibility: 50,
    },
  },
  {
    id: 'desktop-power',
    label: 'Desktop power coding',
    description: 'Native desktop speed, ACP external agents, parallel Git worktrees, mobile optional.',
    priorities: {
      mobileRemote: 25,
      privacy: 50,
      tokenSink: 75,
      voice: 0,
      automation: 50,
      extensibility: 100,
    },
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  category: 'all',
  subscriptions: ['chatgpt-plus', 'claude-pro', 'google-ai-pro'],
  priorities: { ...PRESET_PROFILES[0].priorities },
  onlyOpenSource: false,
};

export function matchPreset(profile: UserProfile): PresetDefinition | null {
  return (
    PRESET_PROFILES.find((preset) =>
      AXIS_IDS.every((axis) => preset.priorities[axis] === profile.priorities[axis]),
    ) ?? null
  );
}

function supportScore(level: SupportLevel, tone: string): number {
  if (level === 'no' || level === 'unverified') return 0;
  if (tone === 'violet') return 0.15;
  switch (level) {
    case 'yes':
      return 1;
    case 'caution':
      return 0.65;
    case 'partial':
      return 0.55;
  }
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export type ToolExclusion = ToolRequirement | 'category' | 'open-source' | 'workflow';

// A score cannot prove a requirement. Keep partial and unknown evidence distinct in the UI.
export function toolExclusions(tool: ToolRecord, profile: UserProfile, workflow?: UseCase): ToolExclusion[] {
  const failed: ToolExclusion[] = [];
  if (profile.category !== 'all' && tool.category !== profile.category) failed.push('category');
  if (profile.onlyOpenSource && !tool.openSource) failed.push('open-source');
  if (workflow && !workflow.toolIds.includes(tool.id)) failed.push('workflow');

  const { voiceDictation, customStt } = tool.capabilities;
  const meets: Record<ToolRequirement, boolean> = {
    mobile: tool.surfaces.mobile === 'yes',
    voice: voiceDictation === 'yes' || customStt === 'yes',
    'custom-stt': customStt === 'yes',
    'no-telemetry': tool.privacy.telemetryDefault === 'none',
  };
  return failed.concat((profile.requirements ?? []).filter((id) => !meets[id]));
}

/**
 * Returns the route of this tool for each plan that the use case lists.
 * A use case lists plans for the scenario. Each tool can support a different subset of them.
 */
export function useCasePlanRoutes(
  tool: ToolRecord,
  useCase: UseCase,
): Array<{ plan: SubscriptionId; route: SubscriptionRoute }> {
  return useCase.plans.map((plan) => ({ plan, route: tool.subscriptions[plan] }));
}

export function rankTools(
  tools: readonly ToolRecord[],
  profile: UserProfile,
): RankedTool[] {
  const filtered = tools.filter((tool) => !toolExclusions(tool, profile).length);

  const activeWeightSum = AXIS_IDS.reduce(
    (sum, axis) => sum + Math.max(0, profile.priorities[axis]),
    0,
  );

  const ranked = filtered.map((tool): RankedTool => {
    const axisBreakdown: AxisBreakdown[] = AXIS_IDS.map((axis) => {
      const target = clampScore(profile.priorities[axis]);
      const capability = clampScore(tool.axes[axis]);
      const gap = Math.max(0, target - capability);
      return {
        axis,
        target,
        capability,
        gap,
        aligned: gap <= 10,
      };
    });

    let priorityScore = 70;
    if (activeWeightSum > 0) {
      let weightedSum = 0;
      for (const item of axisBreakdown) {
        if (item.target === 0) continue;
        const satisfaction =
          item.capability >= item.target
            ? 100
            : Math.max(0, 100 - ((item.target - item.capability) / item.target) * 100);
        const blended = satisfaction * 0.72 + item.capability * 0.28;
        weightedSum += blended * item.target;
      }
      priorityScore = weightedSum / activeWeightSum;
    }

    const matchedSubscriptions: SubscriptionId[] = [];
    const cautionSubscriptions: SubscriptionId[] = [];
    const missingSubscriptions: SubscriptionId[] = [];
    let tosPenalty = 0;
    let subscriptionScore = 100;

    if (profile.subscriptions.length > 0) {
      let totalSubScore = 0;
      for (const subId of profile.subscriptions) {
        const route = tool.subscriptions[subId];
        totalSubScore += supportScore(route.level, route.tone);
        // Penalize only real policy conflicts. A violet route without a ToS note is a
        // lock-in or gap, and an unverified route is not a terms caveat.
        const hasPolicyNote = Boolean(route.tosNote);
        if (route.tone === 'violet') {
          missingSubscriptions.push(subId);
          if (hasPolicyNote) tosPenalty += 8;
        } else if (route.level === 'yes' && route.tone !== 'amber') {
          matchedSubscriptions.push(subId);
        } else if (route.level === 'caution' || route.tone === 'amber' || route.level === 'partial') {
          cautionSubscriptions.push(subId);
          if (route.tone === 'amber' && hasPolicyNote) {
            tosPenalty += 2;
          }
        } else {
          missingSubscriptions.push(subId);
        }
      }
      subscriptionScore = (totalSubScore / profile.subscriptions.length) * 100;
    }

    const rawScore = priorityScore * 0.68 + subscriptionScore * 0.32 - tosPenalty;
    const score = clampScore(rawScore);

    let topStrength: AxisId = 'extensibility';
    let bestStrengthValue = -1;
    for (const item of axisBreakdown) {
      const strengthRank = item.capability * (0.4 + item.target / 100);
      if (strengthRank > bestStrengthValue) {
        bestStrengthValue = strengthRank;
        topStrength = item.axis;
      }
    }

    const biggestGap =
      axisBreakdown
        .filter((item) => item.gap > 10)
        .sort((a, b) => b.gap * b.target - a.gap * a.target)[0] ?? null;

    return {
      tool,
      score,
      subscriptionScore: clampScore(subscriptionScore),
      priorityScore: clampScore(priorityScore),
      tosPenalty,
      matchedSubscriptions,
      cautionSubscriptions,
      missingSubscriptions,
      axisBreakdown,
      topStrength,
      biggestGap,
    };
  });

  // Tie-break: subscription fit, then lab-piloted evidence, then name.
  return ranked.sort(
    (a, b) =>
      b.score - a.score ||
      b.subscriptionScore - a.subscriptionScore ||
      Number(Boolean(b.tool.labPilot)) - Number(Boolean(a.tool.labPilot)) ||
      a.tool.name.localeCompare(b.tool.name),
  );
}
