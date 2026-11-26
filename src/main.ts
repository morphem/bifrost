/// <reference types="vite/client" />

import heroImage from './assets/bifrost-bridge-hero.webp';
import botImage from './assets/cat-autonomous-bot.webp';
import editorImage from './assets/cat-acp-editor.webp';
import planeImage from './assets/cat-control-plane.webp';
import {
  AXIS_IDS,
  AXIS_META,
  DEFAULT_PROFILE,
  PRESET_PROFILES,
  PRIORITY_LEVELS,
  SUBSCRIPTION_META,
  matchPreset,
  rankTools,
} from './core/scoring.ts';
import type { PriorityLevel, RankedTool, SubscriptionId, ToolCategory, UserProfile } from './core/types.ts';
import { decodeProfileFragment, encodeProfileFragment } from './core/urlState.ts';
import { CHANGELOG, VERSION } from './data/changelog.ts';
import { DATA_VERIFIED_AT, HARNESSES, TOOLS, getGitHubSnapshot } from './data/index.ts';
import { createOpticalRouter } from './ui/bifrostCanvas.ts';
import { badge, byId, CATEGORY_LABELS, el, svg } from './ui/dom.ts';
import { renderFitAxes } from './ui/fitAxis.ts';
import { createAuditDrawer } from './ui/modal.ts';
import { auditButton, COMPARISON_TABS, renderComparisonPanel } from './ui/tables.ts';
import type { ComparisonTab } from './ui/tables.ts';

const CATEGORY_ART: Record<ToolCategory, string> = {
  'control-plane': planeImage,
  'autonomous-bot': botImage,
  'acp-editor': editorImage,
};
const CATEGORIES = ['all', ...Object.keys(CATEGORY_LABELS)] as UserProfile['category'][];
const PLAN_IDS = Object.keys(SUBSCRIPTION_META) as SubscriptionId[];
const PROFILE_KEY = 'bifrost.profile';
const THEME_KEY = 'bn.theme';
const SEEN_KEY = 'bifrost.seen';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

byId<HTMLImageElement>('hero-art').src = heroImage;
byId('data-freshness').textContent = `Verified ${DATA_VERIFIED_AT}`;

function readStorage(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Keep the current state when browser storage is unavailable.
  }
}

function profileFromLocation() {
  const hash = location.hash;
  const shared = hash.includes('=');
  const saved = decodeProfileFragment(shared ? hash : readStorage(PROFILE_KEY) ?? '');
  const panel = /^#panel-(.+)$/.exec(hash)?.[1];
  return { profile: saved.profile, tab: panel ?? saved.tab };
}

const initial = profileFromLocation();
let profile = initial.profile;
let activeTab: ComparisonTab = 'subscriptions';
let ranked: RankedTool[] = [];

const drawer = createAuditDrawer(HARNESSES);
const routerRegion = byId('router-scroll');
const router = createOpticalRouter(byId<HTMLCanvasElement>('router-canvas'), HARNESSES, (id) => {
  routerRegion.focus({ preventScroll: true });
  openAudit(id);
});

function openAudit(id: string) {
  const tool = TOOLS.find((entry) => entry.id === id);
  if (!tool) return;
  const verdict = ranked.find((entry) => entry.tool.id === id)
    ?? rankTools([tool], { ...profile, category: 'all', onlyOpenSource: false })[0];
  drawer.open(verdict, getGitHubSnapshot(tool.repo), profile.subscriptions);
}

function initTheme() {
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const button = byId<HTMLButtonElement>('theme');
  const system = matchMedia('(prefers-color-scheme: dark)');
  type Theme = 'dark' | 'light';

  function valid(value: string | null | undefined): Theme | null {
    return value === 'dark' || value === 'light' ? value : null;
  }
  function systemTheme(): Theme { return system.matches ? 'dark' : 'light'; }

  let override = valid(root.dataset.theme) ?? valid(readStorage(THEME_KEY));
  function apply() {
    if (override) root.dataset.theme = override;
    else delete root.dataset.theme;
    if (meta) meta.content = override ?? 'light dark';
    const effective = override ?? systemTheme();
    button.dataset.effective = effective;
    button.setAttribute('aria-label', effective === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    button.title = button.getAttribute('aria-label') ?? '';
    router.refreshTheme();
  }

  button.addEventListener('click', () => {
    const effective = override ?? systemTheme();
    const target = effective === 'dark' ? 'light' : 'dark';
    override = target === systemTheme() ? null : target;
    writeStorage(THEME_KEY, override);
    apply();
  });
  system.addEventListener('change', apply);
  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_KEY && event.key !== null) return;
    override = valid(event.newValue);
    apply();
  });
  apply();
  button.hidden = false;
}

