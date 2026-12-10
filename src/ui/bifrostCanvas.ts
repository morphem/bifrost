import { SUBSCRIPTION_META } from '../core/scoring.ts';
import type { HarnessRecord, RankedTool, SemanticTone, SubscriptionId } from '../core/types.ts';

type Point = { x: number; y: number };
type Curve = readonly [Point, Point, Point, Point];
type RouteState = 'flowing' | 'unverified' | 'blocked';
type Route = {
  subscription: SubscriptionId;
  harness: string | null;
  toolId: string;
  tone: SemanticTone;
  state: RouteState;
};
type Fiber = Route & { curves: Curve[]; path: Path2D; cut: Point | null };
type Focus =
  | { kind: 'subscription'; id: SubscriptionId }
  | { kind: 'harness'; id: string }
  | { kind: 'tool'; id: string }
  | { kind: 'fiber'; fiber: Fiber };

const TOP_TOOLS = 8;
const HEADER = 74;
const FOOTER = 18;
const NARROW = 560;

const PLAN_HARNESS: Record<SubscriptionId, RegExp> = {
  'chatgpt-plus': /\bcodex\b/i,
  'claude-pro': /\bclaude\b/i,
  'google-ai-pro': /\b(?:antigravity|agy)\b/i,
  'github-copilot': /\bcopilot\b/i,
  cursor: /\bcursor\b/i,
  'opencode-go': /\bopencode\b/i,
  'api-keys': /\bapi\b/i,
};

const PLAN_FALLBACK_HARNESS: Record<SubscriptionId, string> = {
  'chatgpt-plus': 'Codex CLI',
  'claude-pro': 'Claude Code',
  'google-ai-pro': 'Antigravity ACP',
  'github-copilot': 'Copilot CLI / ACP',
  cursor: 'Cursor CLI / ACP',
  'opencode-go': 'OpenCode / Go',
  'api-keys': 'API connector',
};

const COMPACT_PLANS: Record<SubscriptionId, string> = {
  'chatgpt-plus': 'OpenAI',
  'claude-pro': 'Claude',
  'google-ai-pro': 'Google AI',
  'github-copilot': 'Copilot',
  cursor: 'Cursor',
  'opencode-go': 'OpenCode Go',
  'api-keys': 'API keys',
};

/** Classify one subscription → tool route. Blocked routes never get a harness. */
function routesFor(
  subscriptions: readonly SubscriptionId[],
  ranked: readonly RankedTool[],
  harnesses: readonly HarnessRecord[],
): Route[] {
  return ranked.flatMap(({ tool }) => subscriptions.map((subscription): Route => {
    const route = tool.subscriptions[subscription];
    if (route.level === 'no' || route.tone === 'violet') {
      return { subscription, harness: null, toolId: tool.id, tone: 'violet', state: 'blocked' };
    }

    let tone = route.tone;
    let state: RouteState = 'flowing';
    if (route.level === 'unverified' || tone === 'dim') {
      tone = 'dim';
      state = 'unverified';
    } else if (tone === 'cyan' && route.level !== 'yes') {
      tone = 'amber';
    } else if (tone === 'cyan' && /\bdelegat(?:e|ed|es|ion)\b/i.test(route.summary)) {
      tone = 'sky';
    }

    const matcher = PLAN_HARNESS[subscription];
    const reference = tool.harnesses.find((name) => {
      const record = harnesses.find(({ id }) => id === name);
      return matcher.test(record?.name ?? name);
    });
    let harness = harnesses.find(({ id }) => id === reference)?.name ?? reference;
    if (!harness && subscription === 'google-ai-pro' && /\bgemini[ -]cli\b/i.test(route.summary)) {
      harness = 'Gemini CLI';
    }
    if (!harness && subscription === 'google-ai-pro' && /\bGoogle AI Ultra\b/i.test(route.summary)) {
      harness = 'Ultra plan sign-in';
    }

    return {
      subscription,
      harness: harness ?? PLAN_FALLBACK_HARNESS[subscription],
      toolId: tool.id,
      tone,
      state,
    };
  }));
}

