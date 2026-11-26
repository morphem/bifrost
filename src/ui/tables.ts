import { SUBSCRIPTION_META } from '../core/scoring.ts';
import type { GitHubSnapshot, ProviderPolicy, SubscriptionId, SupportLevel, ToolRecord } from '../core/types.ts';
import { DATA_VERIFIED_AT, HARNESSES, PROVIDER_POLICIES, TOOLS, getGitHubSnapshot } from '../data/index.ts';
import { badge, CATEGORY_LABELS, descriptionList, el, link, sourceList, support } from './dom.ts';

export const COMPARISON_TABS = [
  ['subscriptions', 'Subscriptions & ToS'],
  ['privacy', 'Privacy & Telemetry'],
  ['capabilities', 'Capabilities & Surfaces'],
  ['harnesses', 'Harness Ecosystem & ACP'],
  ['vitality', 'Vitality, Demos & Method'],
] as const;

export type ComparisonTab = typeof COMPARISON_TABS[number][0];
type OpenAudit = (id: string) => void;
type Cell = HTMLElement | string;
type Column = {
  label: string;
  cell: (tool: ToolRecord) => Cell;
  sort?: (tool: ToolRecord) => string | number;
  descendingFirst?: boolean;
};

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

const HOSTING_LABELS: Record<ToolRecord['surfaces']['hosting'], string> = {
  'self-hosted': 'Self-hosted',
  hybrid: 'Hybrid',
  cloud: 'Cloud',
};

const SUPPORT_RANK: Record<SupportLevel, number> = {
  yes: 5, partial: 4, caution: 3, unverified: 2, no: 1,
};

export function auditButton(tool: ToolRecord, open: OpenAudit, label = tool.name): HTMLButtonElement {
  const button = el('button', {
    type: 'button', class: 'text-button', 'aria-label': `Open audit for ${tool.name}`,
    'aria-haspopup': 'dialog',
  }, label);
  button.addEventListener('click', () => open(tool.id));
  return button;
}

