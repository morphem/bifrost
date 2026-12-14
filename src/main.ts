/// <reference types="vite/client" />

import { readPlaneComparison, withPlaneComparison } from './core/planeComparison.ts';
import { mountComparison, renderComparison } from './ui/comparison.ts';
import { planeGroups } from './ui/planeComparison.ts';
import { resolveToolPilots } from './core/notices.ts';
import {
  AXIS_IDS,
  AXIS_META,
  DEFAULT_PROFILE,
  PRESET_PROFILES,
  PRIORITY_LEVELS,
  SUBSCRIPTION_META,
  matchPreset,
  rankTools,
  toolExclusions,
} from './core/scoring.ts';
import { TOOL_REQUIREMENTS, type ToolRequirement } from './core/types.ts';
import type { PriorityLevel, RankedTool, SubscriptionId, ToolRecord, UserProfile } from './core/types.ts';
import { decodeProfileFragment, encodeProfileFragment } from './core/urlState.ts';
import { DATA_VERIFIED_AT, HARNESSES, PILOT_NOTICES, TOOLS, USE_CASES, getFieldNotesForTool } from './data/index.ts';
import { refreshToolArt, toolArtImage } from './ui/art.ts';
import { createOpticalRouter } from './ui/bifrostCanvas.ts';
import { renderCustomPresetsBar } from './ui/customPresets.ts';
import { badge, byId, CATEGORY_LABELS, el } from './ui/dom.ts';
import { cardFieldSummary } from './ui/fieldNotes.ts';
import { renderFitAxes } from './ui/fitAxis.ts';
import { renderPilotNotices, watchPilotWindows } from './ui/notices.ts';
import { scoreRing } from './ui/scoreRing.ts';
import { COMPARISON_TABS, exclusionList, renderComparisonPanel } from './ui/tables.ts';
import type { ComparisonTab } from './ui/tables.ts';
import { mountLayersShowcase } from './ui/layersShowcase.ts';
import { initChangelog, initMyth, initTheme, PROFILE_KEY, readStorage, writeStorage } from './ui/theme.ts';
import { mountWorkflowStory } from './ui/workflowStory.ts';

const CATEGORIES = ['all', ...Object.keys(CATEGORY_LABELS)] as UserProfile['category'][];
const PLAN_IDS = Object.keys(SUBSCRIPTION_META) as SubscriptionId[];
const ROUTER_TOOL_COUNT = 8;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

byId('data-freshness').textContent = `Verified ${DATA_VERIFIED_AT}`;

/** Drop a use-case ID that is not in the dataset (for example from an old shared link). */
function withKnownUseCase(next: UserProfile): UserProfile {
  if (next.useCase && !USE_CASES.some(({ id }) => id === next.useCase)) delete next.useCase;
  return next;
}

function profileFromLocation() {
  const hash = location.hash;
  // A playbook supplies just a shortlist. Keep the reader's saved profile.
  const shared = hash.includes('=') && !isShortlistOnly(hash);
  const saved = decodeProfileFragment(shared ? hash : readStorage(PROFILE_KEY) ?? '');
  const panel = /^#panel-(.+)$/.exec(hash)?.[1];
  return { profile: withKnownUseCase(saved.profile), tab: panel ?? saved.tab };
}

function isShortlistOnly(hash: string) {
  const params = new URLSearchParams(hash.slice(1));
  return params.has('cmp') && [...params.keys()].every((key) => key === 'cmp' || key === 'diff');
}

const planeIds = TOOLS.filter((tool) => tool.category === 'control-plane').map((tool) => tool.id);
const planePanel = byId<HTMLDetailsElement>('plane-compare');
let comparison = readPlaneComparison(location.hash, planeIds);
planePanel.open = Boolean(comparison);

