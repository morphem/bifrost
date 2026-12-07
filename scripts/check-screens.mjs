// Screen check for the built site in dist/. Run it after `npm run build` and
// `npm run render:nginx`, usually on X1-255 through `scripts/x1-run screens`.
//
//   node scripts/check-screens.mjs [output-directory]
//
// The script serves dist/ with `vite preview`, applies the production Content-Security-Policy
// from nginx.generated.conf to every document, and opens the home page and three tool pages in
// the dark theme, the light theme, and a 390 px phone viewport. It saves one screenshot per
// view. It fails when a page logs a console error, throws, violates the CSP, or scrolls
// sideways.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright';

const outDir = process.argv[2] ?? 'screens';
mkdirSync(outDir, { recursive: true });

const csp = readFileSync('nginx.generated.conf', 'utf8').match(/Content-Security-Policy "([^"]+)"/)?.[1];
if (!csp) throw new Error('No Content-Security-Policy in nginx.generated.conf. Run `npm run render:nginx` first.');

const port = await new Promise((resolve) => {
  const server = createServer().listen(0, '127.0.0.1', () => {
    const { port: free } = server.address();
    server.close(() => resolve(free));
  });
});
const origin = `http://127.0.0.1:${port}`;
const preview = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
  stdio: 'ignore',
});

async function waitForServer() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      if ((await fetch(origin)).ok) return;
    } catch {
      // The server is not ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('vite preview did not start.');
}

const VIEWS = [
  { name: 'desktop-dark', width: 1600, height: 1000, theme: 'dark' },
  { name: 'desktop-light', width: 1600, height: 1000, theme: 'light' },
  { name: 'phone-dark', width: 390, height: 900, theme: 'dark' },
];
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'harnesses', path: '/harnesses/' },
  { name: 'paseo', path: '/tools/paseo/' },
  { name: 'orca', path: '/tools/orca/' },
  { name: 'happier', path: '/tools/happier/' },
];

