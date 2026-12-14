import { MAX_COMPARE, MIN_COMPARE } from '../core/comparison.ts';
import { el } from './dom.ts';

export interface CompareRow<T> {
  label: string;
  keyValue: (h: T) => string;
  render: (h: T) => HTMLElement | string;
}

export interface CompareGroup<T> {
  title: string;
  rows: readonly CompareRow<T>[];
}

function restoreSideBySideFocus(root: HTMLElement, focusKey: string | null, count: number) {
  if (!focusKey) return;
  const direct = root.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(focusKey)}"]`);
  if (direct && !('disabled' in direct && (direct as HTMLButtonElement | HTMLSelectElement).disabled)) {
    direct.focus({ preventScroll: true });
    return;
  }
  const removeMatch = /^col-remove-(\d+)$/.exec(focusKey);
  if (removeMatch) {
    const idx = Math.min(Number(removeMatch[1]), count - 1);
    root.querySelector<HTMLElement>(`[data-focus-key="col-select-${idx}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (focusKey === 'add-select') {
    root.querySelector<HTMLElement>(`[data-focus-key="col-select-${count - 1}"]`)?.focus({ preventScroll: true });
  }
}

export function mountComparison(root: HTMLElement, content: HTMLElement, count: number) {
  const prevScrollLeft = root.querySelector<HTMLElement>('.sbs-region')?.scrollLeft ?? 0;
  const activeEl = document.activeElement instanceof HTMLElement && root.contains(document.activeElement)
    ? document.activeElement
    : null;
  const focusKey = activeEl?.dataset.focusKey ?? null;

  root.replaceChildren(content);
  if (prevScrollLeft > 0) {
    const nextRegion = root.querySelector<HTMLElement>('.sbs-region');
    if (nextRegion) nextRegion.scrollLeft = prevScrollLeft;
  }
  restoreSideBySideFocus(root, focusKey, count);
}

interface ComparisonProps<T> {
  items: readonly T[];
  selectedIds: readonly string[];
  onlyDifferences: boolean;
  onChangeSelected: (ids: string[]) => void;
  onToggleDifferences: (next: boolean) => void;
  onShare: (fallback: HTMLInputElement) => void;
  groups: readonly CompareGroup<T>[];
  itemLabel: string;
  presetBar?: HTMLElement;
  jumpToRow?: boolean;
  meta: (item: T) => HTMLElement;
}

export function renderComparison<T extends { id: string, name: string }>({
  items, selectedIds, onlyDifferences, onChangeSelected, onToggleDifferences, onShare,
  groups, itemLabel, presetBar, meta, jumpToRow,
}: ComparisonProps<T>): HTMLElement {
  const byIdMap = new Map(items.map((h) => [h.id, h] as const));
  const selected = selectedIds
    .map((id) => byIdMap.get(id))
    .filter((item): item is T => item !== undefined)
    .slice(0, MAX_COMPARE);

  const unselected = items.filter((h) => !selected.some((item) => item.id === h.id));
  const addSelect = el('select', {
    id: 'sbs-add-select',
    class: 'sbs-select',
    'aria-label': `Add ${itemLabel} to comparison`,
    'data-focus-key': 'add-select',
    disabled: selected.length >= MAX_COMPARE || unselected.length === 0,
  },
    el('option', { value: '' }, selected.length >= MAX_COMPARE ? `Maximum ${MAX_COMPARE} selected` : `+ Add ${itemLabel} to compare…`),
    ...unselected.map((h) => el('option', { value: h.id }, h.name)));

  addSelect.addEventListener('change', () => {
    const chosen = addSelect.value;
    if (!chosen || selected.length >= MAX_COMPARE) return;
    onChangeSelected([...selected.map((h) => h.id), chosen]);
  });

  const diffInput = el('input', {
    type: 'checkbox',
    role: 'switch',
    checked: onlyDifferences,
    'data-focus-key': 'diff-toggle',
  });
  diffInput.addEventListener('change', () => onToggleDifferences(diffInput.checked));

  const shareFallbackInput = el('input', {
    id: 'sbs-share-fallback',
    class: 'share-fallback sbs-share-fallback',
    type: 'url',
    'aria-label': 'Side-by-side comparison link',
    readonly: true,
    hidden: true,
  });

  const shareBtn = el('button', {
    type: 'button',
    class: 'button',
    'data-focus-key': 'share-btn',
  }, 'Copy compare link');
  shareBtn.addEventListener('click', () => onShare(shareFallbackInput));

  const toolbar = el('div', { class: 'sbs-toolbar' },
    el('div', { class: 'sbs-toolbar-left' },
      addSelect,
      el('label', { class: 'switch-label sbs-diff-toggle' }, diffInput, 'Show only differences')),
    shareBtn);

  const captionId = 'sbs-table-caption';
  const headRow = el('tr', { role: 'row' },
    el('th', { scope: 'col', role: 'columnheader', class: 'sbs-feature-col' }, 'Dimension'));

  for (let colIndex = 0; colIndex < selected.length; colIndex += 1) {
    const item = selected[colIndex];
    const swapSelect = el('select', {
      class: 'sbs-col-select',
      'aria-label': `Change column ${item.name}`,
      'data-focus-key': `col-select-${colIndex}`,
    }, ...items.map((candidate) => {
      const takenElsewhere = selected.some((other) => other.id === candidate.id && other.id !== item.id);
      return el('option', {
        value: candidate.id,
        selected: candidate.id === item.id,
        disabled: takenElsewhere,
      }, candidate.name);
    }));
    swapSelect.addEventListener('change', () => {
      const next = selected.map((other) => (other.id === item.id ? swapSelect.value : other.id));
      onChangeSelected(next);
    });

    const removeBtn = el('button', {
      type: 'button',
      class: 'sbs-remove',
      'aria-label': `Remove ${item.name} from comparison`,
      'data-focus-key': `col-remove-${colIndex}`,
      disabled: selected.length <= MIN_COMPARE,
      title: selected.length <= MIN_COMPARE ? `Keep at least ${MIN_COMPARE} items` : `Remove ${item.name}`,
    }, '×');
    removeBtn.addEventListener('click', () => {
      if (selected.length <= MIN_COMPARE) return;
      onChangeSelected(selected.filter((other) => other.id !== item.id).map((item) => item.id));
    });

    headRow.append(el('th', { scope: 'col', role: 'columnheader', class: 'sbs-record-col' },
      el('div', { class: 'sbs-col-head' },
        swapSelect,
        removeBtn),
      meta(item)));
  }

  const tbody = el('tbody', { role: 'rowgroup' });
  let visibleRowCount = 0;

  for (const group of groups) {
    const matchingRows = group.rows.filter((row) => {
      if (!onlyDifferences) return true;
      const values = new Set(selected.map((h) => row.keyValue(h)));
      return values.size > 1;
    });
    if (matchingRows.length === 0) continue;

    tbody.append(el('tr', { class: 'sbs-group-row', role: 'row' },
      el('th', { scope: 'colgroup', colSpan: selected.length + 1 },
        el('span', { class: 'sbs-group-label' }, group.title))));

    for (const row of matchingRows) {
      visibleRowCount += 1;
      tbody.append(el('tr', { role: 'row' },
        el('th', { scope: 'row', role: 'rowheader', class: 'sbs-feature-col' }, row.label),
        ...selected.map((item) => el('td', { role: 'cell', 'data-label': item.name }, row.render(item)))));
    }
  }

  if (visibleRowCount === 0) {
    tbody.append(el('tr', { role: 'row' },
      el('td', { colSpan: selected.length + 1, class: 'muted' }, 'All compared rows are identical across the selected items.')));
  }

  const table = el('table', {
    class: 'sbs-table',
    role: 'table',
    'data-cols': String(selected.length),
  },
    el('caption', { id: captionId, class: 'visually-hidden' },
      `Side-by-side comparison of ${selected.map((h) => h.name).join(', ')}`),
    el('thead', { role: 'rowgroup' }, headRow),
    tbody);

  const region = el('div', {
    class: 'sbs-region',
    role: 'region',
    tabindex: 0,
    'aria-labelledby': captionId,
  }, table);

  if (jumpToRow && visibleRowCount) {
    const headers = [...tbody.querySelectorAll<HTMLElement>('[scope="row"]')];
    const jump = el('select', { class: 'sbs-select', 'aria-label': 'Jump to a feature' },
      el('option', { value: '' }, 'Jump to a feature…'),
      ...headers.map((header, index) => el('option', { value: index }, header.textContent)));
    jump.addEventListener('change', () => {
      if (!jump.value) return;
      const target = headers[Number(jump.value)];
      jump.value = '';
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'center', inline: 'nearest' });
    });
    toolbar.prepend(jump);
  }

  return el('div', { class: 'studio-block sbs-stage' },
    presetBar,
    toolbar,
    shareFallbackInput,
    region);
}
