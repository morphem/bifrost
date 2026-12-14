import { harnessFacts } from './harnessFacts.ts';
import {
  AUTH_STATUS_LABELS,
  HARNESS_PROVIDERS,
  HARNESS_PROVIDER_IDS,
} from '../core/harnessFilter.ts';
import type {
  HarnessAuthStatus,
  HarnessComparisonRecord,
  HarnessProfileMode,
  HarnessTelemetryDefault,
  HarnessWindowsSupport,
  SemanticTone,
  SupportLevel,
  ToolRecord,
} from '../core/types.ts';
import { badge, descriptionList, el, link, sourceList, SUPPORT_LABELS } from './dom.ts';

export const HARNESS_TABS = [
  ['auth', 'Auth & Providers'],
  ['agentic', 'Agentic, Tools & Vision'],
  ['surfaces', 'Surfaces, Windows & ACP'],
  ['benchmarks', 'Benchmarks, Privacy & Vitality'],
] as const;

export type HarnessTab = typeof HARNESS_TABS[number][0];
type Cell = HTMLElement | string;

const COLLATOR = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
const HOVER_INTENT_MS = 100;

const SUPPORT_MATRIX: Record<SupportLevel, { symbol: string; short: string; tone: SemanticTone; rank: number }> = {
  yes: { symbol: '✓', short: 'Supported', tone: 'cyan', rank: 5 },
  partial: { symbol: '~', short: 'Conditional', tone: 'amber', rank: 4 },
  caution: { symbol: '!', short: 'Caution', tone: 'amber', rank: 3 },
  unverified: { symbol: '?', short: 'Unverified', tone: 'dim', rank: 2 },
  no: { symbol: '✗', short: 'Unavailable', tone: 'violet', rank: 1 },
};

const AUTH_GLYPH: Record<HarnessAuthStatus, string> = {
  native: '✓',
  official: '✓',
  'cloud-api': '✓',
  unofficial: '~',
  impersonation: '!',
  no: '✗',
  unverified: '?',
};

const WINDOWS_META: Record<HarnessWindowsSupport, { label: string; tone: SemanticTone; rank: number }> = {
  native: { label: 'Native', tone: 'cyan', rank: 4 },
  partial: { label: 'Partial', tone: 'amber', rank: 3 },
  wsl: { label: 'WSL only', tone: 'amber', rank: 2 },
  unverified: { label: 'Unverified', tone: 'dim', rank: 1 },
};

const TELEMETRY_META: Record<HarnessTelemetryDefault, { label: string; tone: SemanticTone; rank: number }> = {
  none: { label: 'Off by default', tone: 'cyan', rank: 5 },
  'opt-in': { label: 'Opt-in prompt', tone: 'cyan', rank: 4 },
  minimal: { label: 'Minimal', tone: 'dim', rank: 3 },
  unverified: { label: 'Unverified', tone: 'dim', rank: 2 },
  on: { label: 'On by default', tone: 'amber', rank: 1 },
};

function glyph(symbol: string): HTMLSpanElement {
  return el('span', { class: 'matrix-glyph', 'aria-hidden': 'true' }, symbol);
}

function tableFrame(id: string, caption: string, className: string) {
  const captionId = `${id}-caption`;
  const head = el('tr', { role: 'row' });
  const body = el('tbody', { role: 'rowgroup' });
  const table = el('table', { role: 'table' },
    el('caption', { id: captionId }, caption), el('thead', { role: 'rowgroup' }, head), body);
  const region = el('div', {
    class: `table-region ${className}`, role: 'region', tabindex: 0, 'aria-labelledby': captionId,
  }, table);
  return { region, head, body };
}

function columnHeading(label: string | HTMLElement) {
  return el('th', { scope: 'col', role: 'columnheader' }, label);
}

function harnessRowHeading(harness: HarnessComparisonRecord, matched: boolean): HTMLElement {
  const url = harness.repo ? `https://github.com/${harness.repo}` : harness.homepage;
  return el('div', { class: 'harness-name' },
    link(harness.name, url),
    el('small', {}, matched ? harness.license : `${harness.license} · Filtered out`));
}

function cellRow(heading: Cell, labels: readonly string[], cells: readonly Cell[], excluded: boolean) {
  return el('tr', { role: 'row', 'data-excluded': excluded ? 'true' : false },
    el('th', { scope: 'row', role: 'rowheader' }, heading),
    ...cells.map((cell, index) => el('td', { 'data-label': labels[index], role: 'cell' }, cell)));
}

