import type { SemanticTone } from '../core/types.ts';
import { el, svg } from './dom.ts';

interface Scene {
  step: string;
  label: string;
  badge: string;
  caption: string;
  render: () => HTMLElement;
}

const ADVANCE_MS = 3800;

const chip = (label: string, tone: SemanticTone = 'dim') =>
  el('span', { class: 'cockpit-chip', 'data-tone': tone }, label);

const dot = (tone: SemanticTone) =>
  el('span', { class: 'cockpit-dot', 'data-tone': tone, 'aria-hidden': 'true' });

const bar = (tone: SemanticTone, target: '82' | '94' | '100' | '92', delay: '1' | '2' | '3' | '4') =>
  el('span', {
    class: 'cockpit-bar',
    'data-tone': tone,
    'data-target': target,
    'data-delay': delay,
    'aria-hidden': 'true',
  }, el('span', { class: 'cockpit-bar-fill' }));

function agentTile(
  role: string,
  provider: string,
  task: string,
  status: string,
  tone: SemanticTone,
  target: '82' | '94' | '100',
  delay: '1' | '2' | '3' | '4',
): HTMLElement {
  return el('div', { class: 'agent-tile', 'data-tone': tone, 'data-delay': delay },
    el('div', { class: 'agent-tile-head' },
      el('span', { class: 'agent-role' }, dot(tone), el('strong', {}, role)),
      chip(provider, tone)),
    el('p', { class: 'agent-task' }, task),
    bar(tone, target, delay),
    el('p', { class: 'agent-status', 'data-tone': tone }, status));
}

