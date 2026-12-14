/// <reference types="vite/client" />

import {
  AUTH_STATUS_LABELS,
  DEFAULT_COMPARE_IDS,
  DEFAULT_HARNESS_STATES,
  HARNESS_PRESETS,
  HARNESS_PROVIDERS,
  HARNESS_PROVIDER_IDS,
  HARNESS_PROVIDER_META,
  HARNESS_REQUIREMENTS,
  HARNESS_REQUIREMENT_IDS,
  classifyHarnessHash,
  decodeHarnessFragment,
  encodeHarnessFragment,
  evaluateHarnesses,
  isSanctionedAuth,
  isUsableAuth,
  matchHarnessPreset,
} from './core/harnessFilter.ts';
import { comparisonIds } from './core/comparison.ts';
import type { EvaluatedHarness } from './core/harnessFilter.ts';
import { resolveHarnessPilots } from './core/notices.ts';
import type {
  HarnessFilterState,
  HarnessProfileMode,
  HarnessProviderId,
  HarnessRequirementId,
} from './core/types.ts';
import { HARNESS_COMPARE, HARNESS_VERIFIED_AT, HARNESS_WORKFLOWS, PILOT_NOTICES, TOOLS } from './data/index.ts';
import { badge, byId, el, link, sourceList } from './ui/dom.ts';
import { playbookIndex } from './ui/playbookIndex.ts';
import { playbookWorkflow } from './data/playbooks.ts';
import { mountComparison } from './ui/comparison.ts';
import { renderSideBySideComparator } from './ui/harnessCompareSideBySide.ts';
import { HARNESS_TABS, renderHarnessPanel } from './ui/harnessesTables.ts';
import type { HarnessTab } from './ui/harnessesTables.ts';
import { renderPilotNotices, watchPilotWindows } from './ui/notices.ts';
import { initChangelog, initMyth, initTheme, readStorage, writeStorage } from './ui/theme.ts';

const HARNESS_PROFILE_KEY = 'bifrost.harnesses.profile';

byId('data-freshness').textContent = `Verified ${HARNESS_VERIFIED_AT}`;

const KNOWN_HARNESS_IDS = new Set(HARNESS_COMPARE.map((h) => h.id));

function sanitizeCompareIds(ids: readonly string[] | null): string[] {
  const valid = (ids ?? []).filter((id) => KNOWN_HARNESS_IDS.has(id));
  if (valid.length >= 2) return valid.slice(0, 4);
  return [...DEFAULT_COMPARE_IDS];
}

function stateFromLocation() {
  const hash = location.hash;
  const params = new URLSearchParams(hash.slice(1));
  const shortlist = params.has('cmp') && [...params.keys()].every((key) => key === 'cmp' || key === 'diff');
  const decoded = decodeHarnessFragment(hash.includes('=') && !shortlist ? hash : readStorage(HARNESS_PROFILE_KEY) ?? '');
  if (shortlist) {
    decoded.compareIds = comparisonIds(params, (id) => KNOWN_HARNESS_IDS.has(id)) ?? decoded.compareIds;
    if (params.has('diff')) decoded.onlyDifferences = params.get('diff') === '1';
  }
  const panelFromAnchor = /^#panel-(.+)$/.exec(hash)?.[1];
  const candidate = panelFromAnchor ?? decoded.tab;
  const tab = HARNESS_TABS.some(([id]) => id === candidate) ? candidate as HarnessTab : 'auth';
  return { state: decoded.state, tab, compareIds: sanitizeCompareIds(decoded.compareIds), onlyDifferences: decoded.onlyDifferences };
}

const initial = stateFromLocation();
let state: HarnessFilterState = initial.state;
let activeTab: HarnessTab = initial.tab;
let compareIds: string[] = initial.compareIds;
let onlyDifferences = initial.onlyDifferences;
let activeWorkflowId: string = HARNESS_WORKFLOWS[0]?.id ?? '';
let matrixMatchedOnly = false;
let harnesses = HARNESS_COMPARE;