function curve(from: Point, to: Point): Curve {
  const mid = (from.x + to.x) / 2;
  return [from, { x: mid, y: from.y }, { x: mid, y: to.y }, to];
}

function pointOn([a, b, c, d]: Curve, t: number): Point {
  const s = 1 - t;
  return {
    x: s ** 3 * a.x + 3 * s ** 2 * t * b.x + 3 * s * t ** 2 * c.x + t ** 3 * d.x,
    y: s ** 3 * a.y + 3 * s ** 2 * t * b.y + 3 * s * t ** 2 * c.y + t ** 3 * d.y,
  };
}

function pathFor(curves: readonly Curve[]): Path2D {
  const path = new Path2D();
  for (const [from, a, b, to] of curves) {
    path.moveTo(from.x, from.y);
    path.bezierCurveTo(a.x, a.y, b.x, b.y, to.x, to.y);
  }
  return path;
}

function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Blocked route: exact cubic Bezier segment from the subscription node (`t = 0`) to `cutAt`. */
function blockedCurveFor(full: Curve, cutAt: number): { path: Path2D; cut: Point } {
  const [p0, p1, p2, p3] = full;
  const q0 = lerp(p0, p1, cutAt);
  const q1 = lerp(p1, p2, cutAt);
  const q2 = lerp(p2, p3, cutAt);
  const r0 = lerp(q0, q1, cutAt);
  const r1 = lerp(q1, q2, cutAt);
  const cut = lerp(r0, r1, cutAt);
  return { path: pathFor([[p0, q0, r0, cut]]), cut };
}

