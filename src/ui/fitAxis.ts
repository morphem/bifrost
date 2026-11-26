import { AXIS_META } from '../core/scoring.ts';
import type { AxisBreakdown } from '../core/types.ts';
import { el, svg } from './dom.ts';

export function renderFitAxes(axes: readonly AxisBreakdown[]): HTMLElement {
  const header = el('div', { class: 'fit-axes-head', 'aria-hidden': 'true' },
    el('span', {}, 'Axis'),
    el('span', {}, 'Tool vs target'),
    el('span', { class: 'fit-axes-head-score' }, 'Score'));

  const list = el('ul', { class: 'fit-axes', 'aria-label': 'Tool capability versus your priority on each axis' },
    ...axes.map(({ axis, target, capability, gap }) => {
      const label = AXIS_META[axis].shortLabel;
      const track = svg('svg', { viewBox: '0 0 112 16', 'aria-hidden': 'true' });
      track.append(
        svg('line', { x1: 6, x2: 106, y1: 8, y2: 8, stroke: 'var(--track)', 'stroke-width': 2 }),
        svg('line', {
          x1: 6, x2: capability + 6, y1: 8, y2: 8,
          stroke: 'var(--cyan)', opacity: .35, 'stroke-width': 2,
        }),
      );
      if (gap > 0) {
        track.append(svg('line', {
          x1: capability + 6, x2: target + 6, y1: 8, y2: 8,
          stroke: 'var(--violet)', 'stroke-width': 4,
        }));
      }
      track.append(
        svg('circle', { cx: capability + 6, cy: 8, r: 3, fill: gap > 0 ? 'var(--violet)' : 'var(--cyan)' }),
        svg('circle', { cx: target + 6, cy: 8, r: 4.7, fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.2 }),
      );

      const delta = target === 0
        ? el('span', { class: 'axis-delta', 'data-state': 'off' }, '—')
        : gap > 0
          ? el('span', { class: 'axis-delta', 'data-state': 'gap' }, `−${gap}`)
          : el('span', { class: 'axis-delta', 'data-state': 'fit' }, '✓');

      const summary = target === 0
        ? `Tool capability ${capability} of 100. Priority off.`
        : gap > 0
          ? `Tool capability ${capability} of 100, which is ${gap} points below your target of ${target}.`
          : `Tool capability ${capability} of 100, meeting your target of ${target}.`;

      return el('li', { title: summary },
        el('span', {}, label),
        track,
        el('span', { class: 'axis-values', 'aria-hidden': 'true' },
          el('span', { class: 'axis-score' }, String(capability)),
          delta),
        el('span', { class: 'visually-hidden' }, summary));
    }));

  return el('div', { class: 'fit-axes-wrap' }, header, list);
}
