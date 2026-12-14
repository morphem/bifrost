import { encodeHarnessFragment } from '../core/harnessFilter.ts';
import { withPlaneComparison } from '../core/planeComparison.ts';
import { FIELD_NOTES } from '../data/index.ts';
import { checked, clients, clientSources, playbooks, type Playbook } from '../data/playbooks.ts';
import { el, link, sourceList } from './dom.ts';

function snippet(label: string, text: string) {
  const code = el('code', {}, text);
  const button = el('button', { type: 'button', class: 'button' }, label);
  const result = el('span', { role: 'status', class: 'muted' });
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      result.textContent = 'Copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      result.textContent = 'Copy the selected text.';
    }
  });
  return el('div', { class: 'guide-copy' }, code, button, result);
}

function guide(book: Playbook) {
  const note = FIELD_NOTES.find(({ id }) => id === book.fieldNote);
  const comparison = encodeHarnessFragment({
    mode: 'individual', sanctionedOnly: true, requirements: [], providers: clients.map((c) => c.providerId),
  }, 'auth', clients.map((c) => c.harnessId));
  return el('details', { id: book.id, class: 'guide-card', open: location.hash === '#' + book.id },
    el('summary', {}, book.title),
    el('div', { class: 'guide-body' },
      el('dl', { class: 'guide-roles' }, ...clients.map((client, i) =>
        el('div', {}, el('dt', {}, book.roles[i]), el('dd', {}, client.name)))),
      el('p', { class: 'guide-warning' }, book.boundary),
      el('ol', {}, ...book.steps.map(({ text, copy, label }) =>
        el('li', {}, text, copy && label ? snippet(label, copy) : null))),
      el('aside', {}, el('p', {}, book.caution),
        note ? el('p', {}, link(`Field report · ${note.observedAt}`, note.source.url), ' · ', note.claim) : null),
      el('div', { class: 'section-actions' },
        el('a', { class: 'button', href: '../../' + withPlaneComparison('', book.planes, false) }, 'Compare control planes'),
        el('a', { class: 'button', href: '../../harnesses/' + comparison }, 'Compare these two harnesses'),
        el('a', { class: 'button', href: '../../#studio' }, 'Return to your tool filters')),
      el('details', {}, el('summary', {}, `Sources checked ${checked}`), sourceList([...book.sources, ...clientSources]))));
}

export function playbookSection() {
  const cards = playbooks.map(guide);
  window.addEventListener('hashchange', () => {
    const target = cards.find((card) => location.hash === '#' + card.id);
    if (target) target.open = true;
  });
  return el('section', { class: 'page-section guide-stack', 'aria-labelledby': 'playbook-title' },
    el('p', { class: 'eyebrow' }, 'Paseo playbooks · One operator'),
    el('h2', { id: 'playbook-title' }, 'Try a workflow'),
    ...cards);
}