function showPlanes() {
  if (!comparison) return;
  const { ids, onlyDifferences } = comparison;
  function refresh(next: string[], diff: boolean) {
    comparison = { ids: next, onlyDifferences: diff };
    saveProfile();
    showPlanes();
  }
  mountComparison(byId('plane-compare-root'), renderComparison({
    items: tools.filter((tool) => tool.category === 'control-plane'),
    selectedIds: ids, onlyDifferences, itemLabel: 'control plane', jumpToRow: true,
    groups: planeGroups(profile),
    meta: (tool) => el('div', { class: 'sbs-col-meta' },
      el('a', { href: toolPageHref(tool.id) + '#audit' }, `Sources · ${tool.verifiedAt}`)),
    onChangeSelected: (next) => refresh(next, onlyDifferences),
    onToggleDifferences: (next) => refresh(ids, next),
    onShare: (fallback) => copyProfile(fallback),
  }), ids.length);
}

planePanel.addEventListener('toggle', () => {
  if (planePanel.open === Boolean(comparison)) return;
  if (planePanel.open) {
    const matches = ranked.filter(({ tool }) => tool.category === 'control-plane').map(({ tool }) => tool.id);
    comparison = { ids: [...new Set([...matches, ...planeIds])].slice(0, 2), onlyDifferences: false };
    showPlanes();
  } else {
    comparison = null;
    byId('plane-compare-root').replaceChildren();
  }
  saveProfile();
});

function revealComparison() {
  if (comparison) requestAnimationFrame(() => planePanel.scrollIntoView({ block: 'start' }));
}

const initial = profileFromLocation();
let profile = initial.profile;
let activeTab: ComparisonTab = 'subscriptions';
let tools = TOOLS;
let ranked: RankedTool[] = [];

const showBlocked = byId<HTMLInputElement>('show-blocked');
const router = createOpticalRouter(byId<HTMLCanvasElement>('router-canvas'), HARNESSES, (id) => {
  location.href = toolPageHref(id);
});

function toolPageHref(id: string): string {
  return `./tools/${id}/`;
}

function updateRouter() {
  router.update(profile.subscriptions, ranked, showBlocked.checked);
}

showBlocked.addEventListener('change', updateRouter);

const CATEGORY_CHOICE_LABELS: Record<UserProfile['category'], string> = {
  all: 'Any style',
  'control-plane': 'Control planes',
  'autonomous-bot': '24/7 autonomous bots',
  'acp-editor': 'IDE & ACP harnesses',
};

let lastPresetId: string | null = matchPreset(profile)?.id ?? PRESET_PROFILES[0].id;

const presetStatus = el('span', { class: 'preset-status' });
const reapplyPresetButton = el('button', { type: 'button', class: 'text-button preset-reapply', hidden: true }, 'Re-apply');
reapplyPresetButton.addEventListener('click', () => {
  const target = PRESET_PROFILES.find(({ id }) => id === lastPresetId);
  if (!target) return;
  applyPreset(target.id);
});

function applyPreset(presetId: string) {
  const preset = PRESET_PROFILES.find(({ id }) => id === presetId);
  if (!preset) return;
  lastPresetId = preset.id;
  // Starting focus updates the 6 priority criteria while keeping provider plans and agent style filter intact.
  profile = {
    ...profile,
    priorities: { ...preset.priorities },
  };
  commitProfile();
}

const presets = PRESET_PROFILES.map((preset) => {
  const button = el('button', { type: 'button', class: 'preset-button', 'aria-pressed': 'false', title: preset.description }, preset.label);
  button.addEventListener('click', () => applyPreset(preset.id));
  return { preset, button };
});

const plans = PLAN_IDS.map((id) => {
  const meta = SUBSCRIPTION_META[id];
  const input = el('input', { type: 'checkbox', class: 'choice-input', name: 'subscription', value: id });
  const count = el('small', { class: 'plan-count' });
  // The tier hint is in the accessible name too, so it does not depend on `title` alone.
  const label = el('label', { class: 'plan-chip', title: `${meta.label} (${meta.tierHint})` },
    input, el('span', {}, meta.shortLabel),
    el('span', { class: 'visually-hidden' }, ` (${meta.tierHint})`), count);
  input.addEventListener('change', () => {
    const selected = new Set(profile.subscriptions);
    if (input.checked) selected.add(id);
    else selected.delete(id);
    profile.subscriptions = PLAN_IDS.filter((plan) => selected.has(plan));
    commitProfile();
  });
  return { id, group: meta.group, input, count, label };
});

const majorPlans = plans.filter(({ group }) => group === 'major');
const optionalPlans = plans.filter(({ group }) => group === 'optional');