function renderSideBySide() {
  const root = byId('harness-compare-root');
  mountComparison(root, renderSideBySideComparator({
    allHarnesses: harnesses,
    selectedIds: compareIds,
    mode: state.mode,
    onlyDifferences,
    tools: TOOLS,
    onChangeSelected(nextIds) {
      compareIds = sanitizeCompareIds(nextIds);
      persistHash();
      renderSideBySide();
      syncCompareButtons();
    },
    onToggleDifferences(next) {
      onlyDifferences = next;
      persistHash();
      renderSideBySide();
    },
    onShare(fallbackInput) {
      void copyShareUrl('Side-by-side comparison link copied.', fallbackInput);
    },
  }), compareIds.length);
}

function renderWorkflows() {
  const root = byId('harness-workflows-root');
  const current = HARNESS_WORKFLOWS.find(({ id }) => id === activeWorkflowId) ?? HARNESS_WORKFLOWS[0];
  if (!current) return;

  const selector = el('div', { class: 'workflow-selector', role: 'radiogroup', 'aria-label': 'Featured harness workflows' },
    ...HARNESS_WORKFLOWS.map((wf) => {
      const input = el('input', {
        type: 'radio',
        class: 'choice-input',
        name: 'featured-workflow',
        value: wf.id,
        checked: wf.id === current.id,
      });
      input.addEventListener('change', () => {
        if (!input.checked) return;
        activeWorkflowId = wf.id;
        renderWorkflows();
      });
      return el('label', { class: 'plan-chip workflow-pill' },
        input,
        el('span', {}, wf.shortLabel));
    }));

  const preset = HARNESS_PRESETS.find(({ id }) => id === current.presetId);
  const presetResult = preset ? evaluateHarnesses(harnesses, preset.state) : null;
  const excludedById = new Map(presetResult?.excluded.map((item) => [item.harness.id, item.reasons]) ?? []);
  const nameById = new Map(harnesses.map((h) => [h.id, h.name]));
  const namedIds = [...new Set(current.paths.flatMap(({ harnessIds }) => harnessIds))];
  const namedExcluded = namedIds.filter((id) => excludedById.has(id));

  const applyButton = el('button', { type: 'button', class: 'button primary-button' }, 'Load this profile in Finder ↓');
  applyButton.addEventListener('click', () => {
    if (preset) {
      state = structuredClone(preset.state);
      commitState();
    }
    byId('harness-verdicts').scrollIntoView({ behavior: 'smooth', block: 'start' });
    announce(`Loaded ${current.shortLabel} filter.`);
  });

  const presetNote = preset && presetResult
    ? el('p', { class: 'workflow-preset-note' },
      `The ${preset.label} filter matches ${presetResult.matched.length} of ${harnesses.length} harnesses. `,
      namedExcluded.length
        ? `It excludes ${namedExcluded.length} of the ${namedIds.length} harnesses that this guide names. Each path card shows the reasons.`
        : `It includes all ${namedIds.length} harnesses that this guide names.`,
      preset.state.providers.length > 1 ? ' A harness matches when it has a route for at least one selected provider.' : '')
    : null;

  function comparePathButton(harnessIds: readonly string[], stack: string): HTMLButtonElement | null {
    if (harnessIds.length < 2 || harnessIds.length > 4) return null;
    const button = el('button', { type: 'button', class: 'button workflow-compare-btn' }, 'Compare this path ↑');
    button.addEventListener('click', () => {
      compareIds = sanitizeCompareIds(harnessIds);
      persistHash();
      renderSideBySide();
      syncCompareButtons();
      byId('harness-compare').scrollIntoView({ behavior: 'smooth', block: 'start' });
      announce(`Comparing ${stack} side by side.`);
    });
    return button;
  }

  const pathsGrid = el('div', { class: 'workflow-paths-grid' },
    ...current.paths.map((item) => {
      const excluded = item.harnessIds.filter((id) => excludedById.has(id));
      return el('article', { class: 'workflow-path-card', 'data-tone': item.tone },
        el('header', { class: 'workflow-path-head' },
          el('span', { class: 'eyebrow' }, item.label),
          badge(item.badge, item.tone)),
        el('h4', {}, item.stack),
        el('p', { class: 'workflow-path-summary' }, item.summary),
        el('p', { class: 'workflow-path-caveat' }, el('strong', {}, 'Caveat: '), item.caveat),
        excluded.length && preset
          ? el('div', { class: 'workflow-path-exclusions' },
            el('p', {}, badge('Outside the preset filter', 'violet'), ` The ${preset.label} filter excludes:`),
            el('ul', {}, ...excluded.map((id) =>
              el('li', {}, el('strong', {}, `${nameById.get(id) ?? id}: `), excludedById.get(id)!.join(' ')))))
          : null,
        comparePathButton(item.harnessIds, item.stack));
    }));

  const card = el('div', { class: 'studio-block workflow-stage' },
    el('header', { class: 'workflow-stage-head' },
      el('div', {},
        el('p', { class: 'eyebrow' }, current.eyebrow),
        el('h3', {}, current.title),
        el('p', { class: 'muted' }, current.summary),
        el('p', { class: 'muted' }, 'Verified ', el('time', { datetime: current.verifiedAt }, current.verifiedAt))),
      applyButton),
    presetNote,
    pathsGrid,
    current.id === playbookWorkflow ? playbookIndex('../') : null,
    el('aside', { class: 'workflow-audit-note' },
      el('strong', {}, 'Compliance & audit note: '),
      current.auditNote),
    el('details', { class: 'cell-disclosure workflow-sources' },
      el('summary', {}, `Verified primary sources (${current.sources.length})`),
      sourceList(current.sources)));

  root.replaceChildren(selector, card);
}