function initMyth() {
  const trigger = byId<HTMLButtonElement>('myth-trigger');
  const tip = byId('bifrost-myth');
  const native = typeof tip.showPopover === 'function' && CSS.supports('position-area: block-end');
  let pinned = false;
  let hoverTimer = 0;

  if (native) {
    tip.hidden = false;
    if (tip.popover !== 'hint') tip.popover = 'auto';
    tip.addEventListener('toggle', () => {
      const open = tip.matches(':popover-open');
      if (!open) pinned = false;
      trigger.setAttribute('aria-expanded', String(open));
    });
  } else {
    tip.removeAttribute('popover');
  }

  function show(open: boolean) {
    if (native) {
      if (open && !tip.matches(':popover-open')) tip.showPopover();
      else if (!open && tip.matches(':popover-open')) tip.hidePopover();
    } else {
      tip.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    }
  }

  function cancelClose() { window.clearTimeout(hoverTimer); }
  function closeIfIdle() {
    cancelClose();
    hoverTimer = window.setTimeout(() => {
      if (!pinned && !trigger.matches(':hover, :focus-visible') && !tip.matches(':hover')) show(false);
    }, 160);
  }

  trigger.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    cancelClose();
    show(true);
  });
  trigger.addEventListener('pointerleave', closeIfIdle);
  tip.addEventListener('pointerenter', cancelClose);
  tip.addEventListener('pointerleave', closeIfIdle);
  trigger.addEventListener('focus', () => {
    if (trigger.matches(':focus-visible')) show(true);
  });
  trigger.addEventListener('blur', closeIfIdle);
  trigger.addEventListener('click', () => {
    pinned = !pinned;
    show(pinned);
  });
  document.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Node && !trigger.contains(event.target) && !tip.contains(event.target)) {
      pinned = false;
      show(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (native ? tip.matches(':popover-open') : !tip.hidden)) {
      pinned = false;
      show(false);
    }
  });
}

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
  const label = el('label', { class: 'plan-chip', title: `${meta.label} (${meta.tierHint})` },
    input, el('span', {}, meta.shortLabel), count);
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
    el('div', { class: 'level-group', role: 'radiogroup', 'aria-label': meta.label },
      ...options.map(({ label }) => label)));

  return { axis, valueLabel, options, field };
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
      el('p', { class: 'control-note' }, 'Sets the 6 priority weights below. Your provider plans and agent style filter stay independent.')),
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
      el('div', { class: 'category-list', role: 'radiogroup', 'aria-label': 'Agent style' }, ...categories.map(({ label }) => label)),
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

function scoreRing(score: number): HTMLElement {
  const ring = svg('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' });
  ring.append(
    svg('circle', { cx: 24, cy: 24, r: 20, fill: 'none', stroke: 'var(--track)', 'stroke-width': 3 }),
    svg('circle', {
      cx: 24, cy: 24, r: 20, fill: 'none', stroke: 'var(--cyan)', 'stroke-width': 3,
      pathLength: 100, 'stroke-dasharray': `${score} 100`, 'stroke-linecap': 'round',
      transform: 'rotate(-90 24 24)',
    }),
  );
  return el('div', { class: 'score-ring' }, ring,
    el('strong', { 'aria-hidden': 'true' }, score),
    el('span', { class: 'visually-hidden' }, `Fit score ${score} of 100`));
}

function verdictCard(item: RankedTool, index: number): HTMLElement {
  const { tool } = item;
  return el('article', { class: 'verdict-card', 'data-view-name': `verdict-${tool.id}` },
    el('div', { class: 'verdict-art' },
      el('img', { src: CATEGORY_ART[tool.category], alt: '', loading: 'lazy', decoding: 'async', width: 1376, height: 768 }),
      el('div', { class: 'verdict-art-label' }, CATEGORY_LABELS[tool.category])),
    el('div', { class: 'verdict-content' },
      el('header', { class: 'verdict-heading' },
        el('div', {},
          el('div', { class: 'verdict-labels' },
            el('span', { class: 'eyebrow' }, `Rank ${index + 1}`),
            tool.labPilot ? badge('Lab pilot') : null),
          el('h3', {}, tool.name)),
        scoreRing(item.score)),
      el('p', { class: 'verdict-best' }, el('strong', {}, 'Best for'), tool.bestFor),
      el('p', { class: 'verdict-gap' }, el('strong', {}, 'Key gap'), tool.keyGap),
      renderFitAxes(item.axisBreakdown),
      el('footer', { class: 'verdict-footer' },
        el('span', {}, `${item.matchedSubscriptions.length}/${profile.subscriptions.length} plans supported`),
        auditButton(tool, openAudit, 'Open audit'))),
  );
}