const categories = CATEGORIES.map((id) => {
  const input = el('input', { type: 'radio', class: 'choice-input', name: 'category', value: id });
  input.addEventListener('change', () => {
    profile.category = id;
    commitProfile();
  });
  return { id, input, label: el('label', { class: 'category-choice' }, input, CATEGORY_CHOICE_LABELS[id]) };
});

const onlyOpenSource = el('input', { type: 'checkbox', role: 'switch' });
onlyOpenSource.addEventListener('change', () => {
  profile.onlyOpenSource = onlyOpenSource.checked;
  commitProfile();
});

const requirementLabels: Record<ToolRequirement, string> = {
  mobile: 'Mobile access',
  voice: 'Voice input',
  'custom-stt': 'Custom speech-to-text',
  'no-telemetry': 'Telemetry off by default',
};
const requirements = TOOL_REQUIREMENTS.map((id) => {
  const input = el('input', { type: 'checkbox', class: 'choice-input', name: 'requirement', value: id });
  byId('requirements').append(el('label', { class: 'plan-chip' }, input, requirementLabels[id]));
  input.addEventListener('change', () => {
    const selected = requirements.filter(({ input }) => input.checked).map(({ id }) => id);
    if (selected.length) profile.requirements = selected;
    else delete profile.requirements;
    commitProfile();
  });
  return { id, input };
});

const clearRequirements = byId<HTMLButtonElement>('clear-requirements');
clearRequirements.addEventListener('click', () => {
  delete profile.requirements;
  requirements[0].input.focus({ preventScroll: true });
  commitProfile();
});

byId('view-results').addEventListener('click', () => {
  const results = byId('verdicts');
  results.focus({ preventScroll: true });
  results.scrollIntoView();
});

const criteriaControls = AXIS_IDS.map((axis) => {
  const meta = AXIS_META[axis];
  const groupName = `priority-${axis}`;
  const valueLabel = el('span', { class: 'criteria-current' });
  const options = PRIORITY_LEVELS.map((step) => {
    const input = el('input', {
      type: 'radio',
      class: 'choice-input',
      name: groupName,
      value: String(step.value),
    });
    input.addEventListener('change', () => {
      if (!input.checked) return;
      profile.priorities[axis] = step.value as PriorityLevel;
      commitProfile();
    });
    return {
      value: step.value,
      labelText: step.label,
      input,
      label: el('label', { class: 'level-option', title: `${step.label} (${step.value}/100): ${step.description}` },
        input, el('span', {}, step.label)),
    };
  });

  const field = el('fieldset', { class: 'criteria-row' },
    el('legend', { class: 'criteria-head' },
      el('span', { class: 'criteria-name' }, meta.shortLabel),
      valueLabel),
    el('p', { class: 'criteria-hint' }, meta.hint),
    el('div', { class: 'level-group' }, ...options.map(({ label }) => label)));

  return { axis, valueLabel, options, field };
});

const customPresets = renderCustomPresetsBar({
  getProfile: () => profile,
  onLoad(saved) {
    profile = withKnownUseCase(saved);
    commitProfile();
  },
  announce: (message) => announce(message),
});

