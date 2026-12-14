import { playbookHost, playbooks } from '../data/playbooks.ts';
import { el } from './dom.ts';

export function playbookIndex(base: string) {
  return el('nav', { class: 'section-actions guide-index', 'aria-label': 'Paseo playbooks' },
    el('strong', {}, 'Paseo playbooks'),
    ...playbooks.map((book) => el('a', { href: `${base}tools/${playbookHost}/#${book.id}` }, book.title)));
}