const statusEl = byId('status');
const shareFallback = byId<HTMLInputElement>('share-fallback');
let statusTimer = 0;

function announce(message: string) {
  window.clearTimeout(statusTimer);
  statusEl.textContent = message;
  statusTimer = window.setTimeout(() => { statusEl.textContent = ''; }, 4000);
}

const modeInputs: Record<HarnessProfileMode, HTMLInputElement> = {
  organization: el('input', { type: 'radio', class: 'choice-input', name: 'harness-mode', value: 'organization' }),
  individual: el('input', { type: 'radio', class: 'choice-input', name: 'harness-mode', value: 'individual' }),
};

function switchMode(mode: HarnessProfileMode) {
  if (state.mode === mode) return;
  state = structuredClone(DEFAULT_HARNESS_STATES[mode]);
  commitState();
}

modeInputs.organization.addEventListener('change', () => {
  if (modeInputs.organization.checked) switchMode('organization');
});
modeInputs.individual.addEventListener('change', () => {
  if (modeInputs.individual.checked) switchMode('individual');
});

const presetStatus = el('span', { class: 'preset-status' });
const presetButtons = HARNESS_PRESETS.map((preset) => {
  const button = el('button', {
    type: 'button',
    class: 'preset-button',
    'aria-pressed': 'false',
    title: preset.description,
  }, preset.label);
  button.addEventListener('click', () => {
    state = structuredClone(preset.state);
    commitState();
  });
  return { preset, button };
});

const providerControls = HARNESS_PROVIDERS.map((meta) => {
  const input = el('input', { type: 'checkbox', class: 'choice-input', name: 'harness-provider', value: meta.id });
  const count = el('small', { class: 'plan-count' });
  const label = el('label', { class: 'plan-chip', title: `${meta.label} (${meta.hint})` },
    input,
    el('span', {}, meta.shortLabel),
    el('span', { class: 'visually-hidden' }, ` (${meta.hint})`),
    count);
  input.addEventListener('change', () => {
    const selected = new Set<HarnessProviderId>(state.providers);
    if (input.checked) selected.add(meta.id);
    else selected.delete(meta.id);
    state.providers = HARNESS_PROVIDER_IDS.filter((id) => selected.has(id));
    commitState();
  });
  return { meta, input, count, label };
});

