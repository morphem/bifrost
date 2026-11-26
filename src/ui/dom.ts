import type { SemanticTone, SourceRef, SupportLevel, ToolCategory } from '../core/types.ts';

type Attributes = Record<string, string | number | boolean>;
type Child = Node | string | number | null | undefined;

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  'control-plane': 'Control planes',
  'autonomous-bot': 'Autonomous bots',
  'acp-editor': 'ACP editors & harnesses',
};

export const SUPPORT_LABELS: Record<SupportLevel, string> = {
  yes: 'Supported',
  partial: 'Conditional',
  caution: 'Caution',
  no: 'Unavailable',
  unverified: 'Unverified',
};

const SUPPORT_TONES: Record<SupportLevel, SemanticTone> = {
  yes: 'cyan',
  partial: 'amber',
  caution: 'amber',
  no: 'violet',
  unverified: 'dim',
};

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Attributes = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== false) node.setAttribute(name, value === true ? '' : String(value));
  }
  for (const child of children) {
    if (child == null) continue;
    if (child instanceof Node) {
      node.appendChild(child);
    } else {
      const content = document.createTextNode('');
      content.textContent = String(child);
      node.appendChild(content);
    }
  }
  return node;
}

export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Attributes,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) {
    node.setAttribute(name, String(value));
  }
  return node;
}

export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node as T;
}

export function link(label: string, url: string): HTMLAnchorElement {
  const parsed = URL.parse ? URL.parse(url) : parseUrl(url);
  const href = parsed?.protocol === 'https:' || parsed?.protocol === 'http:' ? parsed.href : undefined;
  return href
    ? el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, label)
    : el('a', {}, label);
}

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

export function sourceList(sources: readonly SourceRef[]): HTMLUListElement {
  return el('ul', { class: 'source-list' },
    ...sources.map(({ label, url }) => el('li', {}, link(label, url))));
}

export function badge(label: string, tone: SemanticTone = 'dim'): HTMLSpanElement {
  return el('span', { class: 'badge', 'data-tone': tone }, label);
}

export function support(level: SupportLevel, tone = SUPPORT_TONES[level]): HTMLSpanElement {
  return badge(SUPPORT_LABELS[level], tone);
}

export function descriptionList(entries: ReadonlyArray<readonly [string, Child]>): HTMLDListElement {
  return el('dl', { class: 'description-list' },
    ...entries.map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value))));
}
