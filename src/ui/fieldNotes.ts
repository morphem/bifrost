import { AXIS_META } from '../core/scoring.ts';
import type { AxisBreakdown, FieldNote, FieldNoteProvenance } from '../core/types.ts';
import { el, link } from './dom.ts';

const PROVENANCE_LABELS: Record<FieldNoteProvenance, string> = {
  lab: 'Lab',
  practitioner: 'Practitioner',
  'issue-tracker': 'Issue tracker',
  vendor: 'Vendor',
};

const STALE_AFTER_MS = 180 * 24 * 60 * 60 * 1000;

export interface FieldNoteCounts {
  praise: number;
  friction: number;
  caveat: number;
}

export function countFieldNotes(notes: readonly FieldNote[]): FieldNoteCounts {
  const counts: FieldNoteCounts = { praise: 0, friction: 0, caveat: 0 };
  for (const note of notes) counts[note.kind] += 1;
  return counts;
}

/** Text form of the counts, for example "3 praise · 2 friction · 1 caveat". Zero caveats are omitted. */
export function fieldNoteCountText({ praise, friction, caveat }: FieldNoteCounts): string {
  const parts = [`${praise} praise`, `${friction} friction`];
  if (caveat) parts.push(`${caveat} ${caveat === 1 ? 'caveat' : 'caveats'}`);
  return parts.join(' · ');
}

/**
 * One-line summary for a verdict card: "▲ 3 praise · ▼ 2 friction". It is a paragraph, not a link,
 * because the card already has one stretched link.
 */
export function cardFieldSummary(notes: readonly FieldNote[]): HTMLElement | null {
  if (!notes.length) return null;
  const counts = countFieldNotes(notes);
  return el('p', { class: 'card-field-summary' },
    el('span', { class: 'visually-hidden' }, `Field notes: ${fieldNoteCountText(counts)}.`),
    el('span', { class: 'praise-count', 'aria-hidden': 'true' }, `▲ ${counts.praise} praise`),
    el('span', { 'aria-hidden': 'true' }, '·'),
    el('span', { class: 'friction-count', 'aria-hidden': 'true' }, `▼ ${counts.friction} friction`),
    counts.caveat ? el('span', { 'aria-hidden': 'true' }, '·') : null,
    counts.caveat ? el('span', { 'aria-hidden': 'true' },
      `${counts.caveat} ${counts.caveat === 1 ? 'caveat' : 'caveats'}`) : null);
}

function noteItem(note: FieldNote, gapAxes: ReadonlySet<string>, now: number): HTMLElement {
  const stale = now - Date.parse(note.observedAt) > STALE_AFTER_MS;
  const affectsPriority = note.axes.some((axis) => gapAxes.has(axis));
  const source = link(note.source.label, note.source.url);
  source.append(el('span', { 'aria-hidden': 'true' }, ' ↗'));
  const month = note.observedAt.slice(0, 7);
  return el('li', { class: 'field-note', 'data-kind': note.kind },
    el('p', { class: 'field-note-claim' },
      note.kind === 'caveat' ? el('span', { class: 'visually-hidden' }, 'Caveat: ') : null,
      note.claim),
    el('div', { class: 'field-note-meta' },
      ...note.axes.map((axis) => el('span', { class: 'axis-chip' }, AXIS_META[axis].shortLabel)),
      el('span', { class: 'provenance-badge', 'data-provenance': note.provenance }, PROVENANCE_LABELS[note.provenance]),
      el('time', { class: 'field-note-date', datetime: note.observedAt, 'data-stale': stale },
        stale ? `${month} · older than 6 months` : month),
      note.version ? el('span', {}, note.version) : null,
      affectsPriority ? el('span', { class: 'priority-flag' }, 'Affects your priority') : null,
      source),
    note.context ? el('details', { class: 'field-note-context' },
      el('summary', {}, 'Context'), el('p', {}, note.context)) : null);
}

function noteColumn(kind: 'praise' | 'friction', title: string, notes: readonly FieldNote[],
  gapAxes: ReadonlySet<string>, now: number): HTMLElement {
  return el('div', { class: 'field-notes-column', 'data-kind': kind },
    el('h3', {}, title),
    notes.length
      ? el('ul', { class: 'field-notes-list' }, ...notes.map((note) => noteItem(note, gapAxes, now)))
      : el('p', { class: 'field-notes-empty' }, 'No notes yet.'));
}

/** "From the field" section for a tool guide page. */
export function fieldNotesSection(notes: readonly FieldNote[], axisBreakdown: readonly AxisBreakdown[]): HTMLElement {
  const gapAxes = new Set(axisBreakdown.filter(({ gap }) => gap > 0).map(({ axis }) => axis));
  const now = Date.now();
  const praise = notes.filter(({ kind }) => kind === 'praise');
  const friction = notes.filter(({ kind }) => kind !== 'praise');
  return el('section', {
    id: 'field-notes', class: 'tool-section field-notes-section studio-block', 'aria-labelledby': 'field-notes-title',
  },
    el('header', { class: 'field-notes-head' },
      el('h2', { id: 'field-notes-title' }, 'From the field'),
      notes.length ? el('p', { class: 'field-notes-count' }, fieldNoteCountText(countFieldNotes(notes))) : null),
    notes.length
      ? el('div', { class: 'field-notes-grid' },
        noteColumn('praise', 'Works well', praise, gapAxes, now),
        noteColumn('friction', 'Friction & caveats', friction, gapAxes, now))
      : el('p', { class: 'field-notes-empty' }, 'No sourced field notes for this tool yet.'));
}
