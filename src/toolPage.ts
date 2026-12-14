import { playbookHost } from './data/playbooks.ts';
import { playbookSection } from './ui/playbooks.ts';
import { resolveToolPilots } from './core/notices.ts';
import { DEFAULT_PROFILE, SUBSCRIPTION_META, rankTools, toolExclusions, useCasePlanRoutes } from './core/scoring.ts';
import type { GitHubSnapshot, SubscriptionId, ToolRecord, UseCase, UserProfile } from './core/types.ts';
import { decodeProfileFragment } from './core/urlState.ts';
import { HARNESSES, PILOT_NOTICES, TOOLS, USE_CASES, getFieldNotesForTool, getGitHubSnapshot, getUseCasesForTool } from './data/index.ts';
import { refreshToolArt, toolArtImage } from './ui/art.ts';
import { badge, byId, CATEGORY_LABELS, descriptionList, el, link, sourceList, support } from './ui/dom.ts';
import { fieldNotesSection } from './ui/fieldNotes.ts';
import { renderFitAxes } from './ui/fitAxis.ts';
import { watchPilotWindows } from './ui/notices.ts';
import { scoreRing } from './ui/scoreRing.ts';
import { demoList, exclusionList, harnessUrl, privacyDetails, snapshotDetails, telemetryBadge } from './ui/tables.ts';
import { initChangelog, initTheme, PROFILE_KEY, readStorage } from './ui/theme.ts';

const PLAN_IDS = Object.keys(SUBSCRIPTION_META) as SubscriptionId[];

function actionLink(label: string, url: string, primary = false): HTMLAnchorElement {
  const anchor = link(label, url);
  anchor.classList.add('button');
  if (primary) anchor.classList.add('primary-button');
  return anchor;
}

function toolHero(tool: ToolRecord, score: number, warning: HTMLElement | null): HTMLElement {
  const demo = tool.demos[0];
  return el('header', { class: 'tool-hero' },
    el('div', { class: 'tool-hero-art verdict-card' },
      toolArtImage(tool, { decoding: 'async', fetchpriority: 'high', width: 1376, height: 768 })),
    el('div', { class: 'tool-hero-copy studio-block' },
      el('h1', {}, tool.name),
      el('p', { class: 'tool-tagline' }, tool.tagline),
      el('div', { class: 'tool-fit section-actions' }, scoreRing(score, `Fit score ${score} of 100 against your profile`),
        el('div', { 'aria-hidden': 'true' },
          el('strong', {}, 'Fit score'), el('p', { class: 'muted' }, 'Against your profile'))),
      warning,
      el('div', { class: 'tool-hero-actions section-actions' },
        actionLink('Official site', tool.homepage),
        tool.repo ? actionLink('GitHub repository', `https://github.com/${tool.repo}`) : null,
        demo ? actionLink(demo.kind === 'docs' ? 'Read the docs' : 'Open official demo', demo.url, true) : null)));
}

function atAGlance(tool: ToolRecord, snapshot: GitHubSnapshot | null): HTMLElement {
  const stars = snapshot?.stars == null ? 'Unverified stars' : `${snapshot.stars.toLocaleString('en')} stars`;
  const latestRelease = snapshot?.latestRelease ?? 'Unverified release';
  return el('section', { class: 'tool-overview', 'aria-labelledby': 'tool-overview-title' },
    el('h2', { id: 'tool-overview-title', class: 'panel-subheading' }, 'At a glance'),
    el('div', { class: 'kpi-strip section-actions' },
      el('article', { class: 'kpi-card evidence-card verdict-best' },
        el('h3', {}, 'Best fit'), el('p', {}, tool.bestFor)),
      el('article', { class: 'kpi-card evidence-card verdict-gap' },
        el('h3', {}, 'Main trade-off'), el('p', {}, tool.keyGap)),
      el('article', { class: 'kpi-card evidence-card' },
        el('h3', {}, 'Privacy posture'), telemetryBadge(tool), el('p', {}, tool.privacy.summary)),
      el('article', { class: 'kpi-card evidence-card' },
        el('h3', {}, 'Vitality'),
        el('p', {}, `${stars} · ${latestRelease} · ${tool.licenseLabel}`),
        snapshot ? el('details', { class: 'cell-disclosure tool-snapshot' },
          el('summary', {}, 'GitHub snapshot'),
          snapshotDetails(snapshot), link('GitHub source', snapshot.sourceUrl)) : null)));
}

