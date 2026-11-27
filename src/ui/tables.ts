import { SUBSCRIPTION_META } from '../core/scoring.ts';
import type { GitHubSnapshot, ProviderPolicy, SemanticTone, SubscriptionId, SupportLevel, ToolRecord } from '../core/types.ts';
import { DATA_VERIFIED_AT, HARNESSES, PROVIDER_POLICIES, TOOLS, getGitHubSnapshot } from '../data/index.ts';
import { badge, descriptionList, el, link, sourceList, support, SUPPORT_LABELS } from './dom.ts';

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

function matrixInspector(id: string) {
  const detail = el('div', { id, class: 'matrix-detail', 'aria-live': 'polite', 'aria-atomic': 'true' },
    el('p', { class: 'muted' }, 'Select a cell to view its verified details.'));
  let active: HTMLButtonElement | undefined;
  let firstInspect: (() => void) | undefined;

  function cell(tool: ToolRecord, column: string, label: string, status: string, tone: SemanticTone,
    summaries: readonly string[]): HTMLButtonElement {
    const button = el('button', {
      class: 'matrix-cell-btn badge', type: 'button', 'data-tone': tone,
      'aria-label': `${tool.name}, ${column}, ${status}`, 'aria-controls': id,
    }, label);

    function inspect() {
      if (active === button) return;
      active?.removeAttribute('data-active');
      active = button;
      button.setAttribute('data-active', '');
      detail.replaceChildren(
        el('div', { class: 'matrix-detail-heading route-label' },
          el('strong', {}, tool.name), el('span', {}, `· ${column} ·`), badge(status, tone)),
        el('div', { class: 'matrix-detail-copy route-cell' },
          ...summaries.map((summary, index) => el('p', { class: index === 0 ? 'matrix-summary' : 'route-note' }, summary))),
        el('div', { class: 'matrix-detail-links route-label' },
          el('span', { class: 'muted' }, `Verified ${tool.verifiedAt}`),
          toolLink(tool, `Open ${tool.name} guide →`)),
      );
    }

    if (!firstInspect) firstInspect = inspect;

    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') inspect();
    });
    button.addEventListener('focus', inspect);
    button.addEventListener('click', inspect);
    return button;
  }

  return {
    detail,
    cell,
    selectFirst() {
      firstInspect?.();
    },
  };
}

function policyCard(policy: ProviderPolicy): HTMLElement {
  return el('article', { class: 'evidence-card' },
    el('header', { class: 'evidence-card-heading' },
      el('h4', {}, policy.name), badge(policy.priceLabel)),
    descriptionList([
      ['Native harness', policy.nativeHarness],
      ['Third-party use', policy.thirdPartyPosture],
      ['Terms boundary', el('span', { class: 'policy-boundary', 'data-tone': policy.tone }, policy.hardLine)],
    ]),
    sourceList(policy.sources));
}

function subscriptions(): HTMLElement[] {
  const labels = PLAN_IDS.map((id) => SUBSCRIPTION_META[id].shortLabel);
  const inspector = matrixInspector('subscription-detail');
  const { region, head, body } = tableFrame('routes', 'Subscription route by tool', 'subscription-matrix');
  head.append(...['Tool', ...labels].map(columnHeading));
  for (const tool of TOOLS) {
    body.append(cellRow(toolLink(tool), labels, PLAN_IDS.map((id) => {
      const route = tool.subscriptions[id];
      const { symbol, short } = SUPPORT_MATRIX[route.level];
      const summaries = route.tosNote ? [route.summary, route.tosNote] : [route.summary];
      return inspector.cell(tool, SUBSCRIPTION_META[id].label, `${symbol} ${short}`,
        SUPPORT_LABELS[route.level], route.tone, summaries);
    })));
  }
  inspector.selectFirst();
  return [
    el('div', { class: 'matrix' }, inspector.detail, region),
    disclosure('policy-disclosure', `Provider Terms of Service boundaries (${PROVIDER_POLICIES.length} plans)`,
      el('div', { class: 'evidence-grid' }, ...PROVIDER_POLICIES.map(policyCard))),
  ];
}