const subscriptionControls = providerControls.filter(({ meta }) => meta.group === 'subscription');
const enterpriseControls = providerControls.filter(({ meta }) => meta.group === 'enterprise');

const sanctionedToggle = el('input', { type: 'checkbox', role: 'switch' });
sanctionedToggle.addEventListener('change', () => {
  state.sanctionedOnly = sanctionedToggle.checked;
  commitState();
});

const requirementControls = HARNESS_REQUIREMENTS.map((meta) => {
  const input = el('input', { type: 'checkbox', class: 'choice-input', name: 'harness-req', value: meta.id });
  const label = el('label', { class: 'plan-chip req-chip', title: meta.description },
    input,
    el('span', {}, meta.label));
  input.addEventListener('change', () => {
    const selected = new Set<HarnessRequirementId>(state.requirements);
    if (input.checked) selected.add(meta.id);
    else selected.delete(meta.id);
    state.requirements = HARNESS_REQUIREMENT_IDS.filter((id) => selected.has(id));
    commitState();
  });
  return { meta, input, label };
});

const providerCountLabel = el('span', { class: 'plan-heading-count' });
const reqCountLabel = el('span', { class: 'plan-heading-count' });

byId('harness-controls').append(
  el('section', { class: 'studio-block harness-mode-block', 'aria-labelledby': 'mode-title' },
    el('fieldset', { class: 'control-group' },
      el('legend', { id: 'mode-title', class: 'control-title' },
        el('span', { class: 'step-num' }, '01'), 'Operating profile'),
      el('div', { class: 'mode-radio-grid' },
        el('label', { class: 'mode-card' },
          modeInputs.organization,
          el('strong', {}, 'Organization'),
          el('span', {}, 'Corporate seats (GitHub Copilot Enterprise, Bedrock, Vertex, Foundry). Enforces sanctioned OAuth & audit posture.')),
        el('label', { class: 'mode-card' },
          modeInputs.individual,
          el('strong', {}, 'Individual'),
          el('span', {}, 'Personal coding on your own machine across consumer subscriptions, API keys, and local models.'))),
      el('div', { class: 'control-title-row preset-row-head' },
        el('span', { class: 'plan-sublabel' }, 'Quick scenarios for this profile'),
        presetStatus),
      el('div', { class: 'preset-list' }, ...presetButtons.map(({ button }) => button)))),
  el('div', { class: 'studio-controls-row harness-filter-row' },
    el('section', { class: 'studio-block', 'aria-labelledby': 'providers-title' },
      el('fieldset', { class: 'control-group' },
        el('legend', { id: 'providers-title', class: 'control-title' },
          el('span', { class: 'step-num' }, '02'), 'Model providers & seats ', providerCountLabel),
        el('p', { class: 'plan-sublabel' }, 'Subscriptions & seat logins'),
        el('div', { class: 'plan-list' }, ...subscriptionControls.map(({ label }) => label)),
        el('p', { class: 'plan-sublabel' }, 'Enterprise clouds, gateways & local models'),
        el('div', { class: 'plan-list' }, ...enterpriseControls.map(({ label }) => label)),
        el('label', { class: 'switch-label sanctioned-switch' },
          sanctionedToggle,
          el('span', {},
            el('strong', {}, 'Sanctioned auth only'),
            ' — exclude harnesses that impersonate another OAuth client ID or rely on unofficial token workarounds.')))),
    el('section', { class: 'studio-block', 'aria-labelledby': 'reqs-title' },
      el('fieldset', { class: 'control-group' },
        el('legend', { id: 'reqs-title', class: 'control-title' },
          el('span', { class: 'step-num' }, '03'), 'Hard requirements ', reqCountLabel),
        el('p', { class: 'control-note' }, 'Every selected requirement filters out harnesses that do not meet it and lists why below.'),
        el('div', { class: 'plan-list req-list' }, ...requirementControls.map(({ label }) => label))))));

