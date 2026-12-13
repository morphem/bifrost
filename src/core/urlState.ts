import { AXIS_IDS, DEFAULT_PROFILE, snapPriority } from './scoring.ts';
import { TOOL_REQUIREMENTS } from './types.ts';
import type { AxisId, SubscriptionId, ToolCategory, UserProfile } from './types.ts';

const VALID_CATEGORIES = new Set<ToolCategory | 'all'>([
  'all',
  'control-plane',
  'autonomous-bot',
  'acp-editor',
]);

const VALID_SUBS = new Set<SubscriptionId>([
  'chatgpt-plus',
  'claude-pro',
  'google-ai-pro',
  'github-copilot',
  'cursor',
  'opencode-go',
  'api-keys',
]);

const USE_CASE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const AXIS_KEYS: Record<AxisId, string> = {
  mobileRemote: 'm',
  privacy: 'p',
  tokenSink: 't',
  voice: 'v',
  automation: 'a',
  extensibility: 'e',
};

/**
 * Encode user preferences into a URL fragment so browsers omit them from HTTP requests.
 */
export function encodeProfileFragment(profile: UserProfile, activeTab?: string): string {
  const params = new URLSearchParams();
  if (profile.category !== 'all') {
    params.set('cat', profile.category);
  }
  if (profile.onlyOpenSource) {
    params.set('oss', '1');
  }
  if (profile.requirements?.length) {
    params.set('req', profile.requirements.join(','));
  }
  params.set('subs', profile.subscriptions.join(','));
  for (const axis of AXIS_IDS) {
    params.set(AXIS_KEYS[axis], String(snapPriority(profile.priorities[axis])));
  }
  if (profile.useCase) {
    params.set('u', profile.useCase);
  }
  if (activeTab && activeTab !== 'subscriptions') {
    params.set('tab', activeTab);
  }
  return `#${params.toString()}`;
}

export function decodeProfileFragment(
  fragment: string,
): { profile: UserProfile; tab: string | null } {
  const raw = fragment.startsWith('#') ? fragment.slice(1) : fragment;
  if (!raw) {
    return {
      profile: structuredClone(DEFAULT_PROFILE),
      tab: null,
    };
  }

  const params = new URLSearchParams(raw);
  const profile: UserProfile = structuredClone(DEFAULT_PROFILE);

  const cat = params.get('cat') as ToolCategory | 'all' | null;
  if (cat && VALID_CATEGORIES.has(cat)) {
    profile.category = cat;
  }

  profile.onlyOpenSource = params.get('oss') === '1';

  const requested = params.get('req')?.split(',') ?? [];
  const requirements = TOOL_REQUIREMENTS.filter((id) => requested.includes(id));
  if (requirements.length) profile.requirements = requirements;

  if (params.has('subs')) {
    const rawSubs = params.get('subs') ?? '';
    const parsedSubs = rawSubs
      .split(',')
      .map((item) => item.trim() as SubscriptionId)
      .filter((item) => VALID_SUBS.has(item));
    profile.subscriptions = Array.from(new Set(parsedSubs));
  }

  for (const axis of AXIS_IDS) {
    const rawVal = params.get(AXIS_KEYS[axis]);
    if (rawVal !== null) {
      const n = Number(rawVal);
      if (Number.isFinite(n)) {
        profile.priorities[axis] = snapPriority(n);
      }
    }
  }

  // Keep only a well-formed use-case ID. The caller checks that the ID exists.
  const useCase = params.get('u');
  if (useCase && USE_CASE_ID.test(useCase)) {
    profile.useCase = useCase;
  }

  const tab = params.get('tab');
  return { profile, tab };
}
