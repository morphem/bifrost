import { harnessFacts } from './harnessFacts.ts';
import {
  AUTH_STATUS_LABELS,
  HARNESS_COMPARE_PRESETS,
  controlPlaneCompareKey,
  providerCompareKey,
} from '../core/harnessFilter.ts';
import type {
  HarnessAuthStatus,
  HarnessComparisonRecord,
  HarnessProfileMode,
  HarnessProviderId,
  HarnessTelemetryDefault,
  HarnessWindowsSupport,
  SemanticTone,
  SupportLevel,
  ToolRecord,
} from '../core/types.ts';
import { renderComparison, type CompareGroup, type CompareRow } from './comparison.ts';
import { badge, el, link, support } from './dom.ts';

type CompareRowSpec = CompareRow<HarnessComparisonRecord>;
type CompareGroupSpec = CompareGroup<HarnessComparisonRecord>;

const WINDOWS_LABELS: Record<HarnessWindowsSupport, { label: string; tone: SemanticTone }> = {
  native: { label: 'Native Windows', tone: 'cyan' },
  partial: { label: 'Partial', tone: 'amber' },
  wsl: { label: 'WSL only', tone: 'amber' },
  unverified: { label: 'Unverified', tone: 'dim' },
};

const TELEMETRY_LABELS: Record<HarnessTelemetryDefault, { label: string; tone: SemanticTone }> = {
  none: { label: 'Off by default', tone: 'cyan' },
  'opt-in': { label: 'Opt-in prompt', tone: 'cyan' },
  minimal: { label: 'Minimal / split', tone: 'amber' },
  unverified: { label: 'Unverified', tone: 'dim' },
  on: { label: 'On by default', tone: 'amber' },
};

function authTone(status: HarnessAuthStatus, base: SemanticTone, mode: HarnessProfileMode): SemanticTone {
  if (status === 'impersonation') return mode === 'organization' ? 'violet' : 'amber';
  return base;
}

function supportCell(level: SupportLevel, detail?: string): HTMLElement {
  return el('div', { class: 'sbs-cell' },
    support(level),
    detail ? el('span', { class: 'sbs-note' }, detail) : null);
}

function providerRow(label: string, providerId: HarnessProviderId, mode: HarnessProfileMode): CompareRowSpec {
  return {
    label,
    keyValue: (h) => providerCompareKey(h.providers[providerId]),
    render: (h) => {
      const route = h.providers[providerId];
      const tone = authTone(route.status, route.tone, mode);
      const showDetail = route.status !== 'no' && route.status !== 'unverified';
      return el('div', { class: 'sbs-cell' },
        badge(AUTH_STATUS_LABELS[route.status], tone),
        showDetail ? el('span', { class: 'sbs-note' }, route.summary) : null);
    },
  };
}

