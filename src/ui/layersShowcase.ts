import type { SemanticTone, ToolCategory } from '../core/types.ts';
import { TOOLS } from '../data/index.ts';
import { el, svg } from './dom.ts';

type Focus = 'both' | 'bot' | 'plane' | 'handoff';
type LayerCategory = Extract<ToolCategory, 'autonomous-bot' | 'control-plane' | 'acp-editor'>;

interface FlowNode {
  label: string;
  sub?: string;
  tone: SemanticTone;
  tag?: string;
  lane?: boolean;
  handoff?: boolean;
}

interface LayerSpec {
  id: 'bot' | 'plane';
  index: string;
  title: string;
  category: LayerCategory;
  categoryLabel: string;
  examples: string;
  tone: SemanticTone;
  inputsLabel: string;
  inputs: readonly FlowNode[];
  hub: { label: string; sub: string };
  outputsLabel: string;
  outputs: readonly FlowNode[];
  note: string;
  ctaLabel: (count: number) => string;
}

const FOCUS_OPTIONS: ReadonlyArray<readonly [Focus, string]> = [
  ['both', 'Side by side'],
  ['bot', 'Inbox bot'],
  ['plane', 'Control plane'],
  ['handoff', 'Handoff'],
];

const CAPTIONS: Record<Focus, string> = {
  both: 'Both layers run at the same time. The bot keeps loose inputs in order. The control plane does the coding work.',
  bot: 'Layer 01: send a link, file, or voice note from Telegram or Discord. The bot files it in the correct project and sends scheduled briefs.',
  plane: 'Layer 02: start and monitor coding sessions in parallel worktrees, from any device, with the subscriptions you own.',
  handoff: 'Screenshot in Telegram → the bot files it in the project inbox → the control plane builds the fix.',
};

const LAYERS: readonly LayerSpec[] = [
  {
    id: 'bot',
    index: 'Layer 01',
    title: 'Personal inbox & triage',
    category: 'autonomous-bot',
    categoryLabel: 'Autonomous bots',
    examples: 'Hermes Agent · OpenClaw · NanoClaw',
    tone: 'amber',
    inputsLabel: 'Incoming drops',
    inputs: [
      { label: 'YouTube link', tone: 'amber' },
      { label: 'Screenshot', tone: 'amber', handoff: true },
      { label: 'Article PDF', tone: 'amber' },
      { label: 'Voice note', tone: 'amber' },
    ],
    hub: { label: 'Inbox bot', sub: 'Telegram · Discord · Cron' },
    outputsLabel: 'Output targets',
    outputs: [
      { label: 'Project inbox', tone: 'sky', tag: 'Filed', handoff: true },
      { label: 'Summary & memory', tone: 'cyan', tag: 'Saved' },
      { label: 'Scheduled briefs', tone: 'amber', tag: 'Daily 08:00' },
    ],
    note: 'Drop files or links without picking a session.',
    ctaLabel: (count) => `Filter ${count} autonomous bots →`,
  },
  {
    id: 'plane',
    index: 'Layer 02',
    title: 'Active coding cockpit',
    category: 'control-plane',
    categoryLabel: 'Control planes',
    examples: 'Paseo · Herdr · Orca · T3 Code',
    tone: 'cyan',
    inputsLabel: 'Inputs',
    inputs: [
      { label: 'Desktop', tone: 'sky' },
      { label: 'Phone', tone: 'sky' },
      { label: 'Terminal', tone: 'sky' },
      { label: 'Your plans', sub: 'OpenAI · Claude · Antigravity · Copilot', tone: 'cyan', handoff: true },
    ],
    hub: { label: 'Control plane', sub: 'Worktrees · Multi-sub' },
    outputsLabel: 'Live parallel lanes',
    outputs: [
      { label: 'Frontend worktree', tone: 'cyan', lane: true, handoff: true },
      { label: 'Backend & tests', tone: 'cyan', lane: true },
      { label: 'Preview & deploy', tone: 'sky', lane: true },
    ],
    note: 'Build, review, and ship code across repos and devices.',
    ctaLabel: (count) => `Filter ${count} control planes →`,
  },
];

/* Fiber geometry matches the CSS flow box: each fiber column is 2.75rem wide; the SVG stretches to the flow height (14rem). */
const FIBER_W = 44;
const FIBER_H = 208;
const HUB_Y = FIBER_H / 2;

const rowY = (index: number, count: number) => ((index + 0.5) / count) * FIBER_H;