const failures = [];
let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  for (const view of VIEWS) {
    const context = await browser.newContext({ viewport: { width: view.width, height: view.height } });
    await context.addInitScript((theme) => localStorage.setItem('bn.theme', theme), view.theme);
    await context.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
    });
    for (const page of PAGES) {
      const tab = await context.newPage();
      const errors = [];
      tab.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      tab.on('pageerror', (error) => errors.push(String(error)));
      await tab.goto(origin + page.path, { waitUntil: 'networkidle' });
      const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const file = join(outDir, `${page.name}-${view.name}.png`);
      await tab.screenshot({ path: file, fullPage: true });
      const label = `${page.name} ${view.name}`;
      if (errors.length) failures.push(`${label}: ${errors.length} console or CSP error(s): ${errors[0]}`);
      if (overflow > 0) failures.push(`${label}: page scrolls sideways by ${overflow} px`);
      console.log(`${errors.length || overflow > 0 ? 'FAIL' : 'ok  '} ${label} -> ${file}`);
      await tab.close();
    }
    await context.close();
  }

  // Interactive regression checks for /harnesses/ comparator under production CSP.
  const qaCtx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  await qaCtx.addInitScript(() => localStorage.setItem('bn.theme', 'light'));
  await qaCtx.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
  });
  const qaPage = await qaCtx.newPage();
  const qaErrors = [];
  qaPage.on('console', (m) => m.type() === 'error' && qaErrors.push(m.text()));
  qaPage.on('pageerror', (e) => qaErrors.push(String(e)));

  await qaPage.goto(`${origin}/harnesses/#mode=ind&cmp=opencode,oh-my-pi,pi`, { waitUntil: 'networkidle' });
  await qaPage.click('.masthead-nav a[href="#harness-compare"]');
  const afterAnchor = await qaPage.evaluate(() => ({
    mode: document.querySelector('input[name="harness-mode"]:checked')?.value,
    cols: [...document.querySelectorAll('.sbs-col-select')].map((s) => s.value),
  }));
  if (afterAnchor.mode !== 'individual' || afterAnchor.cols.join(',') !== 'opencode,oh-my-pi,pi') {
    failures.push(`harnesses anchor reset: got mode=${afterAnchor.mode} cols=${afterAnchor.cols.join(',')}`);
  }

  // Remove OpenCode so Oh My Pi vs Pi remain, toggle Show only differences via keyboard.
  await qaPage.click('[data-focus-key="col-remove-0"]');
  await qaPage.focus('[data-focus-key="diff-toggle"]');
  await qaPage.keyboard.press('Space');
  const diffCheck = await qaPage.evaluate(() => ({
    focusedKey: document.activeElement?.getAttribute('data-focus-key'),
    rowHeaders: [...document.querySelectorAll('.sbs-table tbody th.sbs-feature-col')].map((th) => th.textContent?.trim()),
  }));
  if (diffCheck.focusedKey !== 'diff-toggle') {
    failures.push(`harnesses diff toggle lost focus: active=${diffCheck.focusedKey}`);
  }
  if (!diffCheck.rowHeaders.includes('GitHub Copilot')) {
    failures.push('harnesses diff toggle hid GitHub Copilot row between Oh My Pi and Pi');
  }

  // Test 4-column horizontal scroll, sticky Dimension header, focus + scrollLeft + pinned matrix preservation.
  await qaPage.click('[data-focus-key="preset-enterprise-multi"]');
  const pinCheckBefore = await qaPage.evaluate(() => {
    const cellBtn = document.querySelector('#comparison-panels .matrix-cell-btn');
    if (cellBtn instanceof HTMLElement) cellBtn.click();
    return document.querySelector('#comparison-panels .matrix-cell-btn[data-pinned]') !== null;
  });
  await qaPage.evaluate(() => {
    const region = document.querySelector('.sbs-region');
    if (region) region.scrollLeft = 400;
  });
  const stickyDelta = await qaPage.evaluate(() => {
    const region = document.querySelector('.sbs-region').getBoundingClientRect();
    const corner = document.querySelector('.sbs-table thead th.sbs-feature-col').getBoundingClientRect();
    return Math.abs(corner.left - region.left);
  });
  if (stickyDelta > 2) {
    failures.push(`harnesses Dimension corner header not sticky on 390px: delta=${stickyDelta}px`);
  }
  await qaPage.focus('[data-focus-key="col-select-3"]');
  await qaPage.selectOption('[data-focus-key="col-select-3"]', 'claude-code');
  const swapCheck = await qaPage.evaluate(() => ({
    scrollLeft: document.querySelector('.sbs-region')?.scrollLeft ?? 0,
    focusedKey: document.activeElement?.getAttribute('data-focus-key'),
    pinnedStillOpen: document.querySelector('#comparison-panels .matrix-cell-btn[data-pinned]') !== null,
  }));
  if (swapCheck.scrollLeft < 300) {
    failures.push(`harnesses column swap reset scrollLeft to ${swapCheck.scrollLeft}`);
  }
  if (swapCheck.focusedKey !== 'col-select-3') {
    failures.push(`harnesses column swap lost focus: active=${swapCheck.focusedKey}`);
  }
  if (!pinCheckBefore || !swapCheck.pinnedStillOpen) {
    failures.push(`harnesses column swap wiped pinned matrix cell (before=${pinCheckBefore}, after=${swapCheck.pinnedStillOpen})`);
  }

  // Clipboard denial should show inline #sbs-share-fallback, not Finder's #share-fallback.
  await qaPage.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
  });
  await qaPage.click('[data-focus-key="share-btn"]');
  const fallbackCheck = await qaPage.evaluate(() => {
    const sbs = document.getElementById('sbs-share-fallback');
    const finder = document.getElementById('share-fallback');
    return {
      sbsVisible: sbs instanceof HTMLInputElement && !sbs.hidden && sbs.value.includes('#mode='),
      finderHidden: finder instanceof HTMLInputElement && finder.hidden,
    };
  });
  if (!fallbackCheck.sbsVisible || !fallbackCheck.finderHidden) {
    failures.push(`harnesses clipboard fallback mismatch: ${JSON.stringify(fallbackCheck)}`);
  }

  if (qaErrors.length) failures.push(`harnesses interactive QA errors: ${qaErrors[0]}`);
  console.log(`${failures.length ? 'FAIL' : 'ok  '} harnesses interactive QA checks`);
  await qaPage.close();
  await qaCtx.close();
} finally {
  await browser?.close();
  preview.kill();
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`Checked ${PAGES.length * VIEWS.length} views with the production CSP.`);