function useCaseDetail(tool: ToolRecord, useCase: UseCase): HTMLElement {
  return el('div', { class: 'usecase-detail' },
    el('p', {}, useCase.summary),
    el('h3', { class: 'usecase-plans-title' }, `Plan routes on ${tool.name}`),
    el('ul', { class: 'usecase-plan-routes', 'aria-label': `Plan routes on ${tool.name} for this workflow` },
      ...useCasePlanRoutes(tool, useCase).map(({ plan, route }) =>
        el('li', { class: 'route-label', title: route.summary },
          el('strong', {}, SUBSCRIPTION_META[plan].shortLabel),
          support(route.level, route.tone)))),
    el('div', { class: 'usecase-detail-meta' },
      el('span', {}, 'Verified ', el('time', { datetime: useCase.verifiedAt }, useCase.verifiedAt)),
      ...useCase.evidence.map(({ label, url }) => link(label, url))));
}

function workflowCard(tool: ToolRecord, profile: UserProfile): HTMLElement {
  const useCases = getUseCasesForTool(tool.id);
  const steps = el('ol', { class: 'usecase-steps criteria-grid' });
  const detail = el('div', { hidden: true });
  const options: ReadonlyArray<{ label: string; steps: readonly string[]; useCase?: UseCase }> = [
    { label: 'Typical workflow', steps: tool.workflow },
    ...useCases.map((useCase) => ({ label: useCase.title, steps: useCase.steps, useCase })),
  ];

  function show(index: number) {
    const option = options[index];
    steps.replaceChildren(...option.steps.map((step) => el('li', {}, step)));
    detail.replaceChildren(...(option.useCase ? [useCaseDetail(tool, option.useCase)] : []));
    detail.hidden = !option.useCase;
    chips.forEach((chip, i) => chip.setAttribute('aria-pressed', String(i === index)));
  }

  const chips = useCases.length ? options.map(({ label }, index) => {
    const chip = el('button', { type: 'button', class: 'usecase-chip', 'aria-pressed': 'false' }, label);
    chip.addEventListener('click', () => show(index));
    return chip;
  }) : [];
  // Open the use case from the saved profile when this tool supports it.
  show(Math.max(0, options.findIndex(({ useCase }) => useCase !== undefined && useCase.id === profile.useCase)));

  return el('section', { class: 'usecase-card studio-block' },
    el('h2', {}, 'Typical workflow & demo'),
    chips.length ? el('div', { class: 'usecase-chips', role: 'group', 'aria-label': 'Workflow examples' }, ...chips) : null,
    steps,
    detail,
    demoList(tool),
    tool.labPilot ? el('aside', { class: 'lab-pilot-note evidence-card' },
      el('h3', {}, 'Lab pilot evidence'),
      el('p', {}, tool.labNote ?? 'The BlinkNeuron lab piloted this tool.')) : null);
}

function routeCard(tool: ToolRecord, profile: UserProfile): HTMLElement {
  const harnesses = tool.harnesses.map((id) => {
    const harness = HARNESSES.find((entry) => entry.id === id);
    if (!harness) return badge(id);
    const anchor = link(harness.name, harnessUrl(harness));
    anchor.className = 'harness-pill badge';
    return anchor;
  });

  return el('section', { class: 'tool-section tool-routes studio-block' },
    el('h2', {}, 'Subscription routes & harnesses'),
    el('ul', { class: 'tool-plan-grid audit-routes criteria-grid' }, ...PLAN_IDS.map((id) => {
      const inProfile = profile.subscriptions.includes(id);
      const route = tool.subscriptions[id];
      return el('li', { class: 'tool-plan-card', 'data-selected': inProfile ? 'true' : false },
        el('details', { class: 'cell-disclosure' },
          el('summary', {},
            el('span', { class: 'route-label' },
              el('strong', {}, SUBSCRIPTION_META[id].shortLabel),
              support(route.level, route.tone),
              inProfile ? badge('In your profile', 'cyan') : null)),
          el('p', {}, route.summary),
          route.tosNote ? el('p', { class: 'route-note' }, route.tosNote) : null));
    })),
    el('h3', {}, 'Supported harnesses'),
    harnesses.length
      ? el('div', { class: 'harness-pills verdict-labels' }, ...harnesses)
      : el('p', { class: 'muted' }, 'No harness is listed.'));
}