type CapabilityColumn = {
  label: string;
  name: string;
  describe: (tool: ToolRecord) => readonly string[];
  read: (tool: ToolRecord) => { text: string; status: string; tone: SemanticTone; rank: number };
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

function capabilityColumn(label: string, name: string, read: (tool: ToolRecord) => SupportLevel,
  describe: CapabilityColumn['describe']): CapabilityColumn {
  return {
    label, name, describe,
    read(tool) {
      const level = read(tool);
      const { symbol, tone, rank } = SUPPORT_MATRIX[level];
      return { text: level === 'caution' ? '~' : symbol, status: SUPPORT_LABELS[level], tone, rank };
    },
  };
}

const HOSTING_MATRIX = {
  'self-hosted': { text: 'Local', tone: 'cyan', rank: 3 },
  hybrid: { text: 'Hybrid', tone: 'sky', rank: 2 },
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
  capabilityColumn('Voice', 'Voice dictation', (tool) => tool.capabilities.voiceDictation, voiceSummary),
  capabilityColumn('Custom STT', 'Custom speech-to-text', (tool) => tool.capabilities.customStt, voiceSummary),
  capabilityColumn('Browser', 'Browser use', (tool) => tool.capabilities.browserUse, domainsSummary),
  capabilityColumn('Computer use', 'Computer use', (tool) => tool.capabilities.computerUse, domainsSummary),
  capabilityColumn('Schedules', 'CI and schedules', (tool) => tool.capabilities.cicdSchedules, domainsSummary),
  capabilityColumn('Import', 'Session import', (tool) => tool.capabilities.sessionImport, domainsSummary),
];

function capabilities(): HTMLElement[] {
  const inspector = matrixInspector('capability-detail');
  const { region, head, body } = tableFrame('capability-matrix', 'Surfaces and capabilities by tool', 'capability-matrix');
  const fields = [{ label: 'Tool', name: 'Tool' }, ...CAPABILITY_COLUMNS];
  const labels = CAPABILITY_COLUMNS.map(({ name }) => name);
  const entries = TOOLS.map((tool) => ({
    tool,
    row: cellRow(toolLink(tool), labels, CAPABILITY_COLUMNS.map((column) => {
      const { text, status, tone } = column.read(tool);
      return inspector.cell(tool, column.name, text, status, tone, column.describe(tool));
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
    const button = el('button', { type: 'button', class: 'sort-button', 'aria-label': name }, label);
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
    el('div', { class: 'matrix' }, inspector.detail, region),
  ];
}

export function telemetryBadge(tool: ToolRecord): HTMLElement {
  const { telemetryDefault } = tool.privacy;
  const tone = telemetryDefault === 'none' ? 'cyan'
    : telemetryDefault === 'unverified' ? 'dim'
      : telemetryDefault === 'minimal' ? 'sky' : 'amber';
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

const PRIVACY_SIGNALS: Readonly<Partial<Record<string, string>>> = {
  paseo: 'Optional credential polling · Relay off by default',
  't3-code': 'Antigravity usage reader · Optional T3 Connect',
  orca: 'Quota checks can read credentials · Optional relay',
  herdr: 'Agent-owned sign-in · Direct SSH, no vendor relay',
  hapi: 'Agent-owned sign-in · Encrypted push payloads',
  happy: 'Host credentials for inference · Encrypted sync',
  'collie-pwa': 'Optional Codex speech sign-in · Optional Web Push',
  conduit: 'Agent-owned sign-in · No vendor relay',
  'hermes-agent': 'CLI logins reused by default · Chat service routing',
  openclaw: 'Claude CLI sign-in · Host execution by default',
  nanoclaw: 'Credential gateway · Messaging service routing',
  'openhands-canvas': 'Agent-owned sign-in · Optional cloud execution',
  zed: 'Agent-owned sign-in · Hosted AI requires telemetry',
  opencode: 'Local Claude CLI sign-in · No vendor relay',
  'claude-remote-control': 'Local credentials · Anthropic relay and transcript storage',
};

function privacy(): HTMLElement[] {
  const labels = ['Telemetry default', 'Verdict', 'Hosting', 'Auth / relay'];
  const { region, head, body } = tableFrame('privacy-matrix', 'Privacy defaults by tool', 'privacy-matrix');
  head.append(...['Tool', ...labels].map(columnHeading));
  for (const tool of TOOLS) {
    const { summary, verdictTone } = tool.privacy;
    body.append(cellRow(toolLink(tool), labels, [
      telemetryBadge(tool),
      badge(PRIVACY_LABELS[verdictTone], verdictTone),
      HOSTING_LABELS[tool.surfaces.hosting],
      el('div', { class: 'route-cell' },
        el('span', {}, PRIVACY_SIGNALS[tool.id] ?? 'See the verified notes for this tool.'),
        disclosure('cell-disclosure', 'Notes',
          el('p', {}, summary), privacyDetails(tool),
          el('p', { class: 'muted' }, `Verified ${tool.verifiedAt}`))),
    ]));
  }
  return [region];
}

const HARNESS_PLANS: Readonly<Partial<Record<string, string>>> = {
  'claude-code': 'Claude plans · API keys',
  'codex-cli': 'ChatGPT plans · API key',
  'antigravity-cli': 'Google AI plans · Gemini API · Google Cloud',
  opencode: 'Go · Zen · Claude via adapter · ChatGPT',
  pi: 'Claude · ChatGPT · Codex · Copilot · Other OAuth',
  'oh-my-pi': '60+ providers · Antigravity adapter',
  hermes: 'ChatGPT · Claude Max extra usage · Nous Portal · API keys',
  'deepseek-harness': 'DeepSeek API · Pi adapter',
  'deep-agents': 'Tool-calling models via API keys',
  'acp-protocol': 'Billing per agent',
};

function harnesses(): HTMLElement[] {
  const labels = ['License', 'ACP', 'Subscriptions', 'Integration & terms'];
  const { region, head, body } = tableFrame('harness-matrix', 'Harnesses and Agent Client Protocol (ACP)', 'harness-matrix');
  head.append(...['Harness', ...labels].map(columnHeading));
  for (const harness of HARNESSES) {
    body.append(cellRow(el('div', { class: 'harness-name' },
      link(harness.name, `https://github.com/${harness.repo}`),
      el('small', {}, `${harness.starsLabel} stars`)), labels, [
      harness.license,
      support(harness.acpSupport),
      HARNESS_PLANS[harness.id] ?? harness.subscriptions,
      disclosure('cell-disclosure', 'Details',
        descriptionList([
          ['Agent Client Protocol', harness.acpNote],
          ['Subscriptions', harness.subscriptions],
          ['Integration', harness.wrapsOrImportedBy],
          ['Latest release', harness.latestRelease],
          ['Terms boundary', el('span', { class: 'policy-boundary', 'data-tone': harness.tosTone }, harness.tosNote)],
        ]),
        link('Primary source', harness.sourceUrl)),
    ]));
  }
  return [el('p', { class: 'panel-intro' }, `Verified ${DATA_VERIFIED_AT}.`), region];
}

function count(value: number | null | undefined): string {
  return value == null ? 'Unverified' : NUMBER.format(value);
}

export function snapshotDetails(snapshot: GitHubSnapshot): HTMLElement {
  const release = [snapshot.latestRelease, snapshot.latestReleaseDate].filter(Boolean).join(' · ');
  return descriptionList([
    ['Stars', count(snapshot.stars)],
    ['Forks', count(snapshot.forks)],
    ['License', snapshot.license],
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

function vitality(): HTMLElement[] {
  const labels = ['Stars', 'Latest release', 'Last push', 'License', 'Official demo'];
  const { region, head, body } = tableFrame('vitality-matrix', 'GitHub snapshots and official demos', 'vitality-matrix');
  head.append(...['Tool', ...labels].map(columnHeading));
  for (const tool of TOOLS) {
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
        el('p', { class: 'formula' }, 'Fit = 68% × priority fit + 32% × subscription fit − terms penalties'),
        el('p', {}, 'Each priority weights its axis. The axis score combines 72% target satisfaction and 28% tool capability.'),
        el('p', {}, 'Satisfaction is capability divided by priority, capped at 100%. Zero priorities are skipped. If all priorities are zero, priority fit is 70.'),
        el('p', {}, 'Subscription fit averages the selected routes. With no selected subscriptions, subscription fit is 100.'),
        descriptionList([
          ['Route values', 'Supported 100%. Caution 65%. Conditional 55%. Unverified 25%. Unavailable 0%. Violet overrides a route to 15%.'],
          ['Terms penalties', 'Subtract 8 points per violet route and 2 points per amber route.'],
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

export function renderComparisonPanel(tab: ComparisonTab): HTMLElement {
  const builders = { subscriptions, capabilities, privacy, harnesses, vitality };
  const title = COMPARISON_TABS.find(([id]) => id === tab)?.[1];
  return el('div', { class: 'comparison-panel-inner' },
    el('h3', {}, title), ...builders[tab]());
}