type HarnessInspectorCell = {
  harness: HarnessComparisonRecord;
  column: string;
  status: string;
  tone: SemanticTone;
  summaries: readonly string[];
  content: readonly Cell[];
  kind?: 'glyph' | 'text';
  level?: string;
  sourceUrl?: string;
};

function harnessInspector(id: string) {
  const detail = el('div', { id, class: 'matrix-detail', 'data-tone': 'dim' },
    el('p', { class: 'muted' }, 'Select a cell to view verified details and primary sources.'));
  const status = el('p', { class: 'visually-hidden', role: 'status' });
  let active: HTMLButtonElement | undefined;
  let pinned: HTMLButtonElement | undefined;
  let hoverTimer: number | undefined;
  let firstInspect: (() => void) | undefined;

  function setPinned(button: HTMLButtonElement | undefined) {
    pinned?.removeAttribute('data-pinned');
    pinned = button;
    if (button) {
      button.setAttribute('data-pinned', '');
      detail.setAttribute('data-pinned', '');
    } else {
      detail.removeAttribute('data-pinned');
    }
  }

  function cell({ harness, column, status: cellStatus, tone, summaries, content, kind = 'text', level, sourceUrl }: HarnessInspectorCell):
    HTMLButtonElement {
    const button = el('button', {
      class: 'matrix-cell-btn', type: 'button', 'data-tone': tone, 'data-kind': kind, 'data-level': level ?? false,
      'aria-label': `${harness.name}, ${column}, ${cellStatus}`, 'aria-controls': id,
    }, ...content);

    function inspect() {
      window.clearTimeout(hoverTimer);
      if (active === button) return;
      active?.removeAttribute('data-active');
      active = button;
      button.setAttribute('data-active', '');
      detail.setAttribute('data-tone', tone);
      const primaryUrl = sourceUrl ?? harness.sources[0]?.url ?? harness.homepage;
      detail.replaceChildren(
        el('div', { class: 'matrix-detail-heading' },
          el('strong', {}, harness.name), el('span', { class: 'muted' }, column), badge(cellStatus, tone),
          el('span', { class: 'matrix-pin', 'aria-hidden': 'true' }, 'Pinned')),
        el('div', { class: 'matrix-detail-copy route-cell' },
          ...summaries.map((summary, index) => el('p', { class: index === 0 ? 'matrix-summary' : 'route-note' }, summary))),
        el('div', { class: 'matrix-detail-links' },
          el('span', { class: 'muted' }, `Verified ${harness.verifiedAt}`),
          link('Primary source ↗', primaryUrl)),
      );
    }

    if (!firstInspect) firstInspect = inspect;

    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch' || pinned) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(inspect, HOVER_INTENT_MS);
    });
    button.addEventListener('pointerleave', () => window.clearTimeout(hoverTimer));
    button.addEventListener('focus', () => {
      if (pinned && pinned !== button) setPinned(undefined);
      inspect();
    });
    button.addEventListener('click', () => {
      inspect();
      const pin = pinned !== button;
      setPinned(pin ? button : undefined);
      status.textContent = pin
        ? `Pinned ${harness.name}, ${column}, ${cellStatus}.`
        : 'Unpinned. Hover a cell to preview it.';
    });
    return button;
  }

  return {
    detail,
    status,
    cell,
    selectFirst() {
      firstInspect?.();
    },
  };
}

export interface HarnessMatrixContext {
  harnesses: readonly HarnessComparisonRecord[];
  matchedIds: ReadonlySet<string>;
  mode: HarnessProfileMode;
  tools: readonly ToolRecord[];
}

function effectiveRouteTone(status: HarnessAuthStatus, baseTone: SemanticTone, mode: HarnessProfileMode): SemanticTone {
  if (status === 'impersonation') return mode === 'organization' ? 'violet' : 'amber';
  return baseTone;
}