function tableFrame(id: string, caption: string, className = '') {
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

function cellRow(heading: Cell, labels: readonly string[], cells: readonly Cell[]) {
  return el('tr', { role: 'row' },
    el('th', { scope: 'row', role: 'rowheader' }, heading),
    ...cells.map((cell, index) => el('td', { 'data-label': labels[index], role: 'cell' }, cell)));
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

function subscriptions(open: OpenAudit): HTMLElement[] {
  const labels = PLAN_IDS.map((id) => SUBSCRIPTION_META[id].shortLabel);
  const { region, head, body } = tableFrame('routes', 'Subscription route by tool', 'route-table');
  head.append(...['Tool', ...labels].map((label) => el('th', { scope: 'col', role: 'columnheader' }, label)));
  for (const tool of TOOLS) {
    body.append(cellRow(auditButton(tool, open), labels, PLAN_IDS.map((id) => {
      const route = tool.subscriptions[id];
      return el('div', { class: 'route-cell' }, support(route.level, route.tone),
        el('p', {}, route.summary),
        route.tosNote ? el('p', { class: 'route-note' }, route.tosNote) : null);
    })));
  }
  return [
    el('p', { class: 'panel-intro' }, 'Check how each tool uses a plan and which provider terms apply to the route.'),
    region,
    el('h4', { class: 'panel-subheading' }, 'Provider policies'),
    el('div', { class: 'evidence-grid' }, ...PROVIDER_POLICIES.map(policyCard)),
  ];
}

export function privacyDetails(tool: ToolRecord): HTMLElement {
  const audit = tool.privacy;
  return descriptionList([
    ['Telemetry default', badge(TELEMETRY_LABELS[audit.telemetryDefault], audit.verdictTone)],
    ['Opt-out', audit.optOutQuality],
    ['Auth file access', audit.authFileReads],
    ['Relay exposure', audit.relayExposure],
    ['Hosting', HOSTING_LABELS[tool.surfaces.hosting]],
    ['Remote transport', tool.surfaces.transport],
  ]);
}

function privacy(open: OpenAudit): HTMLElement[] {
  return [
    el('p', { class: 'panel-intro' }, 'Review the defaults for telemetry, credential access, and network relays.'),
    el('div', { class: 'evidence-grid' }, ...TOOLS.map((tool) =>
      el('article', { class: 'evidence-card' },
        el('h4', {}, auditButton(tool, open)),
        el('p', {}, tool.privacy.summary),
        privacyDetails(tool)))),
  ];
}

function supportColumn(label: string, read: (tool: ToolRecord) => SupportLevel): Column {
  return { label, cell: (tool) => support(read(tool)), sort: (tool) => SUPPORT_RANK[read(tool)], descendingFirst: true };
}

function capabilities(open: OpenAudit): HTMLElement[] {
  const columns: Column[] = [
    { label: 'Tool', cell: (tool) => auditButton(tool, open), sort: (tool) => tool.name },
    { label: 'Category', cell: (tool) => CATEGORY_LABELS[tool.category], sort: (tool) => CATEGORY_LABELS[tool.category] },
    supportColumn('Web', (tool) => tool.surfaces.web),
    supportColumn('Desktop', (tool) => tool.surfaces.desktop),
    supportColumn('Terminal', (tool) => tool.surfaces.terminal),
    supportColumn('Mobile', (tool) => tool.surfaces.mobile),
    { label: 'Hosting', cell: (tool) => HOSTING_LABELS[tool.surfaces.hosting], sort: (tool) => HOSTING_LABELS[tool.surfaces.hosting] },
    { label: 'Transport', cell: (tool) => tool.surfaces.transport },
    supportColumn('Dictation', (tool) => tool.capabilities.voiceDictation),
    supportColumn('Custom STT', (tool) => tool.capabilities.customStt),
    supportColumn('Browser use', (tool) => tool.capabilities.browserUse),
    supportColumn('Computer use', (tool) => tool.capabilities.computerUse),
    supportColumn('CI & schedules', (tool) => tool.capabilities.cicdSchedules),
    supportColumn('Delegation', (tool) => tool.capabilities.worktreesDelegation),
    supportColumn('Session import', (tool) => tool.capabilities.sessionImport),
  ];

  const { region, head, body } = tableFrame('capability-matrix', 'Surfaces and capabilities by tool', 'capability-table');
  const labels = columns.slice(1).map(({ label }) => label);
  const entries = TOOLS.map((tool) => ({
    tool,
    row: cellRow(columns[0].cell(tool), labels, columns.slice(1).map(({ cell }) => cell(tool))),
  }));
  const sortFields = columns.filter(({ sort }) => sort !== undefined);
  const sortSelect = el('select', { id: 'capability-sort-field' }, ...sortFields.map(({ label }) =>
    el('option', { value: label }, label)));
  const directionSelect = el('select', { id: 'capability-sort-direction' },
    el('option', { value: 'ascending' }, 'Ascending'),
    el('option', { value: 'descending' }, 'Descending'));
  const sortStatus = el('p', { class: 'visually-hidden', role: 'status' });
  let active = columns[0];
  let direction: 'ascending' | 'descending' = 'ascending';

  const headings = columns.map((column) => {
    const heading = el('th', { scope: 'col', role: 'columnheader' }, column.label);
    if (column.sort) {
      const sortButton = el('button', { type: 'button', class: 'sort-button' }, column.label);
      sortButton.addEventListener('click', () => {
        const descending = active === column ? direction === 'ascending' : column.descendingFirst;
        sortBy(column, descending ? 'descending' : 'ascending');
      });
      heading.replaceChildren(sortButton);
    }
    head.append(heading);
    return heading;
  });

  function sortBy(column: Column, order: 'ascending' | 'descending', announce = true) {
    const read = column.sort;
    if (!read) return;
    active = column;
    direction = order;
    headings.forEach((heading, index) => {
      if (column === columns[index]) heading.setAttribute('aria-sort', order);
      else heading.removeAttribute('aria-sort');
    });
    sortSelect.value = column.label;
    directionSelect.value = order;
    const sign = order === 'ascending' ? 1 : -1;
    const ordered = [...entries].sort((a, b) => {
      const left = read(a.tool);
      const right = read(b.tool);
      const value = typeof left === 'number' && typeof right === 'number'
        ? left - right : COLLATOR.compare(String(left), String(right));
      return value * sign || COLLATOR.compare(a.tool.name, b.tool.name);
    });
    ordered.forEach(({ row }) => body.append(row));
    if (announce) sortStatus.textContent = `Sorted by ${column.label}, ${order}.`;
  }

  function sortFromControls() {
    const field = sortFields.find(({ label }) => label === sortSelect.value);
    if (field) sortBy(field, directionSelect.value === 'descending' ? 'descending' : 'ascending');
  }

  sortSelect.addEventListener('change', sortFromControls);
  directionSelect.addEventListener('change', sortFromControls);
  sortBy(active, direction, false);
  return [
    el('p', { class: 'panel-intro' }, 'Sort the matrix by the interface or capability you need. Open a tool audit for details.'),
    el('div', { class: 'mobile-sort' },
      el('div', {}, el('label', { for: sortSelect.id }, 'Sort by'), sortSelect),
      el('div', {}, el('label', { for: directionSelect.id }, 'Order'), directionSelect)),
    sortStatus,
    region,
  ];
}

function harnesses(): HTMLElement[] {
  const labels = ['ACP status', 'Subscriptions', 'Integration', 'Terms boundary'];
  const { region, head, body } = tableFrame('harness-matrix', 'Harnesses and protocols', 'harness-table');
  head.append(...['Harness', ...labels].map((label) => el('th', { scope: 'col', role: 'columnheader' }, label)));
  for (const harness of HARNESSES) {
    body.append(cellRow(el('div', { class: 'harness-name' },
      link(harness.name, `https://github.com/${harness.repo}`),
      el('small', {}, `${harness.license} · ${harness.starsLabel} stars`),
      el('small', {}, harness.latestRelease)), labels, [
      el('div', { class: 'route-cell' }, support(harness.acpSupport), el('p', {}, harness.acpNote)),
      harness.subscriptions,
      harness.wrapsOrImportedBy,
      el('div', { class: 'route-cell' },
        el('p', { class: 'policy-boundary', 'data-tone': harness.tosTone }, harness.tosNote),
        link('Source', harness.sourceUrl)),
    ]));
  }
  return [
    el('p', { class: 'panel-intro' },
      'The Agent Client Protocol (ACP) connects editors to agents. Check which harnesses implement ACP and which require an adapter.'),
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

function vitality(open: OpenAudit): HTMLElement[] {
  return [
    el('p', { class: 'panel-intro' }, `Comparison data verified ${DATA_VERIFIED_AT}. GitHub statistics use the snapshot date shown for each tool.`),
    el('div', { class: 'evidence-grid' }, ...TOOLS.map((tool) => {
      const snapshot = getGitHubSnapshot(tool.repo);
      return el('article', { class: 'evidence-card' },
        el('h4', {}, auditButton(tool, open)),
        snapshot ? snapshotDetails(snapshot) : el('p', { class: 'muted' }, 'No GitHub snapshot is available.'),
        snapshot ? link('GitHub snapshot source', snapshot.sourceUrl) : null,
        el('h5', {}, 'Demos and documentation'), demoList(tool));
    })),
    el('section', { class: 'method' },
      el('h4', {}, 'How Bifrost scores fit'),
      el('p', { class: 'formula' }, 'Fit = 68% × priority fit + 32% × subscription fit − terms penalties'),
      el('p', {}, 'Each priority weights its axis. The axis score combines 72% target satisfaction and 28% tool capability.'),
      el('p', {}, 'Satisfaction is capability divided by priority, capped at 100%. Zero priorities are skipped. If all priorities are zero, priority fit is 70.'),
      el('p', {}, 'Subscription fit averages the selected routes. With no selected subscriptions, subscription fit is 100.'),
      descriptionList([
        ['Route values', 'Supported 100%. Caution 65%. Partial 55%. Unverified 25%. Unavailable 0%. Violet overrides a route to 15%.'],
        ['Terms penalties', 'Subtract 8 points per violet route and 2 points per amber route.'],
        ['Order', 'Round and clamp the final score to 0–100. Break ties by subscription fit, then tool name.'],
      ]),
      el('ul', { class: 'legend', 'aria-label': 'Scoring color key' },
        el('li', { 'data-tone': 'cyan' }, 'Cyan: supported or aligned'),
        el('li', { 'data-tone': 'sky' }, 'Sky: delegation'),
        el('li', { 'data-tone': 'amber' }, 'Amber: terms caveat'),
        el('li', { 'data-tone': 'violet' }, 'Violet: shortfall or conflict'),
        el('li', { 'data-tone': 'dim' }, 'Gray: neutral or unverified'))),
  ];
}

export function renderComparisonPanel(tab: ComparisonTab, open: OpenAudit): HTMLElement {
  const builders = { subscriptions, privacy, capabilities, harnesses, vitality };
  const title = COMPARISON_TABS.find(([id]) => id === tab)?.[1];
  return el('div', { class: 'comparison-panel-inner' },
    el('h3', {}, title), ...builders[tab](open));
}