const planCount = el('span', { class: 'plan-heading-count' });
byId('profile-controls').append(
  el('section', { class: 'studio-block studio-setup', 'aria-labelledby': 'quick-setup-title' },
    el('header', { class: 'studio-block-head' },
      el('p', { class: 'eyebrow' }, 'Part 1 · Quick setup'),
      el('h3', { id: 'quick-setup-title' }, 'Choose your focus & plans')),
    el('section', { class: 'control-group', 'aria-labelledby': 'presets-title' },
      el('div', { class: 'control-title-row' },
        el('h4', { id: 'presets-title', class: 'control-title' },
          el('span', { class: 'step-num' }, '01'), 'Starting focus'),
        el('div', { class: 'preset-meta' }, presetStatus, reapplyPresetButton)),
      el('div', { class: 'preset-list' }, ...presets.map(({ button }) => button)),
      el('p', { class: 'control-note' }, 'Sets the 6 priority weights below. Your provider plans and agent style filter stay independent.'),
      customPresets.element),
    el('fieldset', { class: 'control-group' },
      el('legend', { class: 'control-title' },
        el('span', { class: 'step-num' }, '02'), 'Provider plans you use ', planCount),
      el('p', { class: 'plan-sublabel' }, 'Main subscriptions (any tier — Plus, Pro, Max, Ultra, Team)'),
      el('div', { class: 'plan-list' }, ...majorPlans.map(({ label }) => label)),
      el('p', { class: 'plan-sublabel' }, 'Optional & pay-per-token'),
      el('div', { class: 'plan-list' }, ...optionalPlans.map(({ label }) => label)),
      el('p', { class: 'control-note' }, 'Counts show tools with usable routes (including conditional plans) among the current results.')),
    el('fieldset', { class: 'control-group' },
      el('legend', { class: 'control-title' },
        el('span', { class: 'step-num' }, '03'), 'Agent style'),
      el('div', { class: 'category-list' }, ...categories.map(({ label }) => label)),
      el('label', { class: 'switch-label' }, onlyOpenSource, 'Open source only'))),
  el('section', { class: 'studio-block studio-criteria', 'aria-labelledby': 'criteria-title' },
    el('header', { class: 'studio-block-head' },
      el('p', { class: 'eyebrow' }, 'Part 2 · Fine-tune criteria'),
      el('h3', { id: 'criteria-title' }, 'Set 5-step priorities directly'),
      el('p', { class: 'control-note' }, 'Synced both ways with Step 01. Tap any level below to override.')),
    el('div', { class: 'criteria-grid' }, ...criteriaControls.map(({ field }) => field))),
);

function syncControls() {
  const matched = matchPreset(profile);
  if (matched) {
    lastPresetId = matched.id;
    presetStatus.textContent = `Active: ${matched.label}`;
    presetStatus.dataset.state = 'matched';
    reapplyPresetButton.hidden = true;
  } else {
    const origin = PRESET_PROFILES.find(({ id }) => id === lastPresetId);
    presetStatus.textContent = origin ? `Edited from ${origin.label}` : 'Custom criteria';
    presetStatus.dataset.state = 'custom';
    reapplyPresetButton.hidden = !origin;
  }

  presets.forEach(({ preset, button }) => {
    button.setAttribute('aria-pressed', String(matched?.id === preset.id));
  });
  customPresets.refresh();

  planCount.textContent = `${profile.subscriptions.length}/${PLAN_IDS.length} selected`;
  plans.forEach(({ id, input, count }) => {
    input.checked = profile.subscriptions.includes(id);
    const supported = ranked.filter(({ tool }) => {
      const route = tool.subscriptions[id];
      return route.tone !== 'violet' && (route.level === 'yes' || route.level === 'partial' || route.level === 'caution');
    }).length;
    count.textContent = `${supported}/${ranked.length}`;
    count.title = `${supported} of ${ranked.length} tools offer a usable route for this plan`;
  });

  categories.forEach(({ id, input }) => { input.checked = profile.category === id; });
  onlyOpenSource.checked = profile.onlyOpenSource;
  for (const { id, input } of requirements) input.checked = profile.requirements?.includes(id) ?? false;
  clearRequirements.disabled = !profile.requirements?.length;

  criteriaControls.forEach(({ axis, valueLabel, options }) => {
    const current = profile.priorities[axis];
    const step = PRIORITY_LEVELS.find(({ value }) => value === current) ?? PRIORITY_LEVELS[2];
    valueLabel.textContent = `${step.label} · ${step.value}`;
    options.forEach(({ value, input }) => {
      input.checked = value === step.value;
    });
  });
}

const rankSummary = byId('rank-summary');
const spotlight = byId('spotlight');
const fullRanking = byId<HTMLDetailsElement>('full-ranking');
const fullRankingSummary = byId('full-ranking-summary');
const otherCards = byId('ranked-tools');
const routerAccess = byId('router-access');

// The use-case filter narrows the ranked list. It never changes a score.
const useCaseChips = [{ id: undefined, title: 'All workflows', toolIds: [] as readonly string[] }, ...USE_CASES]
  .map(({ id, title, toolIds }) => {
    const count = id ? el('span', { class: 'usecase-chip-count' }) : null;
    const button = el('button', { type: 'button', class: 'usecase-chip', 'aria-pressed': 'false' }, title, count);
    button.addEventListener('click', () => {
      if (profile.useCase === id) return;
      if (id) profile.useCase = id;
      else delete profile.useCase;
      commitProfile();
    });
    return { id, toolIds, button, count };
  });