function authPanel({ harnesses, matchedIds, mode }: HarnessMatrixContext): HTMLElement[] {
  const labels = HARNESS_PROVIDERS.map(({ shortLabel }) => shortLabel);
  const inspector = harnessInspector('harness-auth-detail');
  const { region, head, body } = tableFrame('harness-auth-matrix', 'Provider authentication by harness', 'harness-auth-matrix');
  head.append(...['Harness', ...labels].map(columnHeading));

  for (const harness of harnesses) {
    const matched = matchedIds.has(harness.id);
    body.append(cellRow(harnessRowHeading(harness, matched), labels, HARNESS_PROVIDER_IDS.map((providerId, index) => {
      const route = harness.providers[providerId];
      const tone = effectiveRouteTone(route.status, route.tone, mode);
      const statusLabel = AUTH_STATUS_LABELS[route.status];
      const summaries = route.enterpriseNote ? [route.summary, route.enterpriseNote] : [route.summary];
      return inspector.cell({
        harness,
        column: labels[index],
        status: statusLabel,
        tone,
        summaries,
        content: [glyph(AUTH_GLYPH[route.status]), el('span', { class: 'matrix-label' }, statusLabel)],
        level: route.status === 'no' ? 'no' : route.status === 'unverified' ? 'unverified' : undefined,
        sourceUrl: route.sourceUrl,
      });
    }), !matched));
  }
  inspector.selectFirst();

  const complianceNotes = el('details', { class: 'policy-disclosure' },
    el('summary', {}, 'Why OAuth client identity matters for GitHub Copilot Enterprise'),
    el('p', { class: 'policy-intro' },
      'GitHub official routes are Copilot CLI, Copilot SDK, IDE extensions, VS Code Language Model API, and OpenCode (official partner announced 2026-01-16). ',
      'Third-party harnesses that borrow another app OAuth client ID fail corporate software audits even when login succeeds.'),
    el('div', { class: 'evidence-grid policy-grid' },
      el('article', { class: 'evidence-card policy-card', 'data-tone': 'cyan' },
        el('header', { class: 'evidence-card-heading' }, el('h4', {}, 'Official GitHub routes'), badge('Sanctioned', 'cyan')),
        descriptionList([
          ['Harnesses', 'GitHub Copilot CLI (`copilot`, `copilot --acp`), Cline via VS Code LM API, Hermes `copilot-acp` driving Copilot CLI.'],
          ['Enterprise controls', 'Org/Enterprise CLI policy toggle, model allowlists, content exclusion, GHE.com data residency, and Entra ID preview for EMU.'],
          ['Compliance gap', 'Local BYOK keys in Copilot CLI bypass Enterprise model policies.'],
        ])),
      el('article', { class: 'evidence-card policy-card', 'data-tone': 'amber' },
        el('header', { class: 'evidence-card-heading' }, el('h4', {}, 'Official GitHub partner'), badge('Needs security sign-off', 'amber')),
        descriptionList([
          ['Harness', 'OpenCode (`Ov23li8tweQw6odWQebz` OAuth app, GHE.com supported).'],
          ['Boundary', 'GitHub announced formal Copilot support on 2026-01-16, including Business and Enterprise seats.'],
          ['Why IT may still block it', 'GitHub Enterprise policy tables have no column for third-party clients, and employers review any binary touching source code.'],
        ])),
      el('article', { class: 'evidence-card policy-card', 'data-tone': 'violet' },
        el('header', { class: 'evidence-card-heading' }, el('h4', {}, 'OAuth impersonation & proxies'), badge('Blocked in Organization', 'violet')),
        descriptionList([
          ['Harnesses', 'Pi (VS Code Copilot Chat ID), Oh My Pi (borrows OpenCode ID on github.com and Copilot CLI ID on GHE.com), proxies such as cc-copilot-bridge.'],
          ['Audit failure', 'Authorized OAuth Apps in GitHub settings shows “Visual Studio Code” or “OpenCode” instead of the real harness running on disk.'],
          ['Personal use', 'Works technically, but remains subject to GitHub Acceptable Use rules on bulk automated traffic.'],
        ]))));

  return [
    el('div', { class: 'matrix' }, inspector.detail, inspector.status, region),
    complianceNotes,
  ];
}

type SortableColumn = {
  label: string;
  name: string;
  describe: (h: HarnessComparisonRecord) => readonly string[];
  read: (h: HarnessComparisonRecord) => { text: string; status: string; tone: SemanticTone; rank: number; level?: string };
};