const harnessSummary = byId('harness-summary');
const harnessModeBadge = byId('harness-mode-badge');
const harnessCards = byId('harness-cards');
const excludedDetails = byId<HTMLDetailsElement>('excluded-harnesses');
const excludedSummary = byId('excluded-summary');
const excludedList = byId('excluded-list');
const matrixMatchedCheckbox = byId<HTMLInputElement>('matrix-matched-only');

const tabList = byId('comparison-tabs');
const panelContainer = byId('comparison-panels');

const tabElements = HARNESS_TABS.map(([id, label]) => {
  const button = el('button', {
    type: 'button',
    class: 'tab',
    role: 'tab',
    id: `tab-${id}`,
    'aria-selected': 'false',
    tabindex: -1,
  }, label);
  const panel = el('section', {
    role: 'tabpanel',
    id: `panel-${id}`,
    class: 'comparison-panel',
    'aria-labelledby': `tab-${id}`,
    hidden: 'until-found',
  });
  button.addEventListener('click', () => selectTab(id, false));
  panel.addEventListener('beforematch', () => selectTab(id, false));
  tabList.append(button);
  panelContainer.append(panel);
  return { id, button, panel };
});

tabList.addEventListener('keydown', (event) => {
  const index = tabElements.findIndex(({ button }) => button === document.activeElement);
  if (index < 0) return;
  const move: Record<string, number> = {
    ArrowLeft: (index - 1 + tabElements.length) % tabElements.length,
    ArrowRight: (index + 1) % tabElements.length,
    Home: 0,
    End: tabElements.length - 1,
  };
  if (!(event.key in move)) return;
  event.preventDefault();
  const next = tabElements[move[event.key]];
  selectTab(next.id, true);
});

function syncTabVisuals() {
  for (const { id, button, panel } of tabElements) {
    const selected = id === activeTab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (selected) {
      panel.hidden = false;
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', 'until-found');
    }
  }
}