function buildGroups(mode: HarnessProfileMode, tools: readonly ToolRecord[]): readonly CompareGroupSpec[] {
  return [
    {
      title: 'Governance, transparency & infrastructure',
      rows: [
        {
          label: 'License & source',
          keyValue: (h) => `${h.openSource}:${h.license}`,
          render: (h) => el('div', { class: 'sbs-cell' },
            badge(h.openSource ? 'Open source' : 'Proprietary', h.openSource ? 'cyan' : 'dim'),
            el('span', { class: 'sbs-note' }, h.license), harnessFacts(h)),
        },
        {
          label: 'Infrastructure & governance',
          keyValue: (h) => h.governance.infrastructureNote,
          render: (h) => el('span', { class: 'sbs-copy' }, h.governance.infrastructureNote),
        },
        {
          label: 'Telemetry default',
          keyValue: (h) => h.privacy.telemetryDefault,
          render: (h) => {
            const meta = TELEMETRY_LABELS[h.privacy.telemetryDefault];
            return el('div', { class: 'sbs-cell' },
              badge(meta.label, meta.tone),
              el('span', { class: 'sbs-note' }, h.privacy.optOut));
          },
        },
        {
          label: 'Enterprise GHE / SSO',
          keyValue: (h) => h.enterprise.gheSso,
          render: (h) => supportCell(h.enterprise.gheSso, h.enterprise.summary),
        },
      ],
    },
    {
      title: 'Authentication & providers',
      rows: [
        providerRow('GitHub Copilot', 'github-copilot', mode),
        providerRow('Claude plan', 'claude-plan', mode),
        providerRow('ChatGPT plan', 'chatgpt-plan', mode),
        providerRow('Google AI Pro / Ultra', 'google-ai-plan', mode),
        providerRow('OpenCode Go / Zen', 'opencode-go', mode),
        providerRow('AWS Bedrock', 'aws-bedrock', mode),
        providerRow('Google Vertex AI', 'google-vertex', mode),
        providerRow('Azure AI Foundry', 'azure-foundry', mode),
        providerRow('Custom Gateway / API', 'custom-gateway', mode),
        providerRow('Local (Ollama / vLLM)', 'local-models', mode),
      ],
    },
    {
      title: 'Surfaces, Desktop & WSL2',
      rows: [
        {
          label: 'Desktop app',
          keyValue: (h) => h.surfaces.desktop,
          render: (h) => supportCell(h.surfaces.desktop),
        },
        {
          label: 'Terminal TUI',
          keyValue: (h) => h.surfaces.terminal,
          render: (h) => supportCell(h.surfaces.terminal),
        },
        {
          label: 'Web UI',
          keyValue: (h) => h.surfaces.web,
          render: (h) => supportCell(h.surfaces.web),
        },
        {
          label: 'IDE extension / bridge',
          keyValue: (h) => h.surfaces.ide,
          render: (h) => supportCell(h.surfaces.ide),
        },
        {
          label: 'Windows & WSL2 workflow',
          keyValue: (h) => `${h.enterprise.windowsSupport}:${h.governance.wslNote}`,
          render: (h) => {
            const win = WINDOWS_LABELS[h.enterprise.windowsSupport];
            return el('div', { class: 'sbs-cell' },
              badge(win.label, win.tone),
              el('span', { class: 'sbs-note' }, h.governance.wslNote));
          },
        },
        {
          label: 'Native ACP Server',
          keyValue: (h) => h.surfaces.acpServer,
          render: (h) => supportCell(h.surfaces.acpServer),
        },
        {
          label: 'ACP Client (drives others)',
          keyValue: (h) => h.surfaces.acpClient,
          render: (h) => supportCell(h.surfaces.acpClient),
        },
        {
          label: 'Control planes',
          keyValue: (h) => controlPlaneCompareKey(h.id, tools),
          render: (h) => {
            const planes = tools.filter((t) => t.harnesses.includes(h.id));
            return planes.length > 0
              ? el('div', { class: 'bridge-links' }, ...planes.slice(0, 6).map((tool) =>
                el('a', { class: 'bridge-chip', href: `../tools/${tool.id}/` }, tool.name)),
                planes.length > 6 ? el('span', { class: 'sbs-note' }, `+${planes.length - 6} more`) : null)
              : el('span', { class: 'sbs-note' }, 'ACP catalog / standalone');
          },
        },
      ],
    },
    {
      title: 'Tools & multimodal capabilities',
      rows: [
        {
          label: 'Vision / image input',
          keyValue: (h) => h.tools.vision,
          render: (h) => supportCell(h.tools.vision),
        },
        {
          label: 'Browser use',
          keyValue: (h) => h.tools.browserUse,
          render: (h) => supportCell(h.tools.browserUse),
        },
        {
          label: 'Computer use',
          keyValue: (h) => h.tools.computerUse,
          render: (h) => supportCell(h.tools.computerUse),
        },
        {
          label: 'Web search',
          keyValue: (h) => h.tools.webSearch,
          render: (h) => supportCell(h.tools.webSearch),
        },
        {
          label: 'Tools & extensibility',
          keyValue: (h) => h.tools.extensibilityNote,
          render: (h) => el('div', { class: 'sbs-cell' },
            el('span', { class: 'sbs-copy' }, h.tools.extensibilityNote),
            el('span', { class: 'sbs-note' }, h.tools.summary)),
        },
      ],
    },
    {
      title: 'Agentic workflow & delegation',
      rows: [
        {
          label: 'Subagents & parallel',
          keyValue: (h) => `${h.agentic.subagents}:${h.agentic.parallel}`,
          render: (h) => el('div', { class: 'sbs-cell' },
            support(h.agentic.subagents),
            el('span', { class: 'sbs-note' }, `Parallel: ${h.agentic.parallel}`)),
        },
        {
          label: 'Git worktree isolation',
          keyValue: (h) => h.agentic.worktreeIsolation,
          render: (h) => supportCell(h.agentic.worktreeIsolation),
        },
        {
          label: 'Plan / read-only mode',
          keyValue: (h) => h.agentic.planMode,
          render: (h) => supportCell(h.agentic.planMode),
        },
        {
          label: 'Schedules / cron',
          keyValue: (h) => h.agentic.schedules,
          render: (h) => supportCell(h.agentic.schedules),
        },
        {
          label: 'OS Sandbox',
          keyValue: (h) => h.agentic.osSandbox,
          render: (h) => supportCell(h.agentic.osSandbox, h.agentic.sandboxNote),
        },
      ],
    },
    {
      title: 'Benchmarks & verdict',
      rows: [
        {
          label: 'AA Index (GPT-6 Luna)',
          keyValue: (h) => String(h.benchmark.aaLunaScore ?? 'none'),
          render: (h) => el('div', { class: 'sbs-cell' },
            h.benchmark.aaLunaScore !== null
              ? el('strong', {}, `${h.benchmark.aaLunaScore.toFixed(1)} ($${(h.benchmark.aaLunaCostUsd ?? 0).toFixed(2)}/task)`)
              : el('span', { class: 'sbs-note' }, 'Not in Luna spread'),
            el('span', { class: 'sbs-note' }, h.benchmark.aaNote)),
        },
        {
          label: 'Best for',
          keyValue: (h) => h.bestFor,
          render: (h) => el('span', { class: 'sbs-copy' }, h.bestFor),
        },
        {
          label: 'Key gap',
          keyValue: (h) => h.keyGap,
          render: (h) => el('span', { class: 'sbs-copy sbs-gap' }, h.keyGap),
        },
      ],
    },
  ];
}