function supportCol(
  label: string,
  name: string,
  read: (h: HarnessComparisonRecord) => SupportLevel,
  describe: (h: HarnessComparisonRecord) => readonly string[],
): SortableColumn {
  return {
    label,
    name,
    describe,
    read(harness) {
      const level = read(harness);
      const { symbol, tone, rank } = SUPPORT_MATRIX[level];
      return { text: level === 'caution' ? '!' : symbol, status: SUPPORT_LABELS[level], tone, rank, level };
    },
  };
}

const AGENTIC_COLUMNS: readonly SortableColumn[] = [
  supportCol('Vision', 'Vision / image input', (h) => h.tools.vision, (h) => [h.tools.summary]),
  supportCol('Browser', 'Browser use', (h) => h.tools.browserUse, (h) => [h.tools.summary]),
  supportCol('Computer', 'Computer use', (h) => h.tools.computerUse, (h) => [h.tools.summary]),
  supportCol('Subagents', 'Native subagents', (h) => h.agentic.subagents, (h) => [h.agentic.summary]),
  supportCol('Parallel', 'Parallel subagents', (h) => h.agentic.parallel, (h) => [h.agentic.summary]),
  supportCol('Worktrees', 'Worktree isolation', (h) => h.agentic.worktreeIsolation, (h) => [h.agentic.summary]),
  supportCol('Plan mode', 'Plan / read-only mode', (h) => h.agentic.planMode, (h) => [h.agentic.summary]),
  supportCol('Schedules', 'Background & cron schedules', (h) => h.agentic.schedules, (h) => [h.agentic.summary]),
  supportCol('OS Sandbox', 'OS sandbox & isolation', (h) => h.agentic.osSandbox, (h) => [h.agentic.sandboxNote]),
  supportCol('MCP', 'MCP client support', (h) => h.agentic.mcpClient, (h) => [h.tools.extensibilityNote]),
];

function renderSortableMatrix(
  id: string,
  caption: string,
  className: string,
  columns: readonly SortableColumn[],
  { harnesses, matchedIds }: HarnessMatrixContext,
): HTMLElement[] {
  const inspector = harnessInspector(`${id}-detail`);
  const { region, head, body } = tableFrame(id, caption, className);
  const fields = [{ label: 'Harness', name: 'Harness' }, ...columns];
  const labels = columns.map(({ name }) => name);

  const entries = harnesses.map((harness) => {
    const matched = matchedIds.has(harness.id);
    return {
      harness,
      row: cellRow(harnessRowHeading(harness, matched), labels, columns.map((column) => {
        const { text, status, tone, level } = column.read(harness);
        return inspector.cell({
          harness,
          column: column.name,
          status,
          tone,
          summaries: column.describe(harness),
          level,
          content: level ? [glyph(text)] : [el('span', { class: 'matrix-label' }, text)],
          kind: level ? 'glyph' : 'text',
        });
      }), !matched),
    };
  });

  const sortSelect = el('select', { id: `${id}-sort-field` }, ...fields.map(({ name }, index) =>
    el('option', { value: index }, name)));
  const directionSelect = el('select', { id: `${id}-sort-direction` },
    el('option', { value: 'ascending' }, 'Ascending'),
    el('option', { value: 'descending' }, 'Descending'));
  const sortStatus = el('p', { class: 'visually-hidden', role: 'status' });
  let active = 0;
  let direction: 'ascending' | 'descending' = 'ascending';

  const headings = fields.map(({ label, name }, index) => {
    const button = el('button', { type: 'button', class: 'sort-button', 'aria-label': name === label ? false : name }, label);
    button.addEventListener('click', () => {
      const descending = active === index ? direction === 'ascending' : index > 0;
      sortBy(index, descending ? 'descending' : 'ascending');
    });
    return columnHeading(button);
  });
  head.append(...headings);

  function sortBy(index: number, order: typeof direction, announce = true) {
    active = index;
    direction = order;
    headings.forEach((heading, i) => {
      if (i === index) heading.setAttribute('aria-sort', order);
      else heading.removeAttribute('aria-sort');
    });
    sortSelect.selectedIndex = index;
    directionSelect.value = order;
    const sign = order === 'ascending' ? 1 : -1;
    const column = columns[index - 1];
    const ordered = [...entries].sort((a, b) => {
      const byName = COLLATOR.compare(a.harness.name, b.harness.name);
      return column
        ? (column.read(a.harness).rank - column.read(b.harness).rank) * sign || byName
        : byName * sign;
    });
    body.append(...ordered.map(({ row }) => row));
    if (announce) sortStatus.textContent = `Sorted by ${fields[index].name}, ${order}.`;
  }

  function sortFromControls() {
    sortBy(sortSelect.selectedIndex, directionSelect.value === 'descending' ? 'descending' : 'ascending');
  }

  sortSelect.addEventListener('change', sortFromControls);
  directionSelect.addEventListener('change', sortFromControls);
  sortBy(active, direction, false);
  inspector.selectFirst();

  return [
    el('div', { class: 'mobile-sort' },
      el('div', {}, el('label', { for: sortSelect.id }, 'Sort by'), sortSelect),
      el('div', {}, el('label', { for: directionSelect.id }, 'Order'), directionSelect)),
    sortStatus,
    el('div', { class: 'matrix' }, inspector.detail, inspector.status, region),
  ];
}