function fiberSvg(nodes: readonly FlowNode[], direction: 'in' | 'out'): SVGSVGElement {
  const root = svg('svg', {
    class: 'layer-flow-svg',
    'data-direction': direction,
    viewBox: `0 0 ${FIBER_W} ${FIBER_H}`,
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  nodes.forEach((node, index) => {
    const y = rowY(index, nodes.length).toFixed(1);
    const mid = FIBER_W / 2;
    const d = direction === 'in'
      ? `M0 ${y} C${mid} ${y} ${mid} ${HUB_Y} ${FIBER_W} ${HUB_Y}`
      : `M0 ${HUB_Y} C${mid} ${HUB_Y} ${mid} ${y} ${FIBER_W} ${y}`;
    const track = svg('path', { class: 'flow-track', d });
    const pulse = svg('path', {
      class: 'flow-pulse',
      d,
      pathLength: 100,
      'data-tone': node.tone,
      'data-delay': String(index + 1),
    });
    if (node.handoff) [track, pulse].forEach((path) => path.setAttribute('data-handoff', 'true'));
    root.append(track, pulse);
  });
  return root;
}

function flowNode(node: FlowNode, delay: number): HTMLLIElement {
  return el('li', {
    class: 'layer-node',
    'data-tone': node.tone,
    'data-delay': String(delay),
    'data-handoff': node.handoff ?? false,
  },
  el('span', { class: 'layer-node-head' },
    el('span', { class: 'layer-node-dot', 'aria-hidden': 'true' }),
    el('span', { class: 'layer-node-label' }, node.label),
    node.tag ? el('span', { class: 'cockpit-chip', 'data-tone': node.tone }, node.tag) : null),
  node.sub ? el('span', { class: 'layer-node-sub' }, node.sub) : null,
  node.lane
    ? el('span', { class: 'layer-lane-bar', 'aria-hidden': 'true' }, el('span', { class: 'layer-lane-fill' }))
    : null);
}

function layerCard(spec: LayerSpec, count: number, onSelect: (category: LayerCategory) => void): HTMLElement {
  const titleId = `layer-${spec.id}-title`;
  const cta = el('button', { type: 'button', class: 'button layer-cta' }, spec.ctaLabel(count));
  cta.addEventListener('click', () => onSelect(spec.category));

  return el('article', {
    class: 'layer-card',
    'data-layer': spec.id,
    'data-tone': spec.tone,
    'data-emphasis': 'normal',
    'aria-labelledby': titleId,
  },
  el('header', { class: 'layer-card-head' },
    el('div', { class: 'layer-card-title' },
      el('span', { class: 'layer-index' }, spec.index),
      el('h3', { id: titleId }, spec.title)),
    el('span', { class: 'cockpit-chip', 'data-tone': spec.tone }, spec.categoryLabel)),
  el('p', { class: 'layer-examples' }, el('span', { class: 'visually-hidden' }, 'Examples: '), spec.examples),
  el('div', { class: 'layer-flow' },
    el('ul', { class: 'layer-nodes layer-inputs', 'aria-label': spec.inputsLabel },
      ...spec.inputs.map((node, index) => flowNode(node, index + 1))),
    fiberSvg(spec.inputs, 'in'),
    el('span', { class: 'layer-flow-vline', 'aria-hidden': 'true' }),
    el('div', { class: 'layer-hub', 'data-handoff': 'true' },
      el('span', { class: 'layer-hub-core', 'aria-hidden': 'true' }),
      el('strong', { class: 'layer-hub-label' }, spec.hub.label),
      el('span', { class: 'layer-hub-sub' }, spec.hub.sub)),
    fiberSvg(spec.outputs, 'out'),
    el('span', { class: 'layer-flow-vline', 'aria-hidden': 'true' }),
    el('ul', { class: 'layer-nodes layer-outputs', 'aria-label': spec.outputsLabel },
      ...spec.outputs.map((node, index) => flowNode(node, index + 1)))),
  el('footer', { class: 'layer-card-foot' },
    el('p', { class: 'layer-note' }, spec.note),
    cta));
}

function handoffBridge(): HTMLElement {
  return el('div', { class: 'layers-handoff-bridge', 'data-emphasis': 'normal' },
    el('span', { class: 'bridge-beam', 'aria-hidden': 'true' },
      el('span', { class: 'bridge-packet', 'data-delay': '1' }),
      el('span', { class: 'bridge-packet', 'data-delay': '2' }),
      el('span', { class: 'bridge-packet', 'data-delay': '3' })),
    el('span', { class: 'bridge-label' },
      'Files, briefs & tasks ',
      el('span', { class: 'bridge-arrow', 'aria-hidden': 'true' }, '→')));
}

export function mountLayersShowcase(
  container: HTMLElement,
  onSelectCategory: (category: LayerCategory) => void,
): void {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const countOf = (category: ToolCategory) => TOOLS.filter((tool) => tool.category === category).length;
  let focus: Focus = 'both';
  let paused = motion.matches;
  let onscreen = true;

  const pills = FOCUS_OPTIONS.map(([id, label]) => {
    const button = el('button', { type: 'button', class: 'layers-pill', 'aria-pressed': String(id === focus) }, label);
    button.addEventListener('click', () => setFocus(id));
    return { id, button };
  });
  const pause = el('button', { type: 'button', class: 'story-pause layers-pause', 'aria-pressed': 'false' }, 'Pause');

  const [botSpec, planeSpec] = LAYERS;
  const botCard = layerCard(botSpec, countOf(botSpec.category), onSelectCategory);
  const planeCard = layerCard(planeSpec, countOf(planeSpec.category), onSelectCategory);
  const bridge = handoffBridge();
  const caption = el('p', { class: 'layers-caption', 'aria-live': 'polite' }, CAPTIONS[focus]);
  const stage = el('div', { class: 'layers-stage', 'data-focus': focus }, botCard, bridge, planeCard);

  const editorCta = el('button', { type: 'button', class: 'button layer-cta' },
    `Filter ${countOf('acp-editor')} editors →`);
  editorCta.addEventListener('click', () => onSelectCategory('acp-editor'));
  const editorBar = el('aside', { class: 'layer-editor-bar', 'aria-labelledby': 'layer-editor-title' },
    el('div', { class: 'layer-editor-copy' },
      el('p', { class: 'layer-editor-title', id: 'layer-editor-title' },
        el('span', { class: 'layer-index' }, 'Layer 03'), ' · IDE & ACP harnesses'),
      el('p', { class: 'layer-note' },
        'Want line-by-line editing beside an attached agent? Pair either layer with Zed or OpenCode.')),
    el('span', { class: 'layer-editor-tools' },
      el('span', { class: 'cockpit-chip', 'data-tone': 'dim' }, 'Zed'),
      el('span', { class: 'cockpit-chip', 'data-tone': 'dim' }, 'OpenCode')),
    editorCta);

  const root = el('div', { class: 'layers' },
    el('header', { class: 'layers-head' },
      el('div', { class: 'layers-intro' },
        el('p', { class: 'eyebrow' }, 'Two layers, not rivals'),
        el('h2', { id: 'layers-title' }, 'Inbox bot vs control plane'),
        el('p', { class: 'layers-lede' },
          'An autonomous bot captures and triages loose inputs 24/7. A control plane drives active coding sessions across repos and subscriptions. Many setups run both side by side.')),
      el('div', { class: 'layers-controls' },
        el('div', { class: 'layers-focus', role: 'group', 'aria-label': 'Focus' }, ...pills.map(({ button }) => button)),
        pause)),
    stage,
    caption,
    editorBar);
  container.replaceChildren(root);

  function setFocus(next: Focus) {
    focus = next;
    stage.dataset.focus = focus;
    pills.forEach(({ id, button }) => button.setAttribute('aria-pressed', String(id === focus)));
    botCard.dataset.emphasis = focus === 'bot' ? 'active' : focus === 'plane' ? 'dim' : 'normal';
    planeCard.dataset.emphasis = focus === 'plane' ? 'active' : focus === 'bot' ? 'dim' : 'normal';
    bridge.dataset.emphasis = focus === 'handoff' ? 'active' : focus === 'both' ? 'normal' : 'dim';
    caption.textContent = CAPTIONS[focus];
  }

  function syncPlaying() {
    const playing = !paused && onscreen && !document.hidden && !motion.matches;
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Play' : 'Pause';
    pause.disabled = motion.matches;
    pause.title = motion.matches ? 'Animation is off because your system asks for reduced motion.' : '';
    root.dataset.playing = String(playing);
  }

  pause.addEventListener('click', () => {
    paused = !paused;
    syncPlaying();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) paused = true;
    syncPlaying();
  });
  document.addEventListener('visibilitychange', syncPlaying);
  new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting;
    syncPlaying();
  }).observe(root);

  setFocus(focus);
  syncPlaying();
}