const useCaseSummary = el('p', { class: 'control-note usecase-summary', hidden: true });
spotlight.before(
  el('div', { class: 'usecase-filter', role: 'group', 'aria-label': 'Filter by use case' },
    el('span', { class: 'usecase-filter-label', 'aria-hidden': 'true' }, 'Use case'),
    ...useCaseChips.map(({ button }) => button)),
  useCaseSummary);

function syncUseCases(all: readonly RankedTool[]) {
  const selected = USE_CASES.find(({ id }) => id === profile.useCase);
  for (const { id, toolIds, button, count } of useCaseChips) {
    button.setAttribute('aria-pressed', String(id === selected?.id));
    if (count) {
      const matches = all.filter(({ tool }) => toolIds.includes(tool.id)).length;
      count.textContent = String(matches);
      count.title = `${matches} of ${all.length} ranked tools`;
    }
  }
  useCaseSummary.textContent = selected?.summary ?? '';
  useCaseSummary.hidden = !selected;
}

function verdictCard(item: RankedTool, index: number): HTMLElement {
  const { tool } = item;
  return el('article', { class: 'verdict-card', 'data-view-name': `verdict-${tool.id}` },
    el('div', { class: 'verdict-art' },
      toolArtImage(tool, { loading: index < 3 ? 'eager' : 'lazy', decoding: 'async', width: 1376, height: 768 }),
      el('div', { class: 'verdict-art-label' }, CATEGORY_LABELS[tool.category])),
    el('div', { class: 'verdict-content' },
      el('header', { class: 'verdict-heading' },
        el('div', {},
          el('div', { class: 'verdict-labels' },
            el('span', { class: 'eyebrow' }, `Rank ${index + 1}`),
            tool.labPilot ? badge('Lab pilot') : null),
          el('h3', {}, el('a', { class: 'card-link', href: toolPageHref(tool.id) }, tool.name))),
        scoreRing(item.score)),
      el('p', { class: 'verdict-best' }, el('strong', {}, 'Best for'), tool.bestFor),
      el('p', { class: 'verdict-gap' }, el('strong', {}, 'Key gap'), tool.keyGap),
      cardFieldSummary(getFieldNotesForTool(tool.id)),
      renderFitAxes(item.axisBreakdown),
      el('footer', { class: 'verdict-footer' },
        el('span', {}, profile.subscriptions.length
          ? `${item.matchedSubscriptions.length}/${profile.subscriptions.length} plans supported`
          : 'No plans selected'),
        el('span', { class: 'card-guide', 'aria-hidden': 'true' }, 'Guide & demo →'))),
  );
}

let renderedOrder = '';
let renderRevision = 0;
let currentTransition: ViewTransition | undefined;

