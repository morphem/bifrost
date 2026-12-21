import { harnessFacts } from './harnessFacts.ts';
import { MODEL_CATALOG_LABELS, modelCatalogRank } from '../core/planeComparison.ts';
import { SUBSCRIPTION_META, type ToolExclusion } from '../core/scoring.ts';
import type { GitHubSnapshot, HarnessRecord, ProviderPolicy, SemanticTone, SubscriptionId, SupportLevel, ToolRecord } from '../core/types.ts';
import { DATA_VERIFIED_AT, HARNESSES, PROVIDER_POLICIES, TOOLS, getGitHubSnapshot, verifiedRange } from '../data/index.ts';
import { badge, CATEGORY_LABELS, descriptionList, el, link, sourceList, support, SUPPORT_LABELS } from './dom.ts';

export const COMPARISON_TABS = [
  ['subscriptions', 'Subscriptions & ToS'],
  ['capabilities', 'Capabilities & Surfaces'],
  ['privacy', 'Privacy & Telemetry'],
  ['harnesses', 'Harness Ecosystem & ACP'],
  ['vitality', 'Vitality, Demos & Method'],
] as const;

export type ComparisonTab = typeof COMPARISON_TABS[number][0];
type Cell = HTMLElement | string;

const PLAN_IDS = Object.keys(SUBSCRIPTION_META) as SubscriptionId[];
const NUMBER = new Intl.NumberFormat('en');
const COLLATOR = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

const TELEMETRY_LABELS: Record<ToolRecord['privacy']['telemetryDefault'], string> = {
  none: 'None',
  minimal: 'Minimal',
  on: 'On by default',
  'cloud-required': 'Cloud required',
  unverified: 'Unverified',
};

export function exclusionMessages(tool: ToolRecord, reasons: ToolExclusion[]) {
  const { customStt, voiceDictation } = tool.capabilities;
  const messages: Record<ToolExclusion, string> = {
    category: `Different agent style · ${CATEGORY_LABELS[tool.category]}`,
    'open-source': 'Requires open source',
    workflow: 'Outside the selected workflow',
    mobile: `Mobile · ${SUPPORT_LABELS[tool.surfaces.mobile]}`,
    voice: `Dictation · ${SUPPORT_LABELS[voiceDictation]} / Custom speech-to-text · ${SUPPORT_LABELS[customStt]}`,
    'custom-stt': `Custom speech-to-text · ${SUPPORT_LABELS[customStt]}`,
    'no-telemetry': `Telemetry · ${TELEMETRY_LABELS[tool.privacy.telemetryDefault]}`,
  };
  // The voice reason already reports both input routes.
  const distinct = reasons.filter((reason) => reason !== 'custom-stt' || !reasons.includes('voice'));
  return distinct.map((reason) => messages[reason]);
}

export function exclusionList(tool: ToolRecord, reasons: ToolExclusion[]): HTMLElement {
  return el('ul', {}, ...exclusionMessages(tool, reasons).map((text) => el('li', {}, text)));
}

const PRIVACY_LABELS: Record<SemanticTone, string> = {
  cyan: 'Favorable',
  amber: 'Caveat',
  violet: 'High risk',
  sky: 'Context dependent',
  dim: 'Unverified',
};

const HOSTING_LABELS: Record<ToolRecord['surfaces']['hosting'], string> = {
  'self-hosted': 'Self-hosted',
  hybrid: 'Hybrid',
  cloud: 'Cloud',
};

export function modelCatalogBadge(tool: ToolRecord): HTMLElement {
  return badge(MODEL_CATALOG_LABELS[tool.modelCatalog.mode], tool.modelCatalog.tone);
}

const SUPPORT_MATRIX: Record<SupportLevel, { symbol: string; short: string; tone: SemanticTone; rank: number }> = {
  yes: { symbol: '✓', short: 'Supported', tone: 'cyan', rank: 5 },
  partial: { symbol: '~', short: 'Conditional', tone: 'amber', rank: 4 },
  caution: { symbol: '!', short: 'Caution', tone: 'amber', rank: 3 },
  unverified: { symbol: '?', short: 'Unverified', tone: 'dim', rank: 2 },
  no: { symbol: '✗', short: 'Unavailable', tone: 'violet', rank: 1 },
};

