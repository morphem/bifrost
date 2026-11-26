import { SUBSCRIPTION_META } from '../core/scoring.ts';
import type { HarnessRecord, RankedTool, SemanticTone, SubscriptionId } from '../core/types.ts';

type Point = { x: number; y: number };
type Curve = readonly [Point, Point, Point, Point];
type Route = { subscription: SubscriptionId; harness: string; toolId: string; tone: SemanticTone };
type Fiber = Route & { curves: [Curve, Curve]; path: Path2D };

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

const EMPTY_ROUTE = 'No compatible route';
const COMPACT_PLANS: Record<SubscriptionId, string> = {
  'chatgpt-plus': 'OpenAI',
  'claude-pro': 'Claude',
  'google-ai-pro': 'Antigravity',
  'github-copilot': 'Copilot',
  cursor: 'Cursor',
  'opencode-go': 'OpenCode Go',
  'api-keys': 'API keys',
};

function routesFor(
  subscriptions: readonly SubscriptionId[],
  ranked: readonly RankedTool[],
  harnesses: readonly HarnessRecord[],
): Route[] {
  return ranked.flatMap(({ tool }) => subscriptions.map((subscription) => {
    const route = tool.subscriptions[subscription];
    let tone = route.tone;
    if (tone === 'dim' && route.level === 'no') tone = 'violet';
    if (tone === 'cyan' && route.level !== 'yes') tone = 'dim';
    if (tone === 'cyan' && /\bdelegat(?:e|ed|es|ion)\b/i.test(route.summary)) tone = 'sky';
    let harness = EMPTY_ROUTE;

    if (route.level !== 'no') {
      const matcher = PLAN_HARNESS[subscription];
      const reference = tool.harnesses.find((name) => {
        const record = harnesses.find(({ id }) => id === name);
        return matcher.test(record?.name ?? name);
      });
      const name = harnesses.find(({ id }) => id === reference)?.name ?? reference;
      harness = name ?? PLAN_FALLBACK_HARNESS[subscription];
      if (subscription === 'google-ai-pro' && !name && /\bgemini[ -]cli\b/i.test(route.summary)) {
        harness = 'Gemini CLI';
      }
    }

    return { subscription, harness, toolId: tool.id, tone };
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

export function createOpticalRouter(
  canvas: HTMLCanvasElement,
  harnesses: readonly HarnessRecord[],
  onAudit: (id: string) => void,
) {
  const context = canvas.getContext('2d');
  if (!context) {
    canvas.hidden = true;
    return { update() {}, refreshTheme() {} };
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
  let width = 0;
  let height = 0;
  let scale = 1;
  let frame = 0;
  let onscreen = false;
  let hovered: Route | null = null;
  let highlightedTool: string | null = null;

  function readPalette() {
    const css = getComputedStyle(canvas);
    return {
      tones: new Map(tones.map((tone) => [tone, css.getPropertyValue(`--${tone}`).trim()])),
      panel: css.getPropertyValue('--raise').trim(),
      text: css.getPropertyValue('--text').trim(),
      dim: css.getPropertyValue('--dim').trim(),
    };
  }

  function columns() {
    return {
      input: Math.min(120, width * .24),
      middle: width * .5,
      output: width * (width < 440 ? .73 : .77),
    };
  }

  function row(index: number, count: number): number {
    return 62 + ((height - 84) * (index + .5)) / Math.max(count, 1);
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
    ctx.font = `600 ${width < 440 ? 11 : 12}px system-ui, sans-serif`;
    const middleWidth = new Map(harnessNames.map((name) => [name,
      Math.min(ctx.measureText(name).width, width * .23) / 2 + 10]));
    fibers = routes.map((route) => {
      const from = { x: input, y: row(subscriptions.indexOf(route.subscription), subscriptions.length) };
      const centerY = row(harnessNames.indexOf(route.harness), harnessNames.length);
      const half = middleWidth.get(route.harness) ?? 0;
      const to = { x: output, y: row(ranked.findIndex(({ tool }) => tool.id === route.toolId), ranked.length) };
      const curves: [Curve, Curve] = [
        curve(from, { x: middle - half, y: centerY }),
        curve({ x: middle + half, y: centerY }, to),
      ];
      return { ...route, curves, path: pathFor(curves) };
    });
    draw(0);
  }

  function dot(x: number, y: number, radius: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFiber(fiber: Fiber, time: number, index: number) {
    const active = highlightedTool === fiber.toolId && (!hovered
      || (hovered.subscription === fiber.subscription && hovered.harness === fiber.harness));
    const color = palette.tones.get(fiber.tone) ?? palette.dim;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.setLineDash(fiber.tone === 'violet' || fiber.tone === 'dim' ? [4, 5] : []);
    ctx.lineWidth = active ? 7 : 4;
    ctx.globalAlpha = active ? .19 : highlightedTool ? .025 : .085;
    ctx.stroke(fiber.path);
    ctx.lineWidth = active ? 2.2 : 1.15;
    ctx.globalAlpha = active ? .98 : highlightedTool ? .13 : .56;
    ctx.stroke(fiber.path);
    ctx.setLineDash([]);

    if (time && fiber.tone !== 'violet' && fiber.tone !== 'dim' && (!highlightedTool || active)) {
      const progress = ((time / 4500) + index * .173) % 1;
      const segment = progress < .5 ? 0 : 1;
      const p = pointOn(fiber.curves[segment], progress * 2 - segment);
      ctx.fillStyle = color;
      ctx.globalAlpha = .17;
      dot(p.x, p.y, active ? 6 : 4);
      ctx.globalAlpha = .95;
      dot(p.x, p.y, active ? 2.9 : 2);
    }
    ctx.globalAlpha = 1;
  }

  function draw(time: number) {
    if (!width || !height) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const { input, middle, output } = columns();

    ctx.font = `${width < 440 ? 9 : 11}px ui-monospace, monospace`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.dim;
    ctx.textAlign = 'left';
    ctx.fillText('SUBSCRIPTIONS', 14, 26);
    ctx.textAlign = 'center';
    ctx.fillText('HARNESSES', middle, 26);
    ctx.textAlign = 'right';
    ctx.fillText('TOP TOOLS', width - 14, 26);

    fibers.forEach((fiber, index) => drawFiber(fiber, time, index));

    ctx.font = `600 ${width < 440 ? 11 : 12}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.dim;
    const message = !ranked.length ? 'No tools match these filters.' : 'Select a subscription to trace its routes.';
    if (!fibers.length) ctx.fillText(message, middle, height / 2, width * .46);

    subscriptions.forEach((id, index) => {
      const y = row(index, subscriptions.length);
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.text;
      const label = width < 440 ? COMPACT_PLANS[id] : SUBSCRIPTION_META[id].shortLabel;
      ctx.fillText(label, input - 7, y, input - 12);
      ctx.fillStyle = palette.dim;
      dot(input, y, 3);
    });

    harnessNames.forEach((name, index) => {
      const y = row(index, harnessNames.length);
      const textWidth = Math.min(ctx.measureText(name).width, width * .23);
      ctx.fillStyle = palette.panel;
      ctx.fillRect(middle - textWidth / 2 - 8, y - 8, textWidth + 16, 16);
      ctx.textAlign = 'center';
      ctx.fillStyle = palette.text;
      ctx.fillText(name, middle, y, textWidth);
    });

    ranked.forEach(({ tool, score }, index) => {
      const y = row(index, ranked.length);
      ctx.textAlign = 'left';
      ctx.fillStyle = highlightedTool === tool.id ? palette.tones.get('cyan') ?? palette.text : palette.text;
      dot(output, y, highlightedTool === tool.id ? 5 : 3);
      ctx.fillText(tool.name, output + 10, y - 5, width - output - 19);
      ctx.fillStyle = palette.dim;
      ctx.fillText(`${score}/100`, output + 10, y + 10);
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
      && fibers.some(({ tone }) => tone !== 'violet' && tone !== 'dim')) {
      frame = requestAnimationFrame(animate);
    }
  }

  function locate(event: PointerEvent | MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { output } = columns();
    const endpoint = x >= output - 7
      ? ranked.find((_, index) => Math.abs(row(index, ranked.length) - y) < 20)
      : undefined;
    if (endpoint) return { toolId: endpoint.tool.id, route: null };

    ctx.save();
    ctx.resetTransform();
    ctx.lineWidth = 10;
    const route = fibers.find(({ path }) => ctx.isPointInStroke(path, x, y)) ?? null;
    ctx.restore();
    return { toolId: route?.toolId ?? null, route };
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
  canvas.addEventListener('pointermove', (event) => {
    const hit = locate(event);
    highlightedTool = hit.toolId;
    hovered = hit.route;
    canvas.classList.toggle('router-hit', Boolean(highlightedTool));
    if (!frame) draw(0);
  });
  canvas.addEventListener('pointerleave', () => {
    highlightedTool = null;
    hovered = null;
    canvas.classList.remove('router-hit');
    if (!frame) draw(0);
  });
  canvas.addEventListener('click', (event) => {
    const { toolId } = locate(event);
    if (toolId) onAudit(toolId);
  });

  return {
    update(nextSubscriptions: readonly SubscriptionId[], nextRanked: readonly RankedTool[]) {
      subscriptions = nextSubscriptions;
      ranked = nextRanked.slice(0, 4);
      routes = routesFor(subscriptions, ranked, harnesses);
      harnessNames = [...new Set(routes.map(({ harness }) => harness))];
      hovered = null;
      highlightedTool = null;
      canvas.classList.remove('router-hit');
      layout();
      syncAnimation();
    },
    refreshTheme() {
      palette = readPalette();
      draw(0);
    },
  };
}