function auditCard(tool: ToolRecord): HTMLElement {
  const { surfaces, capabilities } = tool;
  return el('section', { class: 'tool-section tool-audit studio-block' },
    el('h2', {}, 'Privacy, surfaces & capabilities'),
    el('div', { class: 'tool-audit-columns criteria-grid' },
      el('div', {},
        el('h3', {}, 'Privacy & transport'),
        privacyDetails(tool)),
      el('div', {},
        el('h3', {}, 'Surfaces & capabilities'),
        el('div', { class: 'tool-capabilities verdict-labels' }, ...([
          ['Web', surfaces.web], ['Desktop', surfaces.desktop],
          ['Terminal', surfaces.terminal], ['Mobile', surfaces.mobile],
          ['Dictation', capabilities.voiceDictation], ['Custom STT', capabilities.customStt],
          ['Browser', capabilities.browserUse], ['Computer use', capabilities.computerUse],
          ['CI & schedules', capabilities.cicdSchedules],
          ['Worktrees & delegation', capabilities.worktreesDelegation],
          ['Session import', capabilities.sessionImport],
        ] as const).map(([label, level]) =>
          el('span', { class: 'route-label' }, label, support(level)))),
        el('details', { class: 'cell-disclosure' },
          el('summary', {}, 'Voice and automation notes'),
          descriptionList([['Voice', capabilities.voiceSummary], ['Automation', capabilities.domainsSummary]])))),
    el('div', { id: 'audit', class: 'tool-sources' },
      el('h3', {}, 'Primary sources'),
      el('p', { class: 'muted' }, 'Verified ', el('time', { datetime: tool.verifiedAt }, tool.verifiedAt)),
      sourceList(tool.sources)));
}

function toolPager(index: number): HTMLElement {
  const previous = TOOLS[index - 1];
  const next = TOOLS[index + 1];
  return el('nav', { class: 'tool-pager section-actions', 'aria-label': 'Tool guide navigation' },
    previous ? el('a', { href: `../${previous.id}/`, rel: 'prev', class: 'button' }, `← ${previous.name}`) : null,
    el('a', { href: '../../', class: 'button' }, `Back to all ${TOOLS.length} tools`),
    next ? el('a', { href: `../${next.id}/`, rel: 'next', class: 'button' }, `${next.name} →`) : null);
}

function renderToolPage(root: HTMLElement, tool: ToolRecord, index: number): void {
  const savedProfile = readStorage(PROFILE_KEY);
  const profile = savedProfile ? decodeProfileFragment(savedProfile).profile : DEFAULT_PROFILE;
  const workflow = USE_CASES.find(({ id }) => id === profile.useCase);
  const reasons = toolExclusions(tool, profile, workflow);
  const verdict = rankTools([tool], { ...profile, category: 'all', onlyOpenSource: false, requirements: [] })[0];
  const snapshot = getGitHubSnapshot(tool.repo);

  root.replaceChildren(
    el('nav', { class: 'tool-breadcrumb section-actions', 'aria-label': 'Breadcrumb' },
      el('a', { href: '../../' }, '← Back to comparison'),
      el('span', { class: 'muted' }, CATEGORY_LABELS[tool.category]),
      tool.labPilot ? badge('Lab pilot') : null),
    toolHero(tool, verdict.score, reasons.length ? el('aside', { class: 'excluded-card' },
      el('strong', {}, 'Your filters exclude this tool. The score shows weighted fit only.'),
      exclusionList(tool, reasons)) : null),
    atAGlance(tool, snapshot),
    ...(tool.id === playbookHost ? [playbookSection()] : []),
    fieldNotesSection(getFieldNotesForTool(tool.id), verdict.axisBreakdown),
    el('div', { class: 'tool-sections studio-controls page-section' },
      el('div', { class: 'studio-layout' },
        workflowCard(tool, profile),
        el('section', { class: 'tool-section tool-profile studio-block' },
          el('h2', {}, 'Fit against your profile'), renderFitAxes(verdict.axisBreakdown),
          el('a', { href: '../../#studio' }, 'Adjust profile in Studio →'))),
      el('div', { class: 'studio-layout' }, routeCard(tool, profile), auditCard(tool))),
    toolPager(index),
  );
}

initTheme(() => refreshToolArt());
initChangelog();

const root = byId('tool-page-root');
const index = TOOLS.findIndex(({ id }) => id === document.body.dataset.toolId);
const tool = TOOLS[index];

if (tool) {
  const notices = PILOT_NOTICES.filter((notice) => notice.pilotOnlyToolIds.includes(tool.id));
  if (notices.length) {
    watchPilotWindows(notices, (now) => renderToolPage(root, resolveToolPilots(tool, notices, now), index));
  } else {
    renderToolPage(root, tool, index);
  }
} else {
  root.replaceChildren(el('h1', {}, 'Tool guide unavailable'), el('a', { href: '../../' }, 'Back to comparison'));
}