export function toolLink(tool: ToolRecord, label = tool.name): HTMLAnchorElement {
  return el('a', { class: 'tool-row-link', href: `./tools/${tool.id}/` }, label);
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

function cellRow(heading: Cell, labels: readonly string[], cells: readonly Cell[]) {
  return el('tr', { role: 'row' },
    el('th', { scope: 'row', role: 'rowheader' }, heading),
    ...cells.map((cell, index) => el('td', { 'data-label': labels[index], role: 'cell' }, cell)));
}

function disclosure(className: string, label: string, ...content: HTMLElement[]): HTMLDetailsElement {
  return el('details', { class: className }, el('summary', {}, label), ...content);
}

const HOVER_INTENT_MS = 100;

type InspectorCell = {
  tool: ToolRecord;
  column: string;
  status: string;
  tone: SemanticTone;
  summaries: readonly string[];
  content: readonly Cell[];
  kind?: 'glyph' | 'text';
  level?: string;
  verifiedAt?: string;
};

/*
 * The detail panel is not a live region. Hover only previews a cell after a short intent delay.
 * A click (or Enter/Space) pins the cell, so the pointer can move to the guide link without
 * changing the panel. The status region announces only pin changes; focus already announces
 * the cell through its accessible name.
 */
function matrixInspector(id: string) {
  const detail = el('div', { id, class: 'matrix-detail', 'data-tone': 'dim' },
    el('p', { class: 'muted' }, 'Select a cell to view its verified details.'));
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

  function cell({ tool, column, status: cellStatus, tone, summaries, content, kind = 'text', level, verifiedAt }: InspectorCell):
    HTMLButtonElement {
    const button = el('button', {
      class: 'matrix-cell-btn', type: 'button', 'data-tone': tone, 'data-kind': kind, 'data-level': level ?? false,
      'aria-label': `${tool.name}, ${column}, ${cellStatus}`, 'aria-controls': id,
    }, ...content);

    function inspect() {
      window.clearTimeout(hoverTimer);
      if (active === button) return;
      active?.removeAttribute('data-active');
      active = button;
      button.setAttribute('data-active', '');
      detail.setAttribute('data-tone', tone);
      detail.replaceChildren(
        el('div', { class: 'matrix-detail-heading' },
          el('strong', {}, tool.name), el('span', { class: 'muted' }, column), badge(cellStatus, tone),
          el('span', { class: 'matrix-pin', 'aria-hidden': 'true' }, 'Pinned')),
        el('div', { class: 'matrix-detail-copy route-cell' },
          ...summaries.map((summary, index) => el('p', { class: index === 0 ? 'matrix-summary' : 'route-note' }, summary))),
        el('div', { class: 'matrix-detail-links' },
          el('span', { class: 'muted' }, `Verified ${verifiedAt ?? tool.verifiedAt}`),
          toolLink(tool, `Open ${tool.name} guide →`)),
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
        ? `Pinned ${tool.name}, ${column}, ${cellStatus}.`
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

function glyph(symbol: string): HTMLSpanElement {
  return el('span', { class: 'matrix-glyph', 'aria-hidden': 'true' }, symbol);
}

const LABS: Partial<Record<SubscriptionId, string>> = {
  'chatgpt-plus': 'openai', 'claude-pro': 'anthropic', 'google-ai-pro': 'google',
};

function policyCard(policy: ProviderPolicy): HTMLElement {
  const lab = LABS[policy.id];
  return el('article', { class: 'evidence-card policy-card', 'data-tone': policy.tone },
    el('header', { class: 'evidence-card-heading' },
      el('h4', {}, policy.name), badge(policy.priceLabel)),
    descriptionList([
      ['Native harness', policy.nativeHarness],
      ['Third-party use', policy.thirdPartyPosture],
      ['Terms boundary', el('span', { class: 'policy-boundary', 'data-tone': policy.tone }, policy.hardLine)],
      ['Verified', el('time', { datetime: policy.verifiedAt }, policy.verifiedAt)],
    ]),
    sourceList(policy.sources),
    lab ? el('div', { class: 'section-actions lab-links' },
      link('Model cards in Edda ↗', `https://edda.blinkneuron.eu/#view=catalog&lab=${lab}`),
      link('Changes by lab in Edda ↗', `https://edda.blinkneuron.eu/#view=changes&lab=${lab}`)) : null);
}

function subscriptions(tools: readonly ToolRecord[]): HTMLElement[] {
  const labels = PLAN_IDS.map((id) => SUBSCRIPTION_META[id].shortLabel);
  const inspector = matrixInspector('subscription-detail');
  const { region, head, body } = tableFrame('routes', 'Subscription route by tool', 'subscription-matrix');
  head.append(...['Tool', ...labels].map(columnHeading));
  for (const tool of tools) {
    body.append(cellRow(toolLink(tool), labels, PLAN_IDS.map((id) => {
      const route = tool.subscriptions[id];
      const { symbol, short } = SUPPORT_MATRIX[route.level];
      return inspector.cell({
        tool, column: SUBSCRIPTION_META[id].label, status: SUPPORT_LABELS[route.level], tone: route.tone,
        summaries: route.tosNote ? [route.summary, route.tosNote] : [route.summary],
        content: [glyph(symbol), el('span', { class: 'matrix-label' }, short)], level: route.level,
      });
    })));
  }
  inspector.selectFirst();
  return [
    el('div', { class: 'matrix' }, inspector.detail, inspector.status, region),
    disclosure('policy-disclosure', `Provider Terms of Service boundaries (${PROVIDER_POLICIES.length} plans)`,
      el('p', { class: 'policy-intro' },
        'What each plan permits outside its native harness. The left stripe marks the terms boundary: ',
        'amber is a caveat, violet is a conflict.'),
      el('div', { class: 'evidence-grid policy-grid' }, ...PROVIDER_POLICIES.map(policyCard))),
  ];
}

type CapabilityColumn = {
  label: string;
  name: string;
  describe: (tool: ToolRecord) => readonly string[];
  read: (tool: ToolRecord) => { text: string; status: string; tone: SemanticTone; rank: number; level?: string; verifiedAt?: string };
};

function surfaceSummary(tool: ToolRecord): readonly string[] {
  return [tool.surfaces.transport];
}

function voiceSummary(tool: ToolRecord): readonly string[] {
  return [tool.capabilities.voiceSummary];
}

function domainsSummary(tool: ToolRecord): readonly string[] {
  return [tool.capabilities.domainsSummary];
}

function modelCatalogSummary(tool: ToolRecord): readonly string[] {
  const { summary, escapeHatch } = tool.modelCatalog;
  return [summary, `Release-day workaround: ${escapeHatch}`];
}

function capabilityColumn(label: string, name: string, read: (tool: ToolRecord) => SupportLevel,
  describe: CapabilityColumn['describe']): CapabilityColumn {
  return {
    label, name, describe,
    read(tool) {
      const level = read(tool);
      const { symbol, tone, rank } = SUPPORT_MATRIX[level];
      return { text: level === 'caution' ? '!' : symbol, status: SUPPORT_LABELS[level], tone, rank, level };
    },
  };
}

const HOSTING_MATRIX = {
  'self-hosted': { text: 'Local', tone: 'cyan', rank: 3 },
  hybrid: { text: 'Hybrid', tone: 'dim', rank: 2 },
  cloud: { text: 'Cloud', tone: 'dim', rank: 1 },
} as const;

const CAPABILITY_COLUMNS: readonly CapabilityColumn[] = [
  capabilityColumn('Web', 'Web', (tool) => tool.surfaces.web, surfaceSummary),
  capabilityColumn('Desktop', 'Desktop', (tool) => tool.surfaces.desktop, surfaceSummary),
  capabilityColumn('Terminal', 'Terminal', (tool) => tool.surfaces.terminal, surfaceSummary),
  capabilityColumn('Mobile', 'Mobile', (tool) => tool.surfaces.mobile, surfaceSummary),
  {
    label: 'Hosting', name: 'Hosting', describe: surfaceSummary,
    read(tool) {
      const hosting = tool.surfaces.hosting;
      return { ...HOSTING_MATRIX[hosting], status: HOSTING_LABELS[hosting] };
    },
  },
  {
    label: 'New models', name: 'New models', describe: modelCatalogSummary,
    read(tool) {
      const { mode, tone, verifiedAt } = tool.modelCatalog;
      const text = MODEL_CATALOG_LABELS[mode];
      return { text, status: text, tone, rank: modelCatalogRank(tool), verifiedAt };
    },
  },
  capabilityColumn('Voice', 'Voice dictation', (tool) => tool.capabilities.voiceDictation, voiceSummary),
  capabilityColumn('Custom STT', 'Custom STT (speech-to-text)', (tool) => tool.capabilities.customStt, voiceSummary),
  capabilityColumn('Browser', 'Browser use', (tool) => tool.capabilities.browserUse, domainsSummary),
  capabilityColumn('Computer use', 'Computer use', (tool) => tool.capabilities.computerUse, domainsSummary),
  capabilityColumn('Schedules', 'CI and schedules', (tool) => tool.capabilities.cicdSchedules, domainsSummary),
  capabilityColumn('Import', 'Session import', (tool) => tool.capabilities.sessionImport, domainsSummary),
];

function capabilities(tools: readonly ToolRecord[]): HTMLElement[] {
  const inspector = matrixInspector('capability-detail');
  const { region, head, body } = tableFrame('capability-matrix', 'Surfaces and capabilities by tool', 'capability-matrix');
  const fields = [{ label: 'Tool', name: 'Tool' }, ...CAPABILITY_COLUMNS];
  const labels = CAPABILITY_COLUMNS.map(({ name }) => name);
  const entries = tools.map((tool) => ({
    tool,
    row: cellRow(toolLink(tool), labels, CAPABILITY_COLUMNS.map((column) => {
      const { text, status, tone, level, verifiedAt } = column.read(tool);
      return inspector.cell({
        tool, column: column.name, status, tone, summaries: column.describe(tool), level, verifiedAt,
        content: level ? [glyph(text)] : [el('span', { class: 'matrix-label' }, text)], kind: level ? 'glyph' : 'text',
      });
    })),
  }));

  const sortSelect = el('select', { id: 'capability-sort-field' }, ...fields.map(({ name }, index) =>
    el('option', { value: index }, name)));
  const directionSelect = el('select', { id: 'capability-sort-direction' },
    el('option', { value: 'ascending' }, 'Ascending'),
    el('option', { value: 'descending' }, 'Descending'));
  const sortStatus = el('p', { class: 'visually-hidden', role: 'status' });
  let active = 0;
  let direction: 'ascending' | 'descending' = 'ascending';

  const headings = fields.map(({ label, name }, index) => {
    // WCAG 2.5.3: the accessible name starts with the visible label.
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
    const column = CAPABILITY_COLUMNS[index - 1];
    const ordered = [...entries].sort((a, b) => {
      const byName = COLLATOR.compare(a.tool.name, b.tool.name);
      return column
        ? (column.read(a.tool).rank - column.read(b.tool).rank) * sign || byName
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

export function telemetryBadge(tool: ToolRecord): HTMLElement {
  const { telemetryDefault } = tool.privacy;
  const tone = telemetryDefault === 'none' ? 'cyan'
    : telemetryDefault === 'unverified' ? 'dim'
      : telemetryDefault === 'minimal' ? 'dim' : 'amber';
  return badge(TELEMETRY_LABELS[telemetryDefault], tone);
}

export function privacyDetails(tool: ToolRecord): HTMLElement {
  const audit = tool.privacy;
  return descriptionList([
    ['Telemetry default', telemetryBadge(tool)],
    ['Opt-out', audit.optOutQuality],
    ['Auth file access', audit.authFileReads],
    ['Relay exposure', audit.relayExposure],
    ['Hosting', HOSTING_LABELS[tool.surfaces.hosting]],
    ['Remote transport', tool.surfaces.transport],
  ]);
}

function privacy(tools: readonly ToolRecord[]): HTMLElement[] {
  const labels = ['Telemetry default', 'Verdict', 'Hosting', 'Auth / relay'];
  const { region, head, body } = tableFrame('privacy-matrix', 'Privacy defaults by tool', 'privacy-matrix');
  head.append(...['Tool', ...labels].map(columnHeading));
  for (const tool of tools) {
    const { summary, verdictTone } = tool.privacy;
    body.append(cellRow(toolLink(tool), labels, [
      telemetryBadge(tool),
      // Sky is reserved for delegation, so a context-dependent verdict shows as neutral.
      badge(PRIVACY_LABELS[verdictTone], verdictTone === 'sky' ? 'dim' : verdictTone),
      HOSTING_LABELS[tool.surfaces.hosting],
      el('div', { class: 'route-cell' },
        el('span', {}, tool.privacySignal),
        disclosure('cell-disclosure', 'Notes',
          el('p', {}, summary), privacyDetails(tool),
          el('p', { class: 'muted' }, `Verified ${tool.verifiedAt}`))),
    ]));
  }
  return [region];
}

/** Link target for a harness: its GitHub repository, or its primary source when no public repository exists. */
export function harnessUrl(harness: HarnessRecord): string {
  return harness.repo ? `https://github.com/${harness.repo}` : harness.sources[0].url;
}

function harnesses(): HTMLElement[] {
  const labels = ['License', 'ACP', 'Subscriptions', 'Integration & terms'];
  const { region, head, body } = tableFrame('harness-matrix', 'Harnesses and Agent Client Protocol (ACP)', 'harness-matrix');
  head.append(...['Harness', ...labels].map(columnHeading));
  for (const harness of HARNESSES) {
    body.append(cellRow(el('div', { class: 'harness-name' },
      link(harness.name, harnessUrl(harness)),
      el('small', {}, `Verified ${harness.verifiedAt}`)), labels, [
      harness.license,
      support(harness.acpSupport),
      harness.plansLabel,
      disclosure('cell-disclosure', 'Details',
        descriptionList([
          ['Agent Client Protocol', harness.acpNote],
          ['Subscriptions', harness.subscriptions],
          ['Listed by', TOOLS.filter((tool) => tool.harnesses.includes(harness.id)).map((tool) => tool.name).join(' · ') || 'No listed tools'],
          ['Repository', harnessFacts(harness)],
          ['Terms boundary', el('span', { class: 'policy-boundary', 'data-tone': harness.tosTone }, harness.tosNote)],
        ]),
        sourceList(harness.sources)),
    ]));
  }
  return [
    el('div', { class: 'harness-layer-callout' },
      el('p', {}, `Verified ${verifiedRange(HARNESSES)}. Need to compare coding harnesses directly across GitHub Copilot Enterprise, subscription logins, subagent delegation, OS sandboxes, and Windows/WSL?`),
      el('a', { class: 'button', href: './harnesses/' }, 'Open full Harnesses comparison →')),
    region,
  ];
}

function count(value: number | null | undefined): string {
  return value == null ? 'Unverified' : NUMBER.format(value);
}

export function snapshotDetails(snapshot: GitHubSnapshot): HTMLElement {
  const release = [snapshot.latestRelease, snapshot.latestReleaseDate].filter(Boolean).join(' · ');
  return descriptionList([
    ['Stars', count(snapshot.stars)],
    ['Forks', count(snapshot.forks)],
    ['GitHub license field', snapshot.license],
    ['Latest release', release || 'Unverified'],
    ['Last push', snapshot.lastPush?.slice(0, 10) ?? 'Unverified'],
    ['Open issues & PRs', count(snapshot.openIssuesAndPrs)],
    ['Snapshot date', snapshot.fetchedAt.slice(0, 10)],
  ]);
}

export function demoList(tool: ToolRecord): HTMLElement {
  if (!tool.demos.length) return el('p', { class: 'muted' }, 'No verified demo is available.');
  return el('ul', { class: 'source-list' }, ...tool.demos.map((demo) =>
    el('li', {}, link(demo.label, demo.url), badge(demo.kind))));
}

function vitality(tools: readonly ToolRecord[]): HTMLElement[] {
  const labels = ['Stars', 'Latest release', 'Last push', 'License', 'Official demo'];
  const { region, head, body } = tableFrame('vitality-matrix', 'GitHub snapshots and official demos', 'vitality-matrix');
  head.append(...['Tool', ...labels].map(columnHeading));
  for (const tool of tools) {
    const snapshot = getGitHubSnapshot(tool.repo);
    const demo = tool.demos[0];
    let stars: Cell = 'Unverified';
    if (snapshot) {
      const source = link(count(snapshot.stars), snapshot.sourceUrl);
      source.title = `GitHub snapshot from ${snapshot.fetchedAt.slice(0, 10)}`;
      stars = source;
    }
    body.append(cellRow(toolLink(tool), labels, [
      stars,
      snapshot?.latestRelease ?? 'Unverified',
      snapshot?.lastPush?.slice(0, 10) ?? 'Unverified',
      tool.licenseLabel,
      demo ? link(demo.label, demo.url) : 'Unverified',
    ]));
  }
  return [
    el('p', { class: 'panel-intro' }, `Verified ${DATA_VERIFIED_AT}. Select a star count to open its GitHub source.`),
    region,
    disclosure('policy-disclosure', 'Scoring method & color key',
      el('div', { class: 'method' },
        el('p', { class: 'formula' }, 'Fit = 68% × priority fit + 32% × subscription fit − policy penalties'),
        el('p', {}, 'Each priority weights its axis. The axis score combines 72% target satisfaction and 28% tool capability.'),
        el('p', {}, 'Satisfaction is capability divided by priority, capped at 100%. Zero priorities are skipped. If all priorities are zero, priority fit is 70.'),
        el('p', {}, 'Subscription fit averages the selected routes. With no selected subscriptions, subscription fit is 100.'),
        descriptionList([
          ['Route values', 'Supported 100%. Caution 65%. Conditional 55%. Unverified and unavailable 0%. Other violet routes score 15%.'],
          ['Policy penalties', 'Subtract 8 points per violet route and 2 points per amber route. A penalty applies only to a selected route that has an explicit policy note. A violet route without a policy note is a gap, not a terms conflict, and gets no penalty.'],
          ['Order', 'Round and clamp the final score to 0–100. Break ties by subscription fit, then tool name.'],
        ]),
        el('ul', { class: 'legend', 'aria-label': 'Scoring color key' },
          el('li', { 'data-tone': 'cyan' }, 'Cyan · supported or aligned'),
          el('li', { 'data-tone': 'sky' }, 'Sky · delegation'),
          el('li', { 'data-tone': 'amber' }, 'Amber · terms caveat'),
          el('li', { 'data-tone': 'violet' }, 'Violet · shortfall or conflict'),
          el('li', { 'data-tone': 'dim' }, 'Gray · neutral or unverified')))),
  ];
}

export function renderComparisonPanel(tab: ComparisonTab, tools: readonly ToolRecord[] = TOOLS): HTMLElement {
  const builders = { subscriptions, capabilities, privacy, harnesses, vitality };
  const title = COMPARISON_TABS.find(([id]) => id === tab)?.[1];
  return el('div', { class: 'comparison-panel-inner' },
    el('h3', {}, title), ...builders[tab](tools));
}
