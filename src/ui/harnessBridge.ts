import { MAX_COMPARE, MIN_COMPARE, setComparison } from '../core/comparison.ts';
import type { HarnessRecord, ToolRecord } from '../core/types.ts';
import { HARNESSES } from '../data/index.ts';
import { el, link } from './dom.ts';
import { harnessUrl } from './tables.ts';

function compareLink(ids: string[]) {
  const params = new URLSearchParams();
  setComparison(params, ids, false);
  return '../../harnesses/#' + params;
}

export function harnessBridge(tool: ToolRecord) {
  const records = tool.harnesses.map((id) => HARNESSES.find((row) => row.id === id)!);
  const clients = records.filter((row) => row.kind === 'harness');
  const choose = clients.length > MAX_COMPARE;
  const compare = el('a', { class: 'button', hidden: true });
  const status = el('p', { class: 'muted', role: 'status' });
  const inputs: HTMLInputElement[] = [];

  function update() {
    const ids = choose ? inputs.filter((input) => input.checked).map((input) => input.value) : clients.map((c) => c.id);
    for (const input of inputs) input.disabled = ids.length >= MAX_COMPARE && !input.checked;
    if (choose) status.textContent = `${ids.length} of ${clients.length} selected. Choose 2 to 4.`;
    compare.hidden = ids.length < MIN_COMPARE;
    if (compare.hidden) compare.removeAttribute('href');
    else compare.href = compareLink(ids);
    compare.textContent = `Compare ${ids.length} harnesses`;
  }

  function row(record: HarnessRecord) {
    const upstream = link(record.kind === 'protocol' ? 'Protocol ↗' : 'Source ↗', harnessUrl(record));
    upstream.setAttribute('aria-label', `${record.name} upstream source`);
    const select = choose && record.kind === 'harness'
      ? el('input', { type: 'checkbox', value: record.id, 'aria-label': `Compare ${record.name}` }) : null;
    if (select) {
      inputs.push(select);
      select.addEventListener('change', update);
    }
    const title = record.kind === 'protocol' ? el('span', {}, record.name)
      : el('a', { href: `../../harnesses/#entry-${record.id}` }, record.name);
    return el('li', {}, select ? el('label', {}, select) : null, title, upstream);
  }

  const list = el('ul', { class: 'harness-choices' }, ...records.map(row));
  update();
  return el('section', { class: 'guide-bridge' },
    el('h3', {}, 'Supported harnesses'),
    el('p', {}, 'Open a harness to see how it fits your saved filters.'),
    list, choose ? status : null, compare);
}
