import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { themeScript } from './check-links.mjs';

// Link previews need absolute URLs. Vite copies public/ to the dist root without content hashes.
const ORIGIN = 'https://bifrost.blinkneuron.eu';
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

function previewMeta(tool) {
  const url = ORIGIN + '/tools/' + tool.id + '/';
  // Use the site image when a tool has no preview image in public/og/tools/.
  const imagePath = existsSync(join('public/og/tools', tool.id + '.jpg')) ? '/og/tools/' + tool.id + '.jpg' : '/og/bifrost.jpg';
  const image = ORIGIN + imagePath;
  const title = escapeHtml(tool.name + ' — Bifrost');
  const description = escapeHtml(tool.tagline);
  const alt = escapeHtml(tool.name + ' hardware-macro card art');
  return `<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Bifrost · BlinkNeuron">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">`;
}

function toolPage(tool, themeBlock) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(tool.name)} — Bifrost</title>
<meta name="description" content="${escapeHtml(tool.tagline)}">
<meta name="color-scheme" content="light dark">
${previewMeta(tool)}
${themeBlock}
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../src/styles/main.css">
<link rel="stylesheet" href="../../src/usage.css">
<script type="module" src="../../src/usage.js"></script>
</head>

<body data-tool-id="${tool.id}">
<a class="skip-link" href="#tool-page-root">Skip to content</a>
<header class="masthead page-width">
  <div class="wordmark-row">
    <!-- Sibling bar: a static copy of the table in xreal/brand-blinkneuron.md, "Sibling bar".
         tests/siblings.test.ts compares the two. Never fetch this list at run time. -->
    <nav class="siblings" aria-label="BlinkNeuron services">
      <a class="wordmark" href="https://blinkneuron.eu" title="BlinkNeuron home"><span>blink</span><b>neuron</b></a>
      <span class="sep" aria-hidden="true">·</span>
      <a href="https://kvasir.blinkneuron.eu" title="Which AI agent to start, from live benchmarks" data-name="Kvasir">Kvasir</a>
      <span class="sep" aria-hidden="true">·</span>
      <a href="https://bifrost.blinkneuron.eu" title="AI agent control planes, compared" aria-current="page" data-name="Bifrost">Bifrost</a>
      <span class="sep" aria-hidden="true">·</span>
      <a href="https://edda.blinkneuron.eu" title="Official AI Model Cards and System Cards" data-name="Edda">Edda</a>
    </nav>
    <button class="theme-button" id="theme" type="button" aria-label="Switch theme" hidden>
      <svg class="theme-moon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M20.7 14.2A8.6 8.6 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z"/>
      </svg>
      <svg class="theme-sun" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2"/>
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4m0-13.4-1.4 1.4M6.7 17.3l-1.4 1.4"/>
      </svg>
    </button>
  </div>
  <div class="local-nav">
    <nav class="layer-switch" aria-label="Bifrost layers">
      <a href="../../" aria-current="page">Control Planes</a>
      <a href="../../harnesses/">Harnesses</a>
    </nav>
    <nav class="masthead-nav" aria-label="Site links">
      <a href="../../">Back to Bifrost</a>
    </nav>
  </div>
</header>

<main id="tool-page-root" class="page-width" tabindex="-1">
  <article class="page-section">
    <h1>${escapeHtml(tool.name)}</h1>
    <p>${escapeHtml(tool.tagline)}</p>
    <h2>Best fit</h2>
    <p>${escapeHtml(tool.bestFor)}</p>
    <h2>Limitations</h2>
    <p>${escapeHtml(tool.keyGap)}</p>
    <h2>Sources checked on ${escapeHtml(tool.verifiedAt)}</h2>
    <ul>${tool.sources.map(({ label, url }) =>
      `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`).join('')}</ul>
  </article>
</main>

<div class="page-width" data-usage="tool" hidden></div>
<footer class="site-footer page-width">
  <div class="wordmark"><span>blink</span><b>neuron</b></div>
  <p>Krzysztof Prawdzik · BlinkNeuron</p>
  <nav aria-label="BlinkNeuron ecosystem">
    <button class="text-button footer-changelog" id="changelog-link" type="button">Changelog</button>
    <a href="../../harnesses/">Harnesses</a>
    <a href="https://kvasir.blinkneuron.eu">Kvasir</a>
    <a href="https://edda.blinkneuron.eu">Edda</a>
    <a href="https://blinkneuron.eu">blinkneuron.eu</a>
  </nav>
</footer>
<dialog class="news-dialog" id="changelog-dialog" closedby="any" aria-labelledby="changelog-title">
  <div class="news-head">
    <div>
      <p class="eyebrow" id="changelog-kicker">Bifrost</p>
      <h2 id="changelog-title">What's new</h2>
    </div>
    <button class="icon-button" id="changelog-close" type="button" aria-label="Close changelog">×</button>
  </div>
  <div class="news-body" id="changelog-body"></div>
  <div class="news-foot">
    <button class="button primary-button" id="changelog-ok" type="button">Got it</button>
  </div>
</dialog>
<script type="module" src="../../src/toolPage.ts"></script>
</body>
</html>
`;
}

try {
  const tools = JSON.parse(readFileSync('src/data/tools.json', 'utf8'));
  const { block } = themeScript(readFileSync('index.html', 'utf8'), 'index.html');
  const pages = new Map();

  for (const tool of tools) {
    if (typeof tool.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.id) || pages.has(tool.id)) {
      throw new Error('src/data/tools.json: Use a unique lowercase slug for each tool ID. Found ' + JSON.stringify(tool.id) + '.');
    }
    pages.set(tool.id, toolPage(tool, block));
  }

  mkdirSync('tools', { recursive: true });
  const links = tools.map((tool) =>
    `<li><a href="./tools/${tool.id}/">${escapeHtml(tool.name)}</a> — ${escapeHtml(tool.tagline)}</li>`);
  writeFileSync('tools/directory.inc', `<ul>${links.join('\n')}</ul>`);
  const paths = ['/', '/harnesses/', ...Array.from(pages.keys(), (id) => `/tools/${id}/`)];
  const entries = paths.map((path) => `  <url><loc>${ORIGIN}${path}</loc></url>`);
  writeFileSync('public/sitemap.xml', [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'));

  for (const [id, html] of pages) {
    const directory = join('tools', id);
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'index.html'), html);
  }
  for (const entry of readdirSync('tools', { withFileTypes: true })) {
    if (entry.isDirectory() && !pages.has(entry.name)) {
      rmSync(join('tools', entry.name), { recursive: true });
    }
  }

  console.log('Generated ' + pages.size + ' tool pages.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