function updateRanking(animate: boolean) {
  const revision = ++renderRevision;
  const all = rankTools(tools, profile);
  const useCase = USE_CASES.find(({ id }) => id === profile.useCase);
  ranked = useCase ? all.filter(({ tool }) => useCase.toolIds.includes(tool.id)) : all;
  updateMatrices();
  showPlanes();
  syncUseCases(all);
  syncControls();
  const order = ranked.map(({ tool }) => tool.id).join(' ');
  const topRoutes = ranked.slice(0, ROUTER_TOOL_COUNT);
  const newRoutes = topRoutes.map(({ tool }) => tool.id).join(' ');
  if (routerAccess.dataset.tools !== newRoutes) {
    routerAccess.dataset.tools = newRoutes;
    routerAccess.replaceChildren(...topRoutes.map(({ tool }) =>
      el('a', { href: toolPageHref(tool.id) }, tool.name)));
  }
  updateRouter();
  const excluded = tools.flatMap((tool) => {
    const reasons = toolExclusions(tool, profile, useCase);
    if (!reasons.length) return [];
    return [el('article', { class: 'excluded-card' },
      el('header', {}, el('a', { href: toolPageHref(tool.id) }, tool.name),
        el('small', {}, `Verified ${tool.verifiedAt}`)),
      exclusionList(tool, reasons))];
  });
  const drawer = byId<HTMLDetailsElement>('excluded-tools');
  drawer.hidden = !excluded.length;
  if (drawer.hidden) drawer.open = false;
  byId('excluded-summary').textContent = `Excluded by current filters (${excluded.length}) · See why`;
  byId('excluded-list').replaceChildren(...excluded);
  byId('edit-filters').hidden = ranked.length > 0;
  byId('tool-router').hidden = ranked.length === 0;
  const count = `${ranked.length} of ${TOOLS.length} tools`;
  byId('match-count').textContent = count;
  const summary = ranked.length
    ? `${count} match your filters${useCase ? ` for “${useCase.title}”` : ''}.`
    : 'No tools match. Change a requirement, the agent style, or the workflow.';
  if (rankSummary.textContent !== summary) rankSummary.textContent = summary;

  function render() {
    if (revision !== renderRevision) return;
    spotlight.replaceChildren(...ranked.slice(0, 3).map(verdictCard));
    otherCards.replaceChildren(...ranked.slice(3).map((entry, index) => verdictCard(entry, index + 3)));
    fullRanking.hidden = ranked.length <= 3;
    fullRankingSummary.textContent = `See all ${ranked.length} ranked tools`;
    renderedOrder = order;
  }

  currentTransition?.skipTransition();
  if (animate && order !== renderedOrder && document.startViewTransition && !reducedMotion.matches) {
    const transition = document.startViewTransition(render);
    currentTransition = transition;
    void transition.finished.catch(() => {}).finally(() => {
      if (currentTransition === transition) currentTransition = undefined;
    });
  } else {
    render();
  }
}

function saveProfile() {
  byId<HTMLInputElement>('share-fallback').hidden = true;
  const fragment = encodeProfileFragment(profile, activeTab);
  writeStorage(PROFILE_KEY, fragment);
  const url = comparison ? withPlaneComparison(fragment, comparison.ids, comparison.onlyDifferences) : fragment;
  history.replaceState(history.state, '', url);
}

function commitProfile() {
  saveProfile();
  updateRanking(true);
}

const tabList = byId('comparison-tabs');
const tabPanels = byId('comparison-panels');
const tabs = COMPARISON_TABS.map(([id, label]) => {
  const tab = el('button', {
    id: `tab-${id}`, class: 'tab', role: 'tab', type: 'button',
    'aria-selected': 'false', 'aria-controls': `panel-${id}`, tabindex: -1,
  }, label);
  const panel = el('section', {
    id: `panel-${id}`, class: 'comparison-panel', role: 'tabpanel',
    'aria-labelledby': tab.id, hidden: 'until-found',
  }, id === 'harnesses' ? renderComparisonPanel(id) : null);
  tabList.append(tab);
  tabPanels.append(panel);
  tab.addEventListener('click', () => selectTab(id, true, true));
  panel.addEventListener('beforematch', () => selectTab(id, true, true));
  return { id, tab, panel };
});

const matchingOnly = byId<HTMLInputElement>('matrix-matched-only');
let matrixRows: readonly ToolRecord[] | undefined;

function updateMatrices() {
  const matched = new Set(ranked.map(({ tool }) => tool.id));
  const rows = matchingOnly.checked ? tools.filter((tool) => matched.has(tool.id)) : tools;
  // Keep the pinned cells and sort when only the ranking changes.
  if (matrixRows?.length === rows.length && rows.every((tool, i) => matrixRows?.[i] === tool)) return;
  matrixRows = rows;
  byId('matrix-scope').textContent = (rows.length
    ? `Tool tables show ${rows.length} of ${tools.length} tools.`
    : 'No tools match. Turn off Only matching tools to see all rows.') + ' The harness catalog stays complete.';
  for (const { id, panel } of tabs) {
    if (id !== 'harnesses') panel.replaceChildren(renderComparisonPanel(id, rows));
  }
}

matchingOnly.addEventListener('change', updateMatrices);

function updateTabEdges() {
  tabList.toggleAttribute('data-fade-start', tabList.scrollLeft > 2);
  tabList.toggleAttribute('data-fade-end', tabList.scrollLeft + tabList.clientWidth < tabList.scrollWidth - 2);
}