function agenticPanel(context: HarnessMatrixContext): HTMLElement[] {
  return renderSortableMatrix(
    'harness-agentic-matrix',
    'Agentic capabilities, delegation, and sandboxing by harness',
    'capability-matrix',
    AGENTIC_COLUMNS,
    context,
  );
}

function surfacesPanel(context: HarnessMatrixContext): HTMLElement[] {
  const { harnesses, matchedIds, tools } = context;
  const columns: readonly SortableColumn[] = [
    supportCol('Terminal', 'Terminal UI', (h) => h.surfaces.terminal, (h) => [h.surfaces.summary]),
    supportCol('Desktop', 'Desktop app', (h) => h.surfaces.desktop, (h) => [h.surfaces.summary]),
    supportCol('Web', 'Web UI', (h) => h.surfaces.web, (h) => [h.surfaces.summary]),
    supportCol('IDE', 'IDE extension / bridge', (h) => h.surfaces.ide, (h) => [h.surfaces.summary]),
    {
      label: 'Windows',
      name: 'Windows support',
      describe: (h) => [h.enterprise.windowsNote],
      read(h) {
        const meta = WINDOWS_META[h.enterprise.windowsSupport];
        return { text: meta.label, status: meta.label, tone: meta.tone, rank: meta.rank };
      },
    },
    supportCol('Headless', 'Headless CLI mode', (h) => h.surfaces.headless, (h) => [h.surfaces.summary]),
    supportCol('SDK', 'Programmatic SDK', (h) => h.surfaces.sdk, (h) => [h.surfaces.summary]),
    supportCol('ACP Server', 'Native ACP server', (h) => h.surfaces.acpServer, (h) => [h.surfaces.summary]),
    supportCol('ACP Client', 'ACP client (drives other harnesses)', (h) => h.surfaces.acpClient, (h) => [h.surfaces.summary]),
  ];

  const matrixNodes = renderSortableMatrix(
    'harness-surfaces-matrix',
    'Surfaces, Windows support, and ACP interoperability by harness',
    'capability-matrix',
    columns,
    context,
  );

  // Cross-layer links: show which Bifrost Control Planes drive each harness.
  const bridgeRows = harnesses.map((harness) => {
    const planes = tools.filter((tool) => tool.category === 'control-plane' && tool.harnesses.includes(harness.id));
    const matched = matchedIds.has(harness.id);
    return el('div', { class: 'bridge-item', 'data-excluded': matched ? false : 'true' },
      el('strong', {}, harness.name),
      planes.length > 0
        ? el('div', { class: 'bridge-links' }, ...planes.map((tool) =>
          el('a', { class: 'bridge-chip', href: `../tools/${tool.id}/` }, tool.name)))
        : el('span', { class: 'muted' }, 'No curated control plane integration verified yet (check ACP catalog).'));
  });

  const bridgeDisclosure = el('details', { class: 'policy-disclosure' },
    el('summary', {}, 'Control planes that drive each harness (cross-layer map)'),
    el('p', { class: 'policy-intro' },
      'Harnesses run the agent loop locally. Control planes wrap one or more harnesses for mobile access, multi-workspace orchestration, or voice input. Select any control plane to open its Bifrost guide.'),
    el('div', { class: 'bridge-list' }, ...bridgeRows));

  return [...matrixNodes, bridgeDisclosure];
}