function selectTab(next: HarnessTab, focusTab: boolean) {
  activeTab = next;
  syncTabVisuals();
  const target = tabElements.find(({ id }) => id === next);
  if (target) {
    if (tabList.scrollWidth > tabList.clientWidth) {
      const targetLeft = target.button.offsetLeft - tabList.clientWidth / 2 + target.button.clientWidth / 2;
      tabList.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    if (focusTab) target.button.focus({ preventScroll: true });
  }
  persistHash();
}

const WINDOWS_PILL: Record<string, { label: string; tone: 'cyan' | 'amber' | 'dim' }> = {
  native: { label: 'Windows native', tone: 'cyan' },
  partial: { label: 'Windows partial', tone: 'amber' },
  wsl: { label: 'WSL on Windows', tone: 'amber' },
  unverified: { label: 'Windows unverified', tone: 'dim' },
};

function relatedGuides(id: string) {
  const related = TOOLS.filter((tool) => tool.harnesses.includes(id));
  return related.length ? el('details', { class: 'cell-disclosure' },
    el('summary', {}, `Tool guides (${related.length})`),
    el('div', { class: 'bridge-links' }, ...related.map((tool) =>
      el('a', { class: 'bridge-chip', href: `../tools/${tool.id}/` }, tool.name)))) : null;
}

function revealEntry() {
  const id = location.hash.slice(1);
  if (!id.startsWith('entry-')) return;
  const card = document.getElementById(id);
  if (!card) return;
  if (excludedDetails.contains(card)) excludedDetails.open = true;
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
  card.scrollIntoView({ block: 'start' });
}

function renderHarnessCard(item: EvaluatedHarness, index: number): HTMLElement {
  const { harness, fitLabel, fitTone, bestRoute, matchedProviders } = item;
  const primaryUrl = harness.repo ? `https://github.com/${harness.repo}` : harness.homepage;
  const controlPlanesCount = TOOLS.filter((tool) => tool.category === 'control-plane' && tool.harnesses.includes(harness.id)).length;
  const win = WINDOWS_PILL[harness.enterprise.windowsSupport];

  const routeLine = bestRoute
    ? `${HARNESS_PROVIDER_META[bestRoute.provider].shortLabel}: ${AUTH_STATUS_LABELS[bestRoute.route.status]} — ${bestRoute.route.summary}`
    : harness.enterprise.summary;

  const pills = el('div', { class: 'harness-pill-row' },
    badge(win.label, win.tone),
    harness.agentic.osSandbox === 'yes' ? badge('OS sandbox', 'cyan') : badge('No OS sandbox', 'dim'),
    harness.surfaces.acpServer === 'yes' ? badge('Native ACP', 'sky') : harness.surfaces.acpServer === 'partial' ? badge('ACP adapter', 'dim') : null,
    harness.surfaces.acpClient === 'yes' ? badge('Cross-harness ACP', 'sky') : null,
    harness.privacy.telemetryDefault === 'none' || harness.privacy.telemetryDefault === 'opt-in'
      ? badge('Telemetry off', 'cyan')
      : harness.privacy.telemetryDefault === 'on'
        ? badge('Telemetry on', 'amber')
        : null);

  const inCompare = compareIds.includes(harness.id);
  const compareBtn = el('button', {
    type: 'button',
    class: 'card-compare-btn',
    'data-harness-id': harness.id,
    'data-harness-name': harness.name,
    'aria-pressed': String(inCompare),
    disabled: !inCompare && compareIds.length >= 4,
    title: inCompare
      ? `Remove ${harness.name} from side-by-side comparison`
      : compareIds.length >= 4
        ? 'Side-by-side comparison holds up to 4 harnesses'
        : `Add ${harness.name} to side-by-side comparison`,
  }, inCompare ? '✓ In compare' : '+ Compare');
  compareBtn.addEventListener('click', () => {
    const currentlyIn = compareIds.includes(harness.id);
    if (currentlyIn) {
      if (compareIds.length <= 2) {
        announce('Keep at least 2 harnesses in the side-by-side table.');
        return;
      }
      compareIds = compareIds.filter((id) => id !== harness.id);
    } else if (compareIds.length < 4) {
      compareIds = [...compareIds, harness.id];
    }
    persistHash();
    renderSideBySide();
    syncCompareButtons();
    announce(currentlyIn ? `Removed ${harness.name} from comparison.` : `Added ${harness.name} to side-by-side comparison.`);
  });

  return el('article', { id: 'entry-' + harness.id, class: 'verdict-card harness-card', 'data-tone': fitTone },
    el('div', { class: 'verdict-content harness-card-content' },
      el('header', { class: 'verdict-heading' },
        el('div', {},
          el('div', { class: 'verdict-labels' },
            el('span', { class: 'eyebrow' }, `#${index + 1}`),
            badge(fitLabel, fitTone)),
          el('h3', {}, link(harness.name, primaryUrl))),
        harness.benchmark.aaLunaScore !== null
          ? el('div', { class: 'bench-chip', title: 'Artificial Analysis Coding Agent Index v2.1 on GPT-6 Luna · Max' },
            el('strong', {}, harness.benchmark.aaLunaScore.toFixed(1)),
            el('small', {}, 'AA Luna'))
          : null),
      el('p', { class: 'harness-tagline' }, harness.tagline),
      el('p', { class: 'verdict-best' }, el('strong', {}, 'Auth & fit'), routeLine),
      el('p', { class: 'verdict-best' }, el('strong', {}, 'Best for'), harness.bestFor),
      el('p', { class: 'verdict-gap' }, el('strong', {}, 'Key gap'), harness.keyGap),
      pills,
      relatedGuides(harness.id),
      el('footer', { class: 'verdict-footer' },
        compareBtn,
        el('span', {}, state.providers.length > 0
          ? `${matchedProviders.length}/${state.providers.length} routes · ${controlPlanesCount} planes`
          : `${harness.license} · ${controlPlanesCount} planes`),
        link('Docs ↗', primaryUrl))));
}

function syncCompareButtons() {
  const buttons = harnessCards.querySelectorAll<HTMLButtonElement>('.card-compare-btn[data-harness-id]');
  for (const btn of buttons) {
    const id = btn.dataset.harnessId ?? '';
    const name = btn.dataset.harnessName ?? id;
    const inCompare = compareIds.includes(id);
    btn.setAttribute('aria-pressed', String(inCompare));
    btn.disabled = !inCompare && compareIds.length >= 4;
    btn.title = inCompare
      ? `Remove ${name} from side-by-side comparison`
      : compareIds.length >= 4
        ? 'Side-by-side comparison holds up to 4 harnesses'
        : `Add ${name} to side-by-side comparison`;
    btn.textContent = inCompare ? '✓ In compare' : '+ Compare';
  }
}

function syncControls() {
  modeInputs.organization.checked = state.mode === 'organization';
  modeInputs.individual.checked = state.mode === 'individual';
  sanctionedToggle.checked = state.sanctionedOnly;

  const matchedPreset = matchHarnessPreset(state);
  presetStatus.textContent = matchedPreset ? `Active: ${matchedPreset.label}` : 'Custom filter';
  presetStatus.dataset.state = matchedPreset ? 'matched' : 'custom';

  for (const { preset, button } of presetButtons) {
    button.hidden = preset.mode !== state.mode;
    button.setAttribute('aria-pressed', String(matchedPreset?.id === preset.id));
  }

  providerCountLabel.textContent = state.providers.length > 0
    ? `${state.providers.length}/${HARNESS_PROVIDER_IDS.length} selected`
    : 'Any provider';

  for (const { meta, input, count } of providerControls) {
    input.checked = state.providers.includes(meta.id);
    const usable = harnesses.filter((h) => {
      const status = h.providers[meta.id].status;
      return state.sanctionedOnly ? isSanctionedAuth(status) : isUsableAuth(status);
    }).length;
    count.textContent = `${usable}/${HARNESS_COMPARE.length}`;
    count.title = `${usable} of ${HARNESS_COMPARE.length} harnesses support ${meta.label}${state.sanctionedOnly ? ' via sanctioned routes' : ''}`;
  }

  reqCountLabel.textContent = state.requirements.length > 0
    ? `${state.requirements.length} active`
    : 'None';
  for (const { meta, input } of requirementControls) {
    input.checked = state.requirements.includes(meta.id);
  }
}

function renderAll() {
  syncControls();
  const evaluation = evaluateHarnesses(harnesses, state);
  const matchedIds = new Set(evaluation.matched.map(({ harness }) => harness.id));

  harnessModeBadge.textContent = state.mode === 'organization'
    ? (state.sanctionedOnly ? 'Organization · Sanctioned auth' : 'Organization · All routes')
    : 'Individual · Open choice';

  if (evaluation.matched.length === 0) {
    harnessSummary.textContent = `0 of ${HARNESS_COMPARE.length} harnesses match every active filter. Relax one requirement or switch off Sanctioned auth only to inspect blocked routes.`;
    harnessCards.replaceChildren(
      el('div', { class: 'empty-verdict' },
        el('p', {}, 'No harness matches every active requirement simultaneously.'),
        el('button', { type: 'button', class: 'button', id: 'clear-reqs-btn' }, 'Clear hard requirements')));
    document.getElementById('clear-reqs-btn')?.addEventListener('click', () => {
      state.requirements = [];
      commitState();
    });
  } else {
    const providerPhrase = state.providers.length > 0
      ? ` for ${state.providers.map((id) => HARNESS_PROVIDER_META[id].shortLabel).join(' / ')}`
      : '';
    harnessSummary.textContent = `${evaluation.matched.length} of ${HARNESS_COMPARE.length} harnesses match${providerPhrase}${state.sanctionedOnly ? ' under sanctioned auth rules' : ''}.`;
    harnessCards.replaceChildren(...evaluation.matched.map((item, index) => renderHarnessCard(item, index)));
  }

  if (evaluation.excluded.length > 0) {
    excludedDetails.hidden = false;
    excludedSummary.textContent = `Excluded by current filters (${evaluation.excluded.length} harnesses) — inspect why`;
    excludedList.replaceChildren(...evaluation.excluded.map(({ harness, reasons }) =>
      el('article', { id: 'entry-' + harness.id, class: 'excluded-card' },
        el('header', {},
          el('strong', {}, harness.name),
          badge(harness.license, 'dim')),
        el('ul', {}, ...reasons.map((reason) => el('li', {}, reason))), relatedGuides(harness.id))));
  } else {
    excludedDetails.hidden = true;
    excludedList.replaceChildren();
  }

  const visibleHarnesses = matrixMatchedOnly
    ? harnesses.filter((h) => matchedIds.has(h.id))
    : harnesses;

  for (const { id, panel } of tabElements) {
    panel.replaceChildren(renderHarnessPanel(id, {
      harnesses: visibleHarnesses,
      matchedIds,
      mode: state.mode,
      tools: TOOLS,
    }));
  }
  syncTabVisuals();
}

function persistHash() {
  const fragment = encodeHarnessFragment(state, activeTab, compareIds, onlyDifferences);
  writeStorage(HARNESS_PROFILE_KEY, fragment);
  if (location.hash !== fragment) {
    history.replaceState(null, '', fragment);
  }
}

function commitState() {
  persistHash();
  renderSideBySide();
  renderAll();
}

async function copyShareUrl(successMessage: string, fallbackEl: HTMLInputElement = shareFallback) {
  const url = `${location.origin}${location.pathname}${encodeHarnessFragment(state, activeTab, compareIds, onlyDifferences)}`;
  shareFallback.hidden = true;
  const sbsFallback = document.getElementById('sbs-share-fallback');
  if (sbsFallback instanceof HTMLInputElement) sbsFallback.hidden = true;
  try {
    await navigator.clipboard.writeText(url);
    announce(successMessage);
  } catch {
    fallbackEl.value = url;
    fallbackEl.hidden = false;
    fallbackEl.focus({ preventScroll: true });
    fallbackEl.select();
    announce('Copy the link from the box below.');
  }
}

matrixMatchedCheckbox.addEventListener('change', () => {
  matrixMatchedOnly = matrixMatchedCheckbox.checked;
  renderAll();
});

byId('reset-harnesses').addEventListener('click', () => {
  state = structuredClone(DEFAULT_HARNESS_STATES[state.mode]);
  commitState();
  announce('Filters reset for this profile.');
});

byId('share-harnesses').addEventListener('click', () => {
  void copyShareUrl('Shareable filter link copied.', shareFallback);
});

window.addEventListener('hashchange', () => {
  const action = classifyHarnessHash(location.hash);
  if (action.kind === 'anchor') return revealEntry();
  if (action.kind === 'tab') {
    if (HARNESS_TABS.some(([id]) => id === action.tab)) {
      activeTab = action.tab as HarnessTab;
      syncTabVisuals();
    }
    return;
  }
  const next = stateFromLocation();
  state = next.state;
  activeTab = next.tab;
  compareIds = next.compareIds;
  onlyDifferences = next.onlyDifferences;
  renderSideBySide();
  renderAll();
  if (new URLSearchParams(location.hash.slice(1)).has('cmp')) byId('harness-compare').scrollIntoView();
});

initTheme();
initMyth();
initChangelog();
watchPilotWindows(PILOT_NOTICES, (now) => {
  harnesses = HARNESS_COMPARE.map((harness) => resolveHarnessPilots(harness, PILOT_NOTICES, now));
  renderPilotNotices(byId('terms-notices'), PILOT_NOTICES, now, 'harness-comparison', 'See provider sign-in →', () => {
    selectTab('auth', true);
    byId('harness-comparison').scrollIntoView();
  });
  renderWorkflows();
  renderSideBySide();
  renderAll();
});
if (new URLSearchParams(location.hash.slice(1)).has('cmp')) {
  requestAnimationFrame(() => byId('harness-compare').scrollIntoView());
}
revealEntry();