export interface SideBySideProps {
  allHarnesses: readonly HarnessComparisonRecord[];
  selectedIds: readonly string[];
  mode: HarnessProfileMode;
  onlyDifferences: boolean;
  tools: readonly ToolRecord[];
  onChangeSelected: (nextIds: string[]) => void;
  onToggleDifferences: (next: boolean) => void;
  onShare: (fallbackInput: HTMLInputElement) => void;
}

export function renderSideBySideComparator({
  allHarnesses,
  selectedIds,
  mode,
  onlyDifferences,
  tools,
  onChangeSelected,
  onToggleDifferences,
  onShare,
}: SideBySideProps): HTMLElement {
  const presetBar = el('div', { class: 'preset-list sbs-presets', role: 'group', 'aria-label': 'Quick side-by-side comparisons' },
    ...HARNESS_COMPARE_PRESETS.map((preset) => {
      const active = preset.ids.length === selectedIds.length
        && preset.ids.every((id, index) => selectedIds[index] === id);
      const btn = el('button', {
        type: 'button',
        class: 'preset-button',
        'aria-pressed': String(active),
        'data-focus-key': `preset-${preset.id}`,
        title: preset.description,
      }, preset.label);
      btn.addEventListener('click', () => onChangeSelected([...preset.ids]));
      return btn;
    }));

  return renderComparison({
    items: allHarnesses, selectedIds, onlyDifferences, onChangeSelected, onToggleDifferences, onShare,
    groups: buildGroups(mode, tools), itemLabel: 'harness', presetBar,
    meta(harness) {
      const primaryUrl = harness.repo ? `https://github.com/${harness.repo}` : harness.homepage;
      return el('div', { class: 'sbs-col-meta' },
        link(harness.openSource ? `${harness.license} ↗` : 'Official docs ↗', primaryUrl),
        harness.id === 'opencode' ? badge('Official GitHub partner', 'cyan')
          : harness.id === 'copilot-cli' ? badge('First-party GitHub', 'cyan')
            : null);
    },
  });
}