export function createOpticalRouter(
  canvas: HTMLCanvasElement,
  harnesses: readonly HarnessRecord[],
  onSelect: (id: string) => void,
) {
  const context = canvas.getContext('2d');
  if (!context) {
    canvas.hidden = true;
    return {
      update(_s: readonly SubscriptionId[], _r: readonly RankedTool[], _b?: boolean) {},
      refreshTheme() {},
    };
  }

  const ctx = context;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tones: SemanticTone[] = ['cyan', 'sky', 'amber', 'violet', 'dim'];
  let palette = readPalette();
  let subscriptions: readonly SubscriptionId[] = [];
  let ranked: readonly RankedTool[] = [];
  let routes: Route[] = [];
  let fibers: Fiber[] = [];
  let harnessNames: string[] = [];
  let harnessHalf = new Map<string, number>();
  let showBlocked = true;
  let width = 0;
  let height = 0;
  let scale = 1;
  let frame = 0;
  let onscreen = false;
  let focus: Focus | null = null;

  function readPalette() {
    const css = getComputedStyle(canvas);
    const value = (name: string) => css.getPropertyValue(name).trim();
    return {
      tones: new Map(tones.map((tone) => [tone, value(`--${tone}`)])),
      panel: value('--raise'),
      ink: value('--ink') || value('--raise'),
      edge: value('--edge') || value('--dim'),
      text: value('--text'),
      dim: value('--dim'),
    };
  }

  const narrow = () => width < NARROW;
  const labelFont = () => `600 ${narrow() ? 11 : 13}px system-ui, sans-serif`;
  const monoFont = (size: number) => `${size}px ui-monospace, monospace`;

  function columns() {
    const input = narrow() ? Math.min(96, width * .26) : Math.min(190, Math.max(130, width * .14));
    const output = narrow() ? width * .7 : Math.max(width * .72, width - 300);
    return { input, middle: (input + output) / 2, output };
  }

  function row(index: number, count: number): number {
    return HEADER + ((height - HEADER - FOOTER) * (index + .5)) / Math.max(count, 1);
  }

  function counts() {
    let flowing = 0;
    let blocked = 0;
    let unverified = 0;
    for (const { state } of routes) {
      if (state === 'flowing') flowing += 1;
      else if (state === 'blocked') blocked += 1;
      else unverified += 1;
    }
    return { flowing, blocked, unverified };
  }

  function summaryText(): string {
    const { flowing, blocked, unverified } = counts();
    const parts = [`${flowing} flowing`, `${blocked} blocked${showBlocked || !blocked ? '' : ' (hidden)'}`];
    if (unverified) parts.push(`${unverified} unverified`);
    return parts.join(' · ');
  }

  function layout() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    scale = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    const { input, middle, output } = columns();
    ctx.font = labelFont();
    harnessHalf = new Map(harnessNames.map((name) => [name,
      Math.min(ctx.measureText(name).width, width * .2) / 2 + 11]));

    fibers = routes.map((route) => {
      const from = { x: input, y: row(subscriptions.indexOf(route.subscription), subscriptions.length) };
      const to = { x: output, y: row(ranked.findIndex(({ tool }) => tool.id === route.toolId), ranked.length) };
      if (route.harness === null) {
        const { path, cut } = blockedCurveFor(curve(from, to), .91);
        return { ...route, curves: [], path, cut };
      }
      const centerY = row(harnessNames.indexOf(route.harness), harnessNames.length);
      const half = harnessHalf.get(route.harness) ?? 0;
      const curves = [
        curve(from, { x: middle - half, y: centerY }),
        curve({ x: middle + half, y: centerY }, to),
      ];
      return { ...route, curves, path: pathFor(curves), cut: null };
    });
    draw(0);
  }

  function related(fiber: Fiber): boolean | null {
    if (!focus) return null;
    switch (focus.kind) {
      case 'subscription': return fiber.subscription === focus.id;
      case 'harness': return fiber.harness === focus.id;
      case 'tool': return fiber.toolId === focus.id;
      case 'fiber': return fiber === focus.fiber;
    }
  }

  function nodeActive(kind: 'subscription' | 'harness' | 'tool', id: string): boolean | null {
    if (!focus) return null;
    if (focus.kind === kind) return focus.id === id;
    return fibers.some((fiber) => related(fiber)
      && (kind === 'subscription' ? fiber.subscription === id
        : kind === 'harness' ? fiber.harness === id : fiber.toolId === id));
  }

  function dot(x: number, y: number, radius: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function glowDot(x: number, y: number, color: string, radius: number) {
    ctx.fillStyle = color;
    ctx.globalAlpha = .18;
    dot(x, y, radius * 2.6);
    ctx.globalAlpha = 1;
    dot(x, y, radius);
  }

  function breakNode({ x, y }: Point, color: string, active: boolean) {
    const r = active ? 6 : 5;
    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = 1;
    dot(x, y, r + 1.5);
    ctx.strokeStyle = color;
    ctx.setLineDash([]);
    ctx.lineWidth = active ? 2 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x - r * .62, y - r * .62);
    ctx.lineTo(x + r * .62, y + r * .62);
    ctx.moveTo(x + r * .62, y - r * .62);
    ctx.lineTo(x - r * .62, y + r * .62);
    ctx.stroke();
  }

  function drawFiber(fiber: Fiber, time: number, index: number) {
    const link = related(fiber);
    const active = link === true;
    const dimmed = link === false;
    const color = palette.tones.get(fiber.tone) ?? palette.dim;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';

    if (fiber.state === 'blocked') {
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = active ? 2.2 : 1.25;
      ctx.globalAlpha = active ? 1 : dimmed ? .08 : .52;
      ctx.stroke(fiber.path);
      ctx.setLineDash([]);
      if (fiber.cut) {
        ctx.globalAlpha = dimmed ? .16 : 1;
        breakNode(fiber.cut, color, active);
      }
      ctx.globalAlpha = 1;
      return;
    }

    ctx.setLineDash(fiber.state === 'unverified' ? [4, 5] : []);
    ctx.lineWidth = active ? 8 : 5;
    ctx.globalAlpha = active ? .22 : dimmed ? .02 : .08;
    ctx.stroke(fiber.path);
    ctx.lineWidth = active ? 2.4 : 1.25;
    ctx.globalAlpha = active ? 1 : dimmed ? .1 : .6;
    ctx.stroke(fiber.path);
    ctx.setLineDash([]);

    if (time && fiber.state === 'flowing' && !dimmed) {
      const progress = ((time / 4200) + index * .173) % 1;
      const segment = progress < .5 ? 0 : 1;
      const p = pointOn(fiber.curves[segment], progress * 2 - segment);
      ctx.fillStyle = color;
      ctx.globalAlpha = .2;
      dot(p.x, p.y, active ? 7 : 4.5);
      ctx.globalAlpha = .95;
      dot(p.x, p.y, active ? 3 : 2);
    }
    ctx.globalAlpha = 1;
  }

  function pill(x: number, y: number, w: number, h: number, fill: string, stroke?: string) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function draw(time: number) {
    if (!width || !height) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const { input, middle, output } = columns();
    const cyan = palette.tones.get('cyan') || palette.text;
    const violet = palette.tones.get('violet') || palette.dim;

    // Header: live summary + column labels.
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${narrow() ? 12 : 14}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    const { flowing, blocked } = counts();
    const flowLabel = `${flowing} flowing`;
    ctx.fillStyle = cyan;
    ctx.fillText(flowLabel, 14, 20);
    let cursor = 14 + ctx.measureText(flowLabel).width;
    const rest = summaryText().slice(flowLabel.length);
    ctx.fillStyle = blocked ? violet : palette.dim;
    ctx.fillText(rest, cursor, 20);
    cursor += ctx.measureText(rest).width;

    ctx.font = monoFont(narrow() ? 9 : 11);
    ctx.fillStyle = palette.dim;
    ctx.textAlign = 'left';
    ctx.fillText('SUBSCRIPTIONS', 14, 50);
    ctx.textAlign = 'center';
    ctx.fillText('HARNESSES', middle, 50);
    ctx.textAlign = 'right';
    ctx.fillText(ranked.length ? `TOP ${ranked.length} TOOLS` : 'TOP TOOLS', width - 14, 50);
    if (!narrow() && cursor < width - 260) {
      ctx.fillText('Hover to trace · select a tool to open it', width - 14, 20);
    }

    fibers.forEach((fiber, index) => {
      if (fiber.state === 'blocked' && !showBlocked) return;
      drawFiber(fiber, time, index);
    });

    ctx.font = labelFont();
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.dim;
    if (!ranked.length) ctx.fillText('No tools match these filters.', middle, height / 2, width * .46);
    else if (!subscriptions.length) ctx.fillText('Select a subscription to trace its routes.', middle, height / 2, width * .46);

    subscriptions.forEach((id, index) => {
      const y = row(index, subscriptions.length);
      const active = nodeActive('subscription', id);
      const own = fibers.filter((fiber) => fiber.subscription === id);
      const cutOff = own.length > 0 && own.every(({ state }) => state === 'blocked');
      ctx.globalAlpha = active === false ? .35 : 1;
      ctx.textAlign = 'right';
      ctx.fillStyle = active ? cyan : palette.text;
      const label = narrow() ? COMPACT_PLANS[id] : SUBSCRIPTION_META[id].shortLabel;
      ctx.fillText(label, input - 12, y, input - 20);
      glowDot(input, y, cutOff ? violet : cyan, active ? 4.5 : 3.5);
      ctx.globalAlpha = 1;
    });

    harnessNames.forEach((name, index) => {
      const y = row(index, harnessNames.length);
      const half = harnessHalf.get(name) ?? 0;
      const active = nodeActive('harness', name);
      ctx.globalAlpha = active === false ? .35 : 1;
      pill(middle - half, y - 10, half * 2, 20, palette.panel, active ? cyan : palette.edge);
      ctx.textAlign = 'center';
      ctx.fillStyle = palette.text;
      ctx.fillText(name, middle, y + .5, half * 2 - 18);
      ctx.globalAlpha = 1;
    });

    ranked.forEach(({ tool, score }, index) => {
      const y = row(index, ranked.length);
      const active = nodeActive('tool', tool.id);
      const own = fibers.filter((fiber) => fiber.toolId === tool.id);
      const live = own.some(({ state }) => state === 'flowing');
      ctx.globalAlpha = active === false ? .35 : 1;
      glowDot(output, y, live ? cyan : own.length ? violet : palette.dim, active ? 5 : 3.5);

      ctx.font = labelFont();
      ctx.textAlign = 'left';
      ctx.fillStyle = active ? cyan : palette.text;
      const room = width - output - 14;
      const scoreText = String(score);
      const badgeWidth = ctx.measureText(scoreText).width + 14;
      const name = `${tool.name} ·`;
      const nameWidth = Math.min(ctx.measureText(name).width, room - badgeWidth - 22);
      ctx.fillText(name, output + 12, y, Math.max(nameWidth, 10));
      const bx = output + 12 + nameWidth + 6;
      pill(bx, y - 9, badgeWidth, 18, palette.panel, live ? cyan : palette.edge);
      ctx.fillStyle = live ? cyan : palette.dim;
      ctx.textAlign = 'center';
      ctx.fillText(scoreText, bx + badgeWidth / 2, y + .5);
      ctx.globalAlpha = 1;
    });
  }

  function animate(time: number) {
    draw(time);
    frame = requestAnimationFrame(animate);
  }

  function syncAnimation() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    draw(0);
    if (onscreen && !document.hidden && !motion.matches
      && fibers.some(({ state }) => state === 'flowing')) {
      frame = requestAnimationFrame(animate);
    }
  }

  function locate(event: PointerEvent | MouseEvent): Focus | null {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { input, middle, output } = columns();
    const near = (count: number) => (index: number) => Math.abs(row(index, count) - y) < Math.min(18,
      (height - HEADER - FOOTER) / Math.max(count, 1) / 2);

    if (x >= output - 10) {
      const tool = ranked.find((_, index) => near(ranked.length)(index));
      if (tool) return { kind: 'tool', id: tool.tool.id };
    }
    if (x <= input + 10) {
      const id = subscriptions.find((_, index) => near(subscriptions.length)(index));
      if (id) return { kind: 'subscription', id };
    }
    const harness = harnessNames.find((name, index) => Math.abs(x - middle) <= (harnessHalf.get(name) ?? 0)
      && Math.abs(row(index, harnessNames.length) - y) <= 11);
    if (harness) return { kind: 'harness', id: harness };

    ctx.save();
    ctx.resetTransform();
    ctx.lineWidth = 10;
    const fiber = fibers.find((entry) => (entry.state !== 'blocked' || showBlocked)
      && ctx.isPointInStroke(entry.path, x, y));
    ctx.restore();
    return fiber ? { kind: 'fiber', fiber } : null;
  }

  function setFocus(next: Focus | null) {
    focus = next;
    canvas.classList.toggle('router-hit', Boolean(next && (next.kind === 'tool' || next.kind === 'fiber')));
    if (!frame) draw(0);
  }

  function describe() {
    const top = ranked.map(({ tool, score }) => `${tool.name} ${score}`).join(', ');
    canvas.setAttribute('aria-label', `Subscription routes: ${summaryText()}. Top tools: ${top || 'none'}.`);
  }

  const resize = new ResizeObserver(() => {
    layout();
    syncAnimation();
  });
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting;
    syncAnimation();
  });
  visibility.observe(canvas);
  motion.addEventListener('change', syncAnimation);
  document.addEventListener('visibilitychange', syncAnimation);
  canvas.addEventListener('pointermove', (event) => setFocus(locate(event)));
  canvas.addEventListener('pointerleave', () => setFocus(null));
  canvas.addEventListener('click', (event) => {
    const hit = locate(event);
    if (hit?.kind === 'tool') onSelect(hit.id);
    else if (hit?.kind === 'fiber') onSelect(hit.fiber.toolId);
  });

  return {
    update(
      nextSubscriptions: readonly SubscriptionId[],
      nextRanked: readonly RankedTool[],
      nextShowBlocked?: boolean,
    ) {
      subscriptions = nextSubscriptions;
      ranked = nextRanked.slice(0, TOP_TOOLS);
      showBlocked = nextShowBlocked !== false;
      routes = routesFor(subscriptions, ranked, harnesses);
      harnessNames = [...new Set(routes.flatMap(({ harness }) => (harness === null ? [] : [harness])))];
      setFocus(null);
      describe();
      layout();
      syncAnimation();
    },
    refreshTheme() {
      palette = readPalette();
      draw(0);
    },
  };
}