function benchmarksPanel({ harnesses, matchedIds }: HarnessMatrixContext): HTMLElement[] {
  const labels = ['AA Index (GPT-6 Luna · Max)', 'Telemetry default', 'Enterprise GHE / SSO', 'License & vitality', 'Sources'];
  const { region, head, body } = tableFrame('harness-benchmark-matrix', 'Benchmarks, privacy defaults, and vitality by harness', 'privacy-matrix');
  head.append(...['Harness', ...labels].map(columnHeading));

  for (const harness of harnesses) {
    const matched = matchedIds.has(harness.id);
    const tel = TELEMETRY_META[harness.privacy.telemetryDefault];
    const ghe = SUPPORT_MATRIX[harness.enterprise.gheSso];
    const scoreCell = harness.benchmark.aaLunaScore !== null
      ? el('div', { class: 'route-cell' },
        el('strong', {}, `${harness.benchmark.aaLunaScore.toFixed(1)}`),
        harness.benchmark.aaLunaCostUsd !== null
          ? el('span', { class: 'muted' }, `$${harness.benchmark.aaLunaCostUsd.toFixed(2)} / task`)
          : null,
        el('span', { class: 'muted' }, harness.benchmark.aaNote))
      : el('div', { class: 'route-cell' },
        el('span', { class: 'muted' }, 'Not in Luna spread'),
        el('span', { class: 'muted' }, harness.benchmark.aaNote));

    body.append(cellRow(harnessRowHeading(harness, matched), labels, [
      scoreCell,
      el('div', { class: 'route-cell' },
        badge(tel.label, tel.tone),
        el('span', { class: 'muted' }, harness.privacy.optOut)),
      badge(ghe.short, ghe.tone),
      el('div', { class: 'route-cell' },
        el('span', {}, harness.license),
        harnessFacts(harness)),
      el('details', { class: 'cell-disclosure' },
        el('summary', {}, `${harness.sources.length} sources`),
        el('p', {}, harness.privacy.summary),
        el('p', {}, harness.enterprise.summary),
        sourceList(harness.sources)),
    ], !matched));
  }

  const benchNotice = el('aside', { class: 'harness-bench-callout' },
    el('div', {},
      el('p', { class: 'eyebrow' }, 'Artificial Analysis Coding Agent Index v2.1 · Verified 2026-12-05'),
      el('p', {},
        'Two separate signals matter: (1) the ', el('strong', {}, 'same-model harness spread'),
        ' on GPT-6 Luna · Max (13 harnesses tested on one model: Codex 25.9 down to Qwen Code 17.2; OpenCode 22.9, Claude Code 22.2, Copilot CLI 21.1), and (2) ',
        el('strong', {}, 'GitHub Copilot Fusion (Max) = 60'),
        ' (per GitHub’s 2026-10-28 GA post) — GitHub’s multi-model router inside Copilot CLI and VS Code that dynamically combines Anthropic and OpenAI models via Single, Cascade, and Critique patterns.')),
    el('div', { class: 'hero-actions-row' },
      el('a', { class: 'button', href: 'https://kvasir.blinkneuron.eu/#agents', target: '_blank', rel: 'noopener noreferrer' },
        'Coding agent benchmarks in Kvasir ↗'),
      el('a', { class: 'button', href: 'https://kvasir.blinkneuron.eu/#models', target: '_blank', rel: 'noopener noreferrer' },
        'Model scores and prices in Kvasir ↗'),
      el('a', { class: 'button', href: 'https://artificialanalysis.ai/agents/coding-agents', target: '_blank', rel: 'noopener noreferrer' },
        'AA Coding Agents ↗'),
      el('a', { class: 'button', href: 'https://docs.github.com/en/copilot/concepts/models/copilot-fusion', target: '_blank', rel: 'noopener noreferrer' },
        'Copilot Fusion docs ↗')));

  return [benchNotice, region];
}

export function renderHarnessPanel(tab: HarnessTab, context: HarnessMatrixContext): HTMLElement {
  const builders: Record<HarnessTab, (ctx: HarnessMatrixContext) => HTMLElement[]> = {
    auth: authPanel,
    agentic: agenticPanel,
    surfaces: surfacesPanel,
    benchmarks: benchmarksPanel,
  };
  const title = HARNESS_TABS.find(([id]) => id === tab)?.[1] ?? '';
  return el('div', { class: 'comparison-panel-inner' },
    el('h3', {}, title), ...builders[tab](context));
}
