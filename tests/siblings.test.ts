import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';

const CURRENT = 'Bifrost';
const BRAND = resolve(import.meta.dirname, '..', '..', 'xreal', 'brand-blinkneuron.md');

// (name, URL, title text), in the order of the brand table. The wordmark row comes first.
const SIBLINGS: readonly [string, string, string][] = [
  ['blinkneuron', 'https://blinkneuron.eu', 'BlinkNeuron home'],
  ['Kvasir', 'https://kvasir.blinkneuron.eu', 'Which AI agent to start, from live benchmarks'],
  ['Bifrost', 'https://bifrost.blinkneuron.eu', 'AI agent control planes, compared'],
  ['Edda', 'https://edda.blinkneuron.eu', 'Official AI Model Cards and System Cards'],
];

interface BarLink {
  text: string;
  href: string | undefined;
  title: string | undefined;
  current: string | undefined;
}

function parseSiblingBar(html: string): { navCount: number; links: BarLink[] } {
  const navMatches = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/gi)]
    .filter((match) => /\baria-label\s*=\s*"BlinkNeuron services"/.test(match[1]));
  if (navMatches.length !== 1) return { navCount: navMatches.length, links: [] };

  const links: BarLink[] = [];
  for (const match of navMatches[0][2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = match[1];
    const attr = (name: string) => {
      const found = attrs.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i'));
      return found ? found[1] : undefined;
    };
    const text = match[2].replace(/<[^>]+>/g, '').trim();
    links.push({ text, href: attr('href'), title: attr('title'), current: attr('aria-current') });
  }
  return { navCount: navMatches.length, links };
}

test('index.html, harnesses/index.html, the tool-page generator, and any generated tool pages carry the exact BlinkNeuron sibling bar', () => {
  const pages = ['index.html', 'harnesses/index.html', 'scripts/generate-tool-pages.mjs', ...globSync('tools/*/index.html').sort()];
  for (const file of pages) {
    const bar = parseSiblingBar(readFileSync(file, 'utf8'));
    assert.equal(bar.navCount, 1, `${file}: expected one BlinkNeuron services nav`);
    assert.deepEqual(
      bar.links.map((a) => [a.text, a.href, a.title]),
      SIBLINGS,
      `${file}: sibling bar links differ from SIBLINGS`,
    );
    assert.deepEqual(
      bar.links.filter((a) => a.current === 'page').map((a) => a.text),
      [CURRENT],
      `${file}: expected ${CURRENT} to carry aria-current="page"`,
    );
  }
});

test('SIBLINGS matches xreal/brand-blinkneuron.md when xreal is present', (context) => {
  if (!existsSync(BRAND)) {
    context.skip('xreal is not cloned next to this repository');
    return;
  }
  const text = readFileSync(BRAND, 'utf8');
  const section = text.split('## Sibling bar', 2)[1].split('\n## ', 2)[0];
  const rows = [...section.matchAll(/^\|\s*(—|\d+)\s*\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|$/gm)];
  assert.ok(rows.length >= 2 && rows[0][1] === '—');
  assert.deepEqual(rows.slice(1).map((r) => r[1]), rows.slice(1).map((_, i) => String(i + 1)));
  const table = rows.map(([, , name, url, title]) => [
    name.replace(/`|\s*\(wordmark\)/g, ''),
    url,
    title,
  ]);
  assert.deepEqual(table, SIBLINGS);
});