let renderedOrder = '';
let renderRevision = 0;
let currentTransition: ViewTransition | undefined;

function updateRanking(animate: boolean) {
  const revision = ++renderRevision;
  ranked = rankTools(TOOLS, profile);
  syncControls();
  const order = ranked.map(({ tool }) => tool.id).join(' ');
  const newRoutes = ranked.slice(0, 4).map(({ tool }) => tool.id).join(' ');
  if (routerAccess.dataset.tools !== newRoutes) {
    routerAccess.dataset.tools = newRoutes;
    routerAccess.replaceChildren(...ranked.slice(0, 4).map(({ tool }) => auditButton(tool, openAudit)));
  }
  router.update(profile.subscriptions, ranked);
  const summary = ranked.length
    ? `${ranked.length} ${ranked.length === 1 ? 'tool' : 'tools'} ranked for this profile.`
    : 'No tools match these filters. Change the category or turn off the open-source filter.';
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
  const fragment = encodeProfileFragment(profile, activeTab);
  writeStorage(PROFILE_KEY, fragment);
  history.replaceState(history.state, '', fragment);
}

function commitProfile() {
  byId<HTMLInputElement>('share-fallback').hidden = true;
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
  }, renderComparisonPanel(id, openAudit));
  tabList.append(tab);
  tabPanels.append(panel);
  tab.addEventListener('click', () => selectTab(id, true, true));
  panel.addEventListener('beforematch', () => selectTab(id, true, true));
  return { id, tab, panel };
});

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
    if (active) item.panel.removeAttribute('hidden');
    else item.panel.setAttribute('hidden', 'until-found');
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
  selectTab(next.tab, false, true);
  writeStorage(PROFILE_KEY, encodeProfileFragment(profile, activeTab));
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

byId('share-profile').addEventListener('click', async () => {
  saveProfile();
  const url = location.href;
  const fallback = byId<HTMLInputElement>('share-fallback');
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
});

function initChangelog() {
  const versionLink = byId<HTMLButtonElement>('version-link');
  const footerLink = byId<HTMLButtonElement>('changelog-link');
  const dialog = byId<HTMLDialogElement>('changelog-dialog');
  const body = byId('changelog-body');
  const kicker = byId('changelog-kicker');
  const closeBtn = byId<HTMLButtonElement>('changelog-close');
  const okBtn = byId<HTMLButtonElement>('changelog-ok');

  versionLink.textContent = `v${VERSION}`;
  versionLink.hidden = false;
  kicker.textContent = `Bifrost v${VERSION}`;

  body.replaceChildren(
    ...CHANGELOG.map((entry) =>
      el('article', { class: 'news-entry' },
        el('div', { class: 'news-entry-head' },
          el('strong', {}, `v${entry.version}`),
          el('span', { class: 'eyebrow' }, entry.date)),
        el('p', { class: 'news-summary' }, entry.summary),
        el('ul', { class: 'news-list' }, ...entry.items.map((item) => el('li', {}, item)))),
    ),
  );

  function openChangelog() {
    if (!dialog.open) dialog.showModal();
  }
  function dismissChangelog() {
    writeStorage(SEEN_KEY, VERSION);
    if (dialog.open) dialog.close();
  }

  versionLink.addEventListener('click', openChangelog);
  footerLink.addEventListener('click', openChangelog);
  closeBtn.addEventListener('click', dismissChangelog);
  okBtn.addEventListener('click', dismissChangelog);
  dialog.addEventListener('close', () => writeStorage(SEEN_KEY, VERSION));

  const seen = readStorage(SEEN_KEY);
  if (!seen) {
    // First visit records the current version silently (matches Kvasir).
    writeStorage(SEEN_KEY, VERSION);
  } else if (seen !== VERSION) {
    openChangelog();
  }
}

initTheme();
initMyth();
initChangelog();
selectTab(initial.tab, false, true);
updateRanking(false);
