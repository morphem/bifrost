import { DEFAULT_PROFILE, SUBSCRIPTION_META, rankTools } from './core/scoring.ts';
import type { GitHubSnapshot, SubscriptionId, ToolRecord, UserProfile } from './core/types.ts';
import { decodeProfileFragment } from './core/urlState.ts';
import { HARNESSES, TOOLS, getGitHubSnapshot } from './data/index.ts';
import { toolArtFor } from './ui/art.ts';
import { badge, byId, CATEGORY_LABELS, descriptionList, el, link, sourceList, support, svg } from './ui/dom.ts';
import { renderFitAxes } from './ui/fitAxis.ts';
import { demoList, privacyDetails, snapshotDetails, telemetryBadge } from './ui/tables.ts';
import { initChangelog, initTheme, PROFILE_KEY, readStorage } from './ui/theme.ts';

const PLAN_IDS = Object.keys(SUBSCRIPTION_META) as SubscriptionId[];

type Workflow = readonly [string, string, string];

const WORKFLOWS: Readonly<Partial<Record<string, Workflow>>> = {
  paseo: ['Start an agent session on your host.', 'Connect from your phone over LAN or Tailscale.', 'Review the changes in the desktop workspace.'],
  't3-code': ['Start a task in a desktop workspace.', 'Pair your phone with the workspace.', 'Delegate a follow-up task from the thread.'],
  orca: ['Create a worktree in the desktop workspace.', 'Inspect the app with the worktree browser.', 'Pair your phone to follow the session.'],
  herdr: ['Run agents in persistent herdr-core panes across local or SSH hosts.', 'Let agents spawn helpers via hc run --bg and watch blocked states in the sidebar.', 'Open Herdr Mobile over SSH/Tailscale to answer or dictate from your phone.'],
  hapi: ['Start a coding session in the terminal.', 'Open the same session on your phone.', 'Review the project files in the hub.'],
  happy: ['Start a coding session on the host.', 'Connect a phone or web client to encrypted sync.', 'Share the session with your team.'],
  'collie-pwa': ['Start an agent in a Herdr pane.', 'Open the phone app over Tailscale.', 'Send a prompt to the same pane.'],
  conduit: ['Open an OpenCode session on the host.', 'Open Conduit in your phone browser over Tailscale.', 'Select the existing session and send a follow-up.'],
  'hermes-agent': ['Connect a chat channel to the gateway.', 'Send a task in chat.', 'Use the scheduler for a recurring task.'],
  openclaw: ['Connect a chat channel to the Gateway.', 'Send a task from the paired phone.', 'Review the result in the chat channel.'],
  nanoclaw: ['Connect a supported chat channel.', 'Send a task to an agent in its container.', 'Read the result in the chat channel.'],
  'openhands-canvas': ['Choose local or managed execution.', 'Start a coding task from a webhook or schedule.', 'Review the run in Agent Canvas.'],
  zed: ['Open a repository in the desktop editor.', 'Start an external agent in the Threads Sidebar.', 'Use a separate Git worktree for a parallel thread.'],
  opencode: ['Start the agent server.', 'Open the paired web interface.', 'Delegate a follow-up with a configured subagent.'],
  'claude-remote-control': ['Start Remote Control from Claude Code on the host.', 'Open the session in the Claude app or on the web.', 'Send a follow-up to the same local session.'],
};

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
    el('span', { class: 'visually-hidden' }, `Fit score ${score} of 100 against your profile`));
}

function actionLink(label: string, url: string, primary = false): HTMLAnchorElement {
  const anchor = link(label, url);
  anchor.classList.add('button');
  if (primary) anchor.classList.add('primary-button');
  return anchor;
}

function toolHero(tool: ToolRecord, score: number): HTMLElement {
  const demo = tool.demos[0];
  return el('header', { class: 'tool-hero' },
    el('div', { class: 'tool-hero-art verdict-card' },
      el('img', { src: toolArtFor(tool), alt: '', decoding: 'async', fetchpriority: 'high', width: 1376, height: 768 })),
    el('div', { class: 'tool-hero-copy studio-block' },
      el('h1', {}, tool.name),
      el('p', { class: 'tool-tagline' }, tool.tagline),
      el('div', { class: 'tool-fit section-actions' }, scoreRing(score),
        el('div', { 'aria-hidden': 'true' },
          el('strong', {}, 'Fit score'), el('p', { class: 'muted' }, 'Against your profile'))),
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
        el('h3', {}, el('strong', {}, 'Main trade-off')), el('p', {}, tool.keyGap)),
      el('article', { class: 'kpi-card evidence-card' },
        el('h3', {}, 'Privacy posture'), telemetryBadge(tool), el('p', {}, tool.privacy.summary)),
      el('article', { class: 'kpi-card evidence-card' },
        el('h3', {}, 'Vitality'),
        el('p', {}, `${stars} · ${latestRelease} · ${tool.licenseLabel}`),
        snapshot ? el('details', { class: 'cell-disclosure tool-snapshot' },
          el('summary', {}, 'GitHub snapshot'),
          snapshotDetails(snapshot), link('GitHub source', snapshot.sourceUrl)) : null)));
}

function workflowCard(tool: ToolRecord): HTMLElement {
  const steps = WORKFLOWS[tool.id];
  return el('section', { class: 'usecase-card studio-block' },
    el('h2', {}, 'Typical workflow & demo'),
    steps ? el('ol', { class: 'usecase-steps criteria-grid' },
      ...steps.map((step) => el('li', {}, step))) : null,
    demoList(tool),
    tool.labPilot ? el('aside', { class: 'lab-pilot-note evidence-card' },
      el('h3', {}, 'Lab pilot evidence'),
      el('p', {}, tool.labNote ?? 'The BlinkNeuron lab piloted this tool.')) : null);
}

function routeCard(tool: ToolRecord, profile: UserProfile): HTMLElement {
  const harnesses = tool.harnesses.map((id) => {
    const harness = HARNESSES.find((entry) => entry.id === id);
    if (!harness) return badge(id);
    const anchor = link(harness.name, `https://github.com/${harness.repo}`);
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
    el('div', { class: 'tool-sources' },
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
  const verdict = rankTools([tool], { ...profile, category: 'all', onlyOpenSource: false })[0];
  const snapshot = getGitHubSnapshot(tool.repo);

  root.replaceChildren(
    el('nav', { class: 'tool-breadcrumb section-actions', 'aria-label': 'Breadcrumb' },
      el('a', { href: '../../' }, '← Back to comparison'),
      el('span', { class: 'muted' }, CATEGORY_LABELS[tool.category]),
      tool.labPilot ? badge('Lab pilot', 'cyan') : null),
    toolHero(tool, verdict.score),
    atAGlance(tool, snapshot),
    el('div', { class: 'tool-sections studio-controls page-section' },
      el('div', { class: 'studio-layout' },
        workflowCard(tool),
        el('section', { class: 'tool-section tool-profile studio-block' },
          el('h2', {}, 'Fit against your profile'), renderFitAxes(verdict.axisBreakdown),
          el('a', { href: '../../#studio' }, 'Adjust profile in Studio →'))),
      el('div', { class: 'studio-layout' }, routeCard(tool, profile), auditCard(tool))),
    toolPager(index),
  );
}

initTheme();
initChangelog();

const root = byId('tool-page-root');
const index = TOOLS.findIndex(({ id }) => id === document.body.dataset.toolId);
const tool = TOOLS[index];

if (tool) {
  renderToolPage(root, tool, index);
} else {
  root.replaceChildren(el('h1', {}, 'Tool guide unavailable'), el('a', { href: '../../' }, 'Back to comparison'));
}