function selectTab(requested: string | null, persist: boolean, reveal = false) {
  const selected = tabs.find(({ id }) => id === requested) ?? tabs[0];
  activeTab = selected.id;
  for (const item of tabs) {
    const active = item === selected;
    item.tab.setAttribute('aria-selected', String(active));
    item.tab.tabIndex = active ? 0 : -1;
    if (active) {
      item.panel.removeAttribute('hidden');
    } else {
      item.panel.setAttribute('hidden', 'until-found');
    }
  }

  if (reveal) {
    const strip = tabList.getBoundingClientRect();
    const target = selected.tab.getBoundingClientRect();
    if (target.left < strip.left + 12) tabList.scrollLeft += target.left - strip.left - 12;
    else if (target.right > strip.right - 12) tabList.scrollLeft += target.right - strip.right + 12;
  }
  updateTabEdges();
  if (persist) saveProfile();
}

tabList.addEventListener('keydown', (event) => {
  const index = tabs.findIndex(({ tab }) => event.target === tab);
  if (index < 0) return;
  let next: number;
  switch (event.key) {
    case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
    case 'ArrowRight': next = (index + 1) % tabs.length; break;
    case 'Home': next = 0; break;
    case 'End': next = tabs.length - 1; break;
    default: return;
  }
  event.preventDefault();
  selectTab(tabs[next].id, true, true);
  tabs[next].tab.focus({ preventScroll: true });
});
tabList.addEventListener('scroll', updateTabEdges, { passive: true });
new ResizeObserver(updateTabEdges).observe(tabList);

window.addEventListener('hashchange', () => {
  if (location.hash && !location.hash.includes('=') && !location.hash.startsWith('#panel-')) return;
  const next = profileFromLocation();
  profile = next.profile;
  comparison = readPlaneComparison(location.hash, planeIds);
  planePanel.open = Boolean(comparison);
  if (!comparison) byId('plane-compare-root').replaceChildren();
  revealComparison();
  selectTab(next.tab, false, true);
  if (!isShortlistOnly(location.hash)) writeStorage(PROFILE_KEY, encodeProfileFragment(profile, activeTab));
  updateRanking(false);
});

const status = byId('status');
let toastTimer = 0;
function announce(message: string) {
  window.clearTimeout(toastTimer);
  status.textContent = message;
  toastTimer = window.setTimeout(() => { status.textContent = ''; }, 4500);
}

byId('reset-profile').addEventListener('click', () => {
  profile = structuredClone(DEFAULT_PROFILE);
  commitProfile();
  announce('Workflow profile reset.');
});

byId('share-profile').addEventListener('click', () => copyProfile(byId<HTMLInputElement>('share-fallback')));

async function copyProfile(fallback: HTMLInputElement) {
  saveProfile();
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    fallback.hidden = true;
    announce('Profile link copied.');
  } catch {
    fallback.value = url;
    fallback.hidden = false;
    fallback.focus();
    fallback.select();
    announce('Copy the selected profile link.');
  }
}

initTheme(() => {
  router.refreshTheme();
  refreshToolArt();
});
mountWorkflowStory(byId('workflow-story'));
mountLayersShowcase(byId('layers'), (category) => {
  profile = { ...profile, category };
  commitProfile();
  announce(`Agent style set to ${CATEGORY_LABELS[category]}.`);
  byId('studio').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
});
initMyth();
initChangelog();
selectTab(initial.tab, false, true);
if (location.hash.includes('=') && !isShortlistOnly(location.hash)) writeStorage(PROFILE_KEY, encodeProfileFragment(profile, activeTab));
watchPilotWindows(PILOT_NOTICES, (now) => {
  tools = TOOLS.map((tool) => resolveToolPilots(tool, PILOT_NOTICES, now));
  renderPilotNotices(byId('terms-notices'), PILOT_NOTICES, now, 'comparison', 'See Subscriptions & ToS →', () => {
    selectTab('subscriptions', true, true);
    byId('tab-subscriptions').focus({ preventScroll: true });
    byId('comparison').scrollIntoView();
  });
  updateRanking(false);
});
revealComparison();
