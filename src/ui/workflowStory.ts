import type { SemanticTone } from '../core/types.ts';
import { el, svg } from './dom.ts';

type Device = 'desktop' | 'phone';

interface Scene {
  step: string;
  label: string;
  device: Device;
  bar: string;
  caption: string;
  screen: () => HTMLElement;
}

const ADVANCE_MS = 4200;

const plan = (label: string, tone: SemanticTone, note?: string) =>
  el('span', { class: 'story-plan', 'data-tone': tone }, label, note ? el('small', {}, note) : null);

const line = (kind: 'cmd' | 'ok' | 'run' | 'add' | 'del' | 'note', text: string) =>
  el('span', { class: 'story-line', 'data-kind': kind }, text);

const progress = (tone: SemanticTone, value: number, label: string) =>
  el('span', { class: 'story-progress', 'data-tone': tone, 'data-value': value, role: 'img', 'aria-label': label },
    el('span', { class: 'story-progress-fill' }));

const SCENES: readonly Scene[] = [
  {
    step: '01',
    label: 'Terminal',
    device: 'desktop',
    bar: 'lab · tmux · feat/auth',
    caption: 'Start a feature branch at your desk. The agent edits 4 files and runs the tests.',
    screen: () => el('div', { class: 'story-screen' },
      plan('Claude · Claude Code', 'cyan', 'active plan'),
      el('pre', { class: 'story-term' },
        line('cmd', '$ git switch -c feat/auth'),
        line('ok', '✓ src/auth/session.ts      +42 −8'),
        line('ok', '✓ src/auth/token.ts        +31 −6'),
        line('ok', '✓ src/routes/login.ts      +27 −5'),
        line('ok', '✓ tests/auth.test.ts       +18 −4'),
        line('run', '▸ npm test · 38 / 52')),
      progress('cyan', 73, 'Tests running: 38 of 52')),
  },
  {
    step: '02',
    label: 'Phone',
    device: 'phone',
    bar: 'Tailscale · lab',
    caption: 'Step away from the desk. Open the same live session on your phone over Tailscale. The diff streams in. Nothing restarts.',
    screen: () => el('div', { class: 'story-screen' },
      el('p', { class: 'story-status', 'data-tone': 'cyan' }, '● live · feat/auth'),
      el('pre', { class: 'story-term' },
        line('note', 'src/auth/session.ts'),
        line('add', '+ export function rotateSession(id)'),
        line('del', '− const ttl = 3600'),
        line('add', '+ const ttl = SESSION_TTL'),
        line('run', '▸ npm test · 47 / 52')),
      el('p', { class: 'story-note' }, 'Same session. Same context. Zero restart.')),
  },
  {
    step: '03',
    label: 'Switch provider',
    device: 'phone',
    bar: 'Delegate · feat/auth',
    caption: 'The Claude 5-hour window is almost full. Delegate the next task to OpenAI · Codex in the same worktree. Use Antigravity · agy ACP only in sessions that you drive.',
    screen: () => el('div', { class: 'story-screen' },
      el('p', { class: 'story-meter-label' }, 'Claude 5-hour window · 92% used'),
      progress('amber', 92, 'Claude 5-hour window: 92 percent used'),
      el('div', { class: 'story-handoff' },
        plan('Claude · Claude Code', 'dim'),
        el('span', { class: 'story-arrow', 'aria-hidden': 'true' }, '→'),
        plan('OpenAI · Codex', 'sky', 'delegated')),
      el('span', { class: 'story-tap', 'aria-hidden': 'true' }, 'Delegate in this worktree'),
      plan('Antigravity · agy ACP', 'amber', 'human-driven only')),
  },
  {
    step: '04',
    label: 'Back on desktop',
    device: 'desktop',
    bar: 'lab · worktree · feat/auth',
    caption: 'Go back to your desk. The worktree diff, the review notes, and the passing tests wait for you. No context is lost.',
    screen: () => el('div', { class: 'story-screen' },
      el('p', { class: 'story-status', 'data-tone': 'cyan' }, 'feat/auth · 4 files · +118 −23'),
      el('ul', { class: 'story-notes' },
        el('li', {}, 'Claude: session rotation added, TTL moved to config'),
        el('li', {}, 'Codex: login route covered by 6 new tests')),
      el('pre', { class: 'story-term' }, line('ok', '✓ npm test · 52 / 52 pass')),
      progress('cyan', 100, 'All 52 tests pass')),
  },
];

function beam(): SVGSVGElement {
  const root = svg('svg', { class: 'story-beam', viewBox: '0 0 300 12', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
  root.append(
    svg('line', { class: 'story-beam-track', x1: 6, y1: 6, x2: 294, y2: 6 }),
    svg('line', { class: 'story-beam-fill', x1: 6, y1: 6, x2: 294, y2: 6, pathLength: 100 }),
  );
  SCENES.forEach((_, index) => {
    root.append(svg('circle', { class: 'story-beam-node', 'data-index': index, cx: 6 + index * 96, cy: 6, r: 4 }));
  });
  return root;
}

function deviceFrame(scene: Scene): HTMLElement {
  return el('div', { class: 'story-device', 'data-device': scene.device },
    el('div', { class: 'story-device-bar' },
      el('span', { class: 'story-dots', 'aria-hidden': 'true' }),
      el('span', {}, scene.bar)),
    scene.screen());
}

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
  const stage = el('div', { class: 'story-stage', 'data-scene': '0' }, beam());
  const scenes = SCENES.map((scene, index) => {
    const node = el('article', {
      class: 'story-scene',
      'data-index': index,
      'data-device': scene.device,
      'aria-roledescription': 'scene',
      'aria-label': `${scene.step} · ${scene.label}`,
    }, deviceFrame(scene), el('p', { class: 'story-caption' }, scene.caption));
    stage.append(node);
    return node;
  });
  const steps = SCENES.map((scene, index) => el('button', {
    type: 'button',
    class: 'story-step',
    'data-index': index,
  }, el('span', { class: 'story-step-num' }, scene.step), el('span', { class: 'story-step-label' }, scene.label)));

  const root = el('div', { class: 'story', role: 'group', 'aria-labelledby': titleId },
    el('header', { class: 'story-head' },
      el('div', {},
        el('p', { class: 'eyebrow' }, 'How a control plane works'),
        el('h3', { id: titleId, class: 'story-title' }, 'One continuous session across devices and subscriptions')),
      pause),
    stage,
    el('div', { class: 'story-steps', role: 'group', 'aria-label': 'Story steps' }, ...steps));
  container.replaceChildren(root);

  function show(index: number) {
    current = (index + SCENES.length) % SCENES.length;
    stage.dataset.scene = String(current);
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