function signalBus(): SVGSVGElement {
  const root = svg('svg', {
    class: 'cockpit-bus',
    viewBox: '0 0 640 28',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  root.append(
    svg('line', { class: 'bus-track', x1: 24, y1: 14, x2: 616, y2: 14 }),
    svg('line', { class: 'bus-pulse bus-pulse-a', x1: 24, y1: 14, x2: 616, y2: 14 }),
    svg('line', { class: 'bus-pulse bus-pulse-b', x1: 24, y1: 14, x2: 616, y2: 14 }),
    svg('circle', { class: 'bus-node', 'data-tone': 'cyan', cx: 80, cy: 14, r: 4 }),
    svg('circle', { class: 'bus-node', 'data-tone': 'sky', cx: 240, cy: 14, r: 4 }),
    svg('circle', { class: 'bus-node', 'data-tone': 'cyan', cx: 400, cy: 14, r: 4 }),
    svg('circle', { class: 'bus-node', 'data-tone': 'amber', cx: 560, cy: 14, r: 4 }),
  );
  return root;
}

function uiMock(liveLabel: string, highlightCta: boolean): HTMLElement {
  return el('div', { class: 'ui-mock', 'data-highlight': String(highlightCta) },
    el('div', { class: 'ui-mock-top' },
      el('span', { class: 'ui-mock-dots', 'aria-hidden': 'true' }),
      el('span', { class: 'ui-mock-url' }, liveLabel)),
    el('div', { class: 'ui-mock-body' },
      el('div', { class: 'ui-mock-cards' },
        el('span', { class: 'ui-mock-metric', 'data-tone': 'cyan' },
          el('small', {}, 'Conversion'), el('strong', {}, '+18%')),
        el('span', { class: 'ui-mock-metric', 'data-tone': 'sky' },
          el('small', {}, 'Checks'), el('strong', {}, 'All green'))),
      el('div', { class: 'ui-mock-cta-row' },
        el('span', { class: 'ui-mock-cta', 'data-tone': 'cyan' }, highlightCta ? 'Apple Pay · Express' : 'Continue to pay'),
        el('span', { class: 'ui-mock-pill' }, highlightCta ? 'Verified' : 'Preview')),
      el('span', { class: 'ui-mock-scan', 'aria-hidden': 'true' })));
}

function voiceWave(): HTMLElement {
  const bars = ['1', '2', '3', '4', '5', '6', '7'].map((n) =>
    el('span', { class: 'voice-bar', 'data-bar': n }));
  return el('span', { class: 'voice-wave', 'aria-hidden': 'true' }, ...bars);
}

const SCENES: readonly Scene[] = [
  {
    step: '01',
    label: 'Parallel build',
    badge: '4 agents active',
    caption: 'Kick off one product feature and fan out four parallel agents — frontend, backend, tests, and UX polish build side by side.',
    render: () => el('div', { class: 'scene-parallel' },
      el('div', { class: 'cockpit-bus-row' },
        chip('Claude · active', 'cyan'),
        chip('OpenAI · delegated', 'sky'),
        chip('Antigravity · interactive', 'amber'),
        signalBus()),
      el('div', { class: 'agent-grid' },
        agentTile('Frontend', 'Claude', 'Checkout screen & responsive product cards', 'UI live in preview · 94%', 'cyan', '94', '1'),
        agentTile('Backend', 'OpenAI', 'Payments flow & instant order webhooks', 'Endpoints verified · 82%', 'sky', '82', '2'),
        agentTile('Tests', 'OpenAI', 'End-to-end mobile and desktop user journeys', '18 / 18 flows green · 100%', 'cyan', '100', '3'),
        agentTile('UX Review', 'Claude', 'Accessibility contrast & empty-state audit', 'Ready to ship · 94%', 'amber', '94', '4'))),
  },
  {
    step: '02',
    label: 'Multi-project',
    badge: '3 workspaces synced',
    caption: 'Hop between projects in one view: read the report an agent just delivered, launch a deploy, and inspect the live UI.',
    render: () => el('div', { class: 'scene-workspace' },
      el('aside', { class: 'workspace-rail', 'aria-label': 'Active workspaces' },
        el('span', { class: 'rail-title' }, 'Workspaces'),
        el('span', { class: 'rail-item', 'data-active': 'true' }, dot('cyan'), 'Storefront'),
        el('span', { class: 'rail-item', 'data-delay': '2' }, dot('sky'), 'Analytics'),
        el('span', { class: 'rail-item', 'data-delay': '3' }, dot('amber'), 'Docs site')),
      el('div', { class: 'workspace-panes' },
        el('div', { class: 'cockpit-pane', 'data-delay': '1' },
          el('div', { class: 'pane-head' }, el('strong', {}, 'Agent report'), chip('New', 'sky')),
          el('ul', { class: 'pane-list' },
            el('li', {}, 'Onboarding drop-off mapped on mobile'),
            el('li', {}, '3 quick copy wins drafted for review'),
            el('li', {}, 'Ready to apply with one tap'))),
        el('div', { class: 'cockpit-pane', 'data-delay': '2' },
          el('div', { class: 'pane-head' }, el('strong', {}, 'Deploy window'), chip('Live', 'cyan')),
          el('div', { class: 'deploy-steps' },
            el('span', { class: 'deploy-step', 'data-step': '1' }, '✓ Bundle ready'),
            el('span', { class: 'deploy-step', 'data-step': '2' }, '✓ Smoke tests pass'),
            el('span', { class: 'deploy-step', 'data-step': '3' }, '● Production live')),
          bar('cyan', '100', '2')),
        el('div', { class: 'cockpit-pane pane-wide', 'data-delay': '3' },
          el('div', { class: 'pane-head' }, el('strong', {}, 'Live UI preview'), chip('Interactive', 'cyan')),
          uiMock('app.preview / checkout', false)))),
  },
  {
    step: '03',
    label: 'On the subway',
    badge: 'Mobile + voice',
    caption: 'Review the live screen on the train, read fresh user feedback, and speak the next tweak while your control plane routes around quota limits.',
    render: () => el('div', { class: 'scene-commute' },
      el('div', { class: 'phone-shell', 'data-delay': '1' },
        el('div', { class: 'phone-status' },
          el('span', {}, 'Metro · 5G'),
          chip('Live session', 'cyan')),
        uiMock('preview / step-1', false),
        el('div', { class: 'feedback-toast', 'data-delay': '2' },
          el('span', { class: 'feedback-tag' }, 'User feedback'),
          el('p', {}, '“Super smooth — could Apple Pay appear right on step 1?”')),
        el('div', { class: 'voice-dock', 'data-delay': '3' },
          voiceWave(),
          el('span', { class: 'voice-text' }, '“Add Apple Pay to step 1 and re-run mobile checks.”'))),
      el('div', { class: 'commute-handoff', 'data-delay': '2' },
        el('div', { class: 'cockpit-pane' },
          el('div', { class: 'pane-head' }, el('strong', {}, 'Smart plan routing'), chip('Zero pause', 'sky')),
          el('p', { class: 'handoff-note' }, 'Claude window near capacity — next task routes automatically to OpenAI.'),
          bar('amber', '92', '1'),
          el('div', { class: 'handoff-route' },
            chip('Claude · 92%', 'amber'),
            el('span', { class: 'handoff-arrow', 'aria-hidden': 'true' }, '→'),
            chip('OpenAI · running', 'sky')),
          el('p', { class: 'handoff-foot' }, 'Same workspace. Same preview. Zero restart.')))),
  },
  {
    step: '04',
    label: 'Shipped',
    badge: 'All streams green',
    caption: 'Open your laptop or stay on mobile: the updated UI is live, user feedback is closed, and every agent is ready for the next idea.',
    render: () => el('div', { class: 'scene-shipped' },
      el('div', { class: 'shipped-preview', 'data-delay': '1' },
        el('div', { class: 'pane-head' }, el('strong', {}, 'Production UI · v2.4'), chip('Shipped', 'cyan')),
        uiMock('app.live / checkout', true)),
      el('div', { class: 'shipped-summary', 'data-delay': '2' },
        el('div', { class: 'pane-head' }, el('strong', {}, 'Completed by your team'), chip('4 / 4 done', 'cyan')),
        el('ul', { class: 'mission-list' },
          el('li', { 'data-delay': '1' }, '✓ Frontend + Apple Pay shipped'),
          el('li', { 'data-delay': '2' }, '✓ Backend & webhooks verified'),
          el('li', { 'data-delay': '3' }, '✓ Mobile user feedback resolved'),
          el('li', { 'data-delay': '4' }, '✓ Live production deploy healthy')),
        el('div', { class: 'shipped-kpis' },
          chip('1 person', 'cyan'),
          chip('4 parallel agents', 'sky'),
          chip('0 context lost', 'cyan')))),
  },
];

export function mountWorkflowStory(container: HTMLElement): void {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let paused = motion.matches;
  let hovered = false;
  let focused = false;
  let onscreen = true;
  let timer = 0;

  const titleId = 'story-title';
  const pause = el('button', { type: 'button', class: 'story-pause', 'aria-pressed': 'false' }, 'Pause');
  const liveBadge = el('span', { class: 'cockpit-live-badge' }, dot('cyan'), el('span', { class: 'cockpit-live-text' }, SCENES[0].badge));

  const viewport = el('div', { class: 'story-viewport', 'data-scene': '0' },
    el('div', { class: 'cockpit-chrome' },
      el('div', { class: 'cockpit-chrome-left' },
        el('span', { class: 'story-dots', 'aria-hidden': 'true' }),
        el('span', { class: 'cockpit-title' }, 'Control Plane · Live Studio')),
      liveBadge));

  const stageCanvas = el('div', { class: 'story-canvas' });
  const scenes = SCENES.map((scene, index) => {
    const node = el('article', {
      class: 'story-scene',
      'data-index': index,
      'aria-roledescription': 'scene',
      'aria-label': `${scene.step} · ${scene.label}`,
    },
    el('div', { class: 'story-scene-body' }, scene.render()),
    el('p', { class: 'story-caption' }, scene.caption));
    stageCanvas.append(node);
    return node;
  });
  viewport.append(stageCanvas);

  const steps = SCENES.map((scene, index) => el('button', {
    type: 'button',
    class: 'story-step',
    'data-index': index,
  },
  el('span', { class: 'story-step-row' },
    el('span', { class: 'story-step-num' }, scene.step),
    el('span', { class: 'story-step-label' }, scene.label)),
  el('span', { class: 'story-step-meter', 'aria-hidden': 'true' })));

  const root = el('div', { class: 'story', role: 'group', 'aria-labelledby': titleId },
    el('header', { class: 'story-head' },
      el('div', {},
        el('p', { class: 'eyebrow' }, 'How a control plane works'),
        el('h3', { id: titleId, class: 'story-title' }, 'Build, switch projects, and ship from anywhere')),
      pause),
    viewport,
    el('div', { class: 'story-steps', role: 'group', 'aria-label': 'Story scenes' }, ...steps));
  container.replaceChildren(root);

  const badgeText = liveBadge.querySelector('.cockpit-live-text');

  function show(index: number) {
    current = (index + SCENES.length) % SCENES.length;
    viewport.dataset.scene = String(current);
    if (badgeText) badgeText.textContent = SCENES[current].badge;
    scenes.forEach((node, i) => {
      node.setAttribute('aria-hidden', String(i !== current));
      node.inert = i !== current;
      node.dataset.state = i < current ? 'before' : i === current ? 'active' : 'after';
    });
    steps.forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    schedule();
  }

  function canPlay(): boolean {
    return !paused && !hovered && !focused && onscreen && !document.hidden && !motion.matches;
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = 0;
    if (canPlay()) timer = window.setTimeout(() => show(current + 1), ADVANCE_MS);
  }

  function syncPause() {
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Play' : 'Pause';
    pause.disabled = motion.matches;
    pause.title = motion.matches ? 'Auto-play is off because your system asks for reduced motion.' : '';
    root.dataset.playing = String(canPlay());
    schedule();
  }

  pause.addEventListener('click', () => {
    paused = !paused;
    syncPause();
  });
  steps.forEach((button, index) => button.addEventListener('click', () => show(index)));
  steps.forEach((button, index) => button.addEventListener('keydown', (event) => {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (index + delta + SCENES.length) % SCENES.length;
    show(next);
    steps[next].focus();
  }));
  root.addEventListener('pointerenter', () => { hovered = true; syncPause(); });
  root.addEventListener('pointerleave', () => { hovered = false; syncPause(); });
  root.addEventListener('focusin', () => { focused = true; syncPause(); });
  root.addEventListener('focusout', (event) => {
    focused = root.contains(event.relatedTarget as Node | null);
    syncPause();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) paused = true;
    syncPause();
  });
  document.addEventListener('visibilitychange', syncPause);
  new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting;
    syncPause();
  }).observe(root);

  show(0);
  syncPause();
}
