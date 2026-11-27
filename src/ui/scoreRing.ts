import { el, svg } from './dom.ts';

/**
 * Circular fit score (0–100). The SVG and the visible number are hidden from assistive
 * technology; the screen-reader label carries the value.
 */
export function scoreRing(score: number, srLabel = `Fit score ${score} of 100`): HTMLElement {
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const ring = svg('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' });
  ring.append(
    svg('circle', { cx: 24, cy: 24, r: 20, fill: 'none', stroke: 'var(--track)', 'stroke-width': 3 }),
    svg('circle', {
      cx: 24, cy: 24, r: 20, fill: 'none', stroke: 'var(--cyan)', 'stroke-width': 3,
      pathLength: 100, 'stroke-dasharray': `${value} 100`, 'stroke-linecap': 'round',
      transform: 'rotate(-90 24 24)',
    }),
  );
  return el('div', { class: 'score-ring' }, ring,
    el('strong', { 'aria-hidden': 'true' }, value),
    el('span', { class: 'visually-hidden' }, srLabel));
}
