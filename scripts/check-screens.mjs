// Screen check for the built site in dist/. Run it after `npm run build` and
// `npm run render:nginx`, usually on X1-255 through `scripts/x1-run screens`.
//
//   node scripts/check-screens.mjs [output-directory]
//
// The script serves dist/ with `vite preview`, applies the production Content-Security-Policy
// from nginx.generated.conf to every document. It checks both finders and three tool pages in
// the dark theme, the light theme, and a 390 px phone viewport. It saves one screenshot per
// view. It fails when a page logs a console error, throws, violates the CSP, or scrolls
// sideways. Interactive checks cover the hero, changelog, finders, and comparisons.
import assert from 'node:assert/strict';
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

async function checkHeroChrome(tab, view) {
  const layout = await tab.locator('.hero').evaluate((hero) => {
    const masthead = document.querySelector('.masthead');
    const band = hero.querySelector('.hero-art-band');
    const title = getComputedStyle(hero.querySelector('.hero-title'));
    const heading = getComputedStyle(hero.querySelector('h1'));
    const description = getComputedStyle(hero.querySelector('.hero-description'));
    const myth = getComputedStyle(hero.querySelector('#myth-trigger'));
    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const fontSize = parseFloat(heading.fontSize);
    return {
      themeRight: masthead.getBoundingClientRect().right - masthead.querySelector('#theme').getBoundingClientRect().right,
      servicesLeft: masthead.querySelector('.siblings').getBoundingClientRect().left - masthead.getBoundingClientRect().left,
      mastheadOverflow: masthead.scrollWidth - masthead.clientWidth,
      heading: [heading.fontWeight, fontSize, parseFloat(heading.lineHeight), parseFloat(heading.letterSpacing)],
      tagline: [parseFloat(description.fontSize), parseFloat(description.lineHeight), parseFloat(description.marginTop), title.marginBottom],
      myth: [parseFloat(myth.width), parseFloat(myth.height)],
      separateBand: hero.querySelector('.hero-content').getBoundingClientRect().right <= band.getBoundingClientRect().left,
      background: getComputedStyle(hero).backgroundColor,
      rootSize,
    };
  });
  const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < .05, `${label}: ${actual} instead of ${expected}`);
  const { rootSize } = layout;
  near(layout.themeRight, 0, 'Theme right inset');
  near(layout.servicesLeft, 0, 'Services left inset');
  assert.equal(layout.mastheadOverflow, 0);
  assert.equal(layout.heading[0], '700');
  near(layout.heading[1], Math.min(3.25 * rootSize, Math.max(2 * rootSize, .04 * view.width)), 'Heading size');
  near(layout.heading[2], layout.heading[1] * 1.05, 'Heading line height');
  near(layout.heading[3], layout.heading[1] * -.035, 'Heading letter spacing');
  near(layout.tagline[0], .95 * rootSize, 'Tagline size');
  near(layout.tagline[1], layout.tagline[0] * 1.5, 'Tagline line height');
  near(layout.tagline[2], .35 * rootSize, 'Tagline top margin');
  assert.equal(layout.tagline[3], '0px');
  for (const size of layout.myth) near(size, 1.65 * rootSize, 'Myth button size');
  assert.equal(layout.background, view.theme === 'light' ? 'rgb(251, 251, 253)' : 'rgb(11, 14, 20)');
  console.log(`     Hero at ${view.width}px: title ${layout.heading.slice(1).join(' / ')}px, tagline ${layout.tagline.slice(0, 3).join(' / ')}px, myth ${layout.myth.join(' × ')}px`);

  const band = tab.locator('.hero-art-band');
  const preloads = tab.locator('link[rel="preload"][as="image"]');
  const trigger = tab.locator('#myth-trigger');
  const tip = tab.locator('#bifrost-myth');
  const heading = tab.locator('.hero h1');
  const checkHiddenArt = async () => {
    assert.equal(await band.evaluate((node) => getComputedStyle(node).display), 'none');
    assert.ok(await band.evaluate((node) => {
      const hero = node.parentElement;
      return getComputedStyle(hero).minHeight === '0px' &&
        Math.abs(hero.querySelector('.hero-content').getBoundingClientRect().width - hero.clientWidth) < 1;
    }), 'The text must fill the hero when the art is hidden');
    assert.equal(await preloads.evaluateAll((links) =>
      links.filter((link) => matchMedia(link.media).matches).length), 0);
  };
  assert.equal(await preloads.count(), 2);
  const checkTip = async (open) => {
    await tip.waitFor({ state: open ? 'visible' : 'hidden' });
    assert.equal(await trigger.getAttribute('aria-expanded'), String(open));
  };
  assert.equal(await trigger.getAttribute('aria-describedby'), 'bifrost-myth');
  if (view.width === 390) {
    await checkHiddenArt();
    await trigger.tap();
    await checkTip(true);
    await heading.tap();
    await checkTip(false);
    return;
  }

  assert.ok(await band.isVisible() && layout.separateBand, 'The art must be beside the text on desktop');
  const art = band.locator(`.hero-art-${view.theme}`);
  assert.ok(await art.isVisible(), 'The current theme must show its art');
  await tab.waitForFunction((theme) => document.querySelector(`.hero-art-${theme}`).naturalWidth > 0, view.theme);
  assert.equal(await band.locator('.hero-art:visible').count(), 1);
  if (view.theme === 'light') return;

  await tab.setViewportSize({ width: 960, height: view.height });
  await checkHiddenArt();
  await tab.setViewportSize({ width: 961, height: view.height });
  assert.ok(await band.isVisible(), 'The art must be visible above 60rem');
  await tab.setViewportSize({ width: view.width, height: view.height });
  await tab.emulateMedia({ forcedColors: 'active' });
  await checkHiddenArt();
  await tab.emulateMedia({ forcedColors: 'none' });

  await tab.locator('#theme').click();
  assert.deepEqual(await tab.evaluate(() => [
    document.documentElement.dataset.theme,
    document.querySelector('meta[name="color-scheme"]').content,
    localStorage.getItem('bn.theme'),
  ]), [undefined, 'light dark', null]);
  assert.ok(await band.locator('.hero-art-light').isVisible(), 'The art must follow the light system theme');
  await tab.locator('#theme').click();
  assert.ok(await band.locator('.hero-art-dark').isVisible(), 'The dark override must restore the dark art');

  await trigger.hover();
  await checkTip(true);
  await tip.hover();
  await checkTip(true);
  await heading.hover();
  await checkTip(false);
  await tab.locator('.masthead-nav a').last().focus();
  await tab.keyboard.press('Tab');
  await checkTip(true);
  assert.ok(await trigger.evaluate((node) => node.matches(':focus-visible')));
  await tab.keyboard.press('Tab');
  await checkTip(false);
  await tab.keyboard.press('Shift+Tab');
  await checkTip(true);
  await tab.keyboard.press('Escape');
  await checkTip(false);
  assert.ok(await trigger.evaluate((node) => node === document.activeElement));
  await trigger.click();
  await checkTip(true);
  await heading.click();
  await checkTip(false);
}

async function checkChangelog(tab, view, opener) {
  const dialog = tab.locator('#changelog-dialog');
  const close = dialog.getByRole('button', { name: 'Close changelog' });
  const done = dialog.getByRole('button', { name: 'Got it' });
  assert.equal(await dialog.isVisible(), false);
  await opener.click();
  await dialog.waitFor();
  const layout = await dialog.evaluate((node) => {
    const head = node.querySelector('.news-head');
    const body = node.querySelector('.news-body');
    const foot = node.querySelector('.news-foot');
    const close = head.querySelector('button').getBoundingClientRect();
    const done = foot.querySelector('button').getBoundingClientRect();
    const headBox = head.getBoundingClientRect();
    const footBox = foot.getBoundingClientRect();
    const style = getComputedStyle(node);
    const headStyle = getComputedStyle(head);
    const bodyStyle = getComputedStyle(body);
    const footStyle = getComputedStyle(foot);
    const { width, height } = node.getBoundingClientRect();
    body.scrollTop = body.scrollHeight;
    return {
      frame: [style.display, style.flexDirection, style.overflow, style.borderTopWidth, style.borderRadius, style.borderTopColor],
      overscroll: [style.overscrollBehavior, getComputedStyle(node, '::backdrop').overscrollBehavior],
      width,
      height,
      closeAtTopRight: headStyle.justifyContent === 'space-between' &&
        Math.abs(headBox.right - close.right - parseFloat(headStyle.paddingRight)) < 1 &&
        Math.abs(close.top - headBox.top - parseFloat(headStyle.paddingTop)) < 1,
      scrolls: bodyStyle.overflow === 'auto' && bodyStyle.maxHeight === 'none' && body.scrollTop > 0,
      barsStayInPlace: head.getBoundingClientRect().top === headBox.top && foot.getBoundingClientRect().bottom === footBox.bottom,
      actionAtRight: footStyle.display === 'flex' &&
        Math.abs(footBox.right - done.right - parseFloat(footStyle.paddingRight)) < 1,
    };
  });
  const cyan = view.theme === 'light' ? 'rgb(18, 179, 148)' : 'rgb(56, 225, 196)';
  assert.deepEqual(layout.frame, ['flex', 'column', 'hidden', '2px', '14px', cyan]);
  assert.deepEqual(layout.overscroll, ['contain', 'contain']);
  assert.equal(layout.width, Math.min(576, view.width - 32));
  assert.equal(layout.height, Math.min(.8 * view.height, 760));
  assert.ok(layout.closeAtTopRight && layout.scrolls && layout.barsStayInPlace && layout.actionAtRight, JSON.stringify(layout));
  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await opener.evaluate((node) => node === document.activeElement));
  await opener.click();
  await done.click();
  await dialog.waitFor({ state: 'hidden' });
  await opener.click();
  await tab.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  console.log(`     Changelog at ${view.width}px: ${layout.width} × ${layout.height}px, 2px ${cyan} top border, 14px radius`);
}

const failures = [];
let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  for (const view of VIEWS) {
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      colorScheme: 'light',
      hasTouch: view.width === 390,
    });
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
      if (page.name === 'home') {
        console.log(view.name, 'Studio and first results (px)', await tab.evaluate(() =>
          ['studio', 'spotlight'].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().top))));
      }
      const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const file = join(outDir, `${page.name}-${view.name}.png`);
      await tab.screenshot({ path: file, fullPage: true });
      const hasHero = page.name === 'home' || page.name === 'harnesses';
      try {
        if (hasHero) await checkHeroChrome(tab, view);
        const opener = tab.locator(hasHero ? '#version-link' : '#changelog-link');
        await checkChangelog(tab, view, opener);
      } catch (error) {
        const failure = `${page.name} ${view.name} chrome: ${error.message}`;
        console.error(failure);
        failures.push(failure);
        await tab.locator('#changelog-dialog[open]').evaluateAll((dialogs) => dialogs.forEach((dialog) => dialog.close()));
      }
      if (page.name === 'home') {
        await tab.goto(origin + '/#cmp=paseo,orca,hapi,t3-code&req=custom-stt&subs=chatgpt-plus,claude-pro');
        const panel = tab.locator('#plane-compare[open]');
        await panel.waitFor();
        await panel.screenshot({ path: join(outDir, `planes-${view.name}.png`) });
        const overflow = await panel.evaluate((node) => {
          const region = node.querySelector('.sbs-region');
          return Math.max(document.documentElement.scrollWidth - innerWidth, region.scrollWidth - region.clientWidth);
        });
        if (overflow > 1) failures.push(`${view.name} four planes overflow by ${overflow}px`);
        const account = panel.locator('tr').filter({ hasText: 'Anthropic / Claude' }).locator('td[data-label="Orca"]');
        if (!(await account.innerText()).includes('Check terms') || !await account.locator('.plane-caution').isVisible()) {
          failures.push('Orca plan lost its policy warning');
        }
        const clean = panel.locator('tr').filter({ hasText: 'Anthropic / Claude' }).locator('td[data-label="Paseo"]');
        const cleanText = await clean.innerText();
        if (!cleanText.includes('Supported') || cleanText.includes('Check terms') || await clean.locator('.plane-caution').count()) {
          failures.push(`Paseo clean Claude route shows a terms warning: "${cleanText}"`);
        }
        if (view.width > 760) {
          const drift = await panel.locator('.sbs-region').evaluate((region) => {
            const heading = region.querySelector('thead th');
            const top = heading.getBoundingClientRect().top;
            region.scrollTop = 320;
            return region.scrollTop ? Math.abs(heading.getBoundingClientRect().top - top) : Infinity;
          });
          if (drift > 2) failures.push(`${view.name} plane headers did not stay visible`);
        } else {
          const offset = await panel.getByRole('rowheader', { name: 'Live preview' }).evaluate((heading) => {
            window.scrollBy(0, heading.getBoundingClientRect().top + 45);
            return Math.abs(heading.getBoundingClientRect().top);
          });
          if (offset > 2) failures.push('phone feature heading did not stick');
        }
      }
      if (page.name === 'paseo') {
        await tab.click('#polish-dictation > summary');
        await tab.locator('#polish-dictation').screenshot({ path: join(outDir, `dictation-${view.name}.png`) });
        if (await tab.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
          failures.push(`${view.name} speech example overflow`);
        }
      }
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
  const lastPilotDay = new Date('2027-01-09T23:59:59Z');
  const afterPilot = new Date('2027-01-10T00:00:00Z');
  await qaPage.clock.setFixedTime(lastPilotDay);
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

  // Check stacked rows on the phone and horizontal scroll recovery at tablet width.
  await qaPage.click('[data-focus-key="preset-enterprise-multi"]');
  await qaPage.locator('#harness-compare-root').screenshot({ path: join(outDir, 'harness-compare-phone-light.png') });
  if (await qaPage.locator('.sbs-region').evaluate((node) => node.scrollWidth > node.clientWidth) ||
      !await qaPage.locator('.sbs-table tbody th.sbs-feature-col').first().evaluate((node) => getComputedStyle(node).position === 'sticky')) {
    failures.push('phone harness comparison needs horizontal scroll or lost its sticky heading');
  }
  await qaPage.setViewportSize({ width: 768, height: 900 });
  const pinCheckBefore = await qaPage.evaluate(() => {
    const cellBtn = document.querySelector('#comparison-panels .matrix-cell-btn');
    if (cellBtn instanceof HTMLElement) cellBtn.click();
    return document.querySelector('#comparison-panels .matrix-cell-btn[data-pinned]') !== null;
  });
  const beforeSwap = await qaPage.evaluate(() => {
    const region = document.querySelector('.sbs-region');
    region.scrollLeft = 400;
    return region.scrollLeft;
  });
  const stickyDelta = await qaPage.evaluate(() => {
    const region = document.querySelector('.sbs-region').getBoundingClientRect();
    const corner = document.querySelector('.sbs-table thead th.sbs-feature-col').getBoundingClientRect();
    return Math.abs(corner.left - region.left);
  });
  if (stickyDelta > 2) {
    failures.push(`harnesses Dimension corner header not sticky at tablet width: delta=${stickyDelta}px`);
  }
  await qaPage.focus('[data-focus-key="col-select-3"]');
  await qaPage.selectOption('[data-focus-key="col-select-3"]', 'claude-code');
  const swapCheck = await qaPage.evaluate(() => ({
    scrollLeft: document.querySelector('.sbs-region')?.scrollLeft ?? 0,
    focusedKey: document.activeElement?.getAttribute('data-focus-key'),
    pinnedStillOpen: document.querySelector('#comparison-panels .matrix-cell-btn[data-pinned]') !== null,
  }));
  if (!beforeSwap || swapCheck.scrollLeft !== beforeSwap) {
    failures.push(`harnesses column swap reset scrollLeft to ${swapCheck.scrollLeft}`);
  }
  if (swapCheck.focusedKey !== 'col-select-3') {
    failures.push(`harnesses column swap lost focus: active=${swapCheck.focusedKey}`);
  }
  if (!pinCheckBefore || !swapCheck.pinnedStillOpen) {
    failures.push(`harnesses column swap wiped pinned matrix cell (before=${pinCheckBefore}, after=${swapCheck.pinnedStillOpen})`);
  }

  await qaPage.setViewportSize({ width: 390, height: 900 });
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
  await qaPage.goto(`${origin}/harnesses/#mode=ind&providers=google-ai-plan&sanctioned=1&cmp=qwen-code,mistral-vibe&diff=1`);
  await qaPage.waitForSelector('.terms-notice');
  if (!await qaPage.locator('[data-focus-key="diff-toggle"]').isChecked() ||
      !await qaPage.getByRole('rowheader', { name: 'Control planes', exact: true }).count()) {
    failures.push('harnesses shared differences mode hid different control plane sets');
  }
  await qaPage.click('#tab-surfaces');
  const harnessProfile = new URLSearchParams(new URL(qaPage.url()).hash.slice(1));
  harnessProfile.delete('tab');
  await qaPage.click('.terms-notice-link');
  if (await qaPage.locator('#tab-auth').getAttribute('aria-selected') !== 'true' ||
      new URL(qaPage.url()).hash !== `#${harnessProfile}` ||
      !await qaPage.locator('#harness-comparison').evaluate((section) => {
        const { top } = section.getBoundingClientRect();
        return top >= 0 && top < 32;
      })) {
    failures.push('harness notice did not open provider sign-in with the same filter and comparator state');
  }
  await qaPage.clock.setFixedTime(afterPilot);
  await qaPage.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  if (await qaPage.locator('.terms-notice').count() ||
      !(await qaPage.locator('#harness-summary').innerText()).startsWith('1 of 19')) {
    failures.push('harness notice or sanctioned Google routes remained active after expiry');
  }
  if (qaErrors.length) failures.push(`harnesses pilot QA errors: ${qaErrors[0]}`);
  console.log(`${failures.length ? 'FAIL' : 'ok  '} harnesses interactive QA checks`);

  qaErrors.length = 0;
  await qaPage.clock.setFixedTime(lastPilotDay);
  await qaPage.goto(origin + '/', { waitUntil: 'networkidle' });
  await qaPage.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['mobile', 'custom-stt', 'no-telemetry']) {
    await qaPage.focus(`input[name="requirement"][value="${id}"]`);
    await qaPage.keyboard.press('Space');
  }
  const link = qaPage.url();
  const ids = await qaPage.locator('#router-access a').evaluateAll((links) => links.map((a) => a.pathname));
  if (!new URL(link).hash.includes('req=') || ids.join(',') !== '/tools/paseo/,/tools/hapi/,/tools/codeg/,/tools/hermes-agent/') {
    failures.push(`unexpected finder results or fragment ${ids} ${link}`);
  }
  await qaPage.click('#view-results');
  if (qaPage.url() !== link || !await qaPage.locator('#verdicts:focus').count()) failures.push('results jump lost focus or state');
  await qaPage.getByRole('tab', { name: 'Privacy & Telemetry' }).click();
  await qaPage.getByRole('link', { name: 'See Subscriptions & ToS →' }).click();
  if (await qaPage.locator('#tab-subscriptions').getAttribute('aria-selected') !== 'true' ||
      qaPage.url() !== link || await qaPage.locator('#requirements input:checked').count() !== 3 ||
      !await qaPage.locator('#comparison').evaluate((section) => {
        const { top } = section.getBoundingClientRect();
        return top >= 0 && top < 32;
      })) {
    failures.push('home notice did not open Subscriptions & ToS and scroll to comparison with the same requirements');
  }
  await qaPage.click('#reset-profile');
  await qaPage.goto(origin + '/tools/paseo/');
  await qaPage.goto(link);
  await qaPage.waitForSelector('#requirements input:checked', { state: 'attached' });
  await qaPage.click('#excluded-summary');
  if (await qaPage.locator('#excluded-list article').count() !== 17 ||
      await qaPage.locator('#spotlight article').count() !== 3 ||
      await qaPage.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
    failures.push('shared finder results or exclusions failed on mobile');
  }
  await qaPage.locator('.tool-finder').screenshot({ path: join(outDir, 'finder-phone-light.png') });
  await qaPage.click('#excluded-list a[href="./tools/conduit/"]');
  if (!(await qaPage.locator('.excluded-card').innerText()).includes('Unverified')) failures.push('missing guide exclusion');
  await qaPage.goto(origin + '/');
  if (await qaPage.locator('#requirements input:checked').count() !== 3) failures.push('saved requirements lost');
  await qaPage.click('label:has(input[name="category"][value="acp-editor"])');
  if (await qaPage.locator('#router-access a, #spotlight article').count()) failures.push('expected empty ranking');
  await qaPage.click('#clear-requirements');
  if (await qaPage.locator('#spotlight article').count() !== 2 || new URL(qaPage.url()).hash.includes('req=')) {
    failures.push('clearing requirements did not preserve the agent style');
  }
  await qaPage.click('#reset-profile');
  await qaPage.click('label:has(input[name="requirement"][value="custom-stt"])');
  await qaPage.click('.usecase-chip:has-text("Keep a local agent moving from your phone")');
  if (new URLSearchParams(new URL(qaPage.url()).hash.slice(1)).get('u') !== 'phone-commute' ||
      await qaPage.locator('#spotlight article').count() !== 3 ||
      await qaPage.locator('#excluded-list article').count() !== 18) {
    failures.push('workflow and requirements lost tools');
  }
  await qaPage.clock.setFixedTime(afterPilot);
  await qaPage.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  if (await qaPage.locator('.terms-notice').count() ||
      !await qaPage.getByRole('button', { name: 'OpenCode, Google AI Pro / Ultra, Unverified' }).count() ||
      !await qaPage.getByRole('button', { name: 'OpenClaw, Google AI Pro / Ultra, Conditional' }).count()) {
    failures.push('home notice or Google route statuses did not update after expiry');
  }
  await qaPage.goto(origin + '/tools/opencode/');
  if (!(await qaPage.locator('.tool-plan-card').filter({ hasText: 'Google AI' }).innerText()).includes('Unverified')) {
    failures.push('OpenCode guide still lists the pilot route as usable after expiry');
  }
  if (qaErrors.length) failures.push(`tool finder interactive QA errors: ${qaErrors[0]}`);
  console.log(`${failures.length ? 'FAIL' : 'ok  '} tool finder interactive QA checks`);

  // A tool guide shows the route of this tool for each scenario plan and opens the saved use case.
  qaErrors.length = 0;
  await qaPage.evaluate(() => localStorage.setItem('bifrost.profile', '#u=phone-commute'));
  await qaPage.goto(origin + '/tools/claude-remote-control/', { waitUntil: 'networkidle' });
  const phoneChip = qaPage.getByRole('button', { name: 'Keep a local agent moving from your phone' });
  if (await phoneChip.getAttribute('aria-pressed') !== 'true') {
    failures.push('Claude Remote Control guide did not open the saved phone commute use case');
  }
  const planRoutes = qaPage.locator('.usecase-plan-routes li');
  const openAiRoute = await planRoutes.filter({ hasText: 'OpenAI' }).innerText().catch(() => '');
  const claudeRoute = await planRoutes.filter({ hasText: 'Claude' }).innerText().catch(() => '');
  if (!openAiRoute.includes('Unavailable') || !claudeRoute.includes('Supported') ||
      await qaPage.getByText(/Plans: Claude · OpenAI/).count()) {
    failures.push(`Claude Remote Control phone commute plan routes are wrong: OpenAI="${openAiRoute}" Claude="${claudeRoute}"`);
  }

  // Each harness workflow path discloses exclusions by its preset and compares its own harnesses.
  await qaPage.goto(origin + '/harnesses/', { waitUntil: 'networkidle' });
  await qaPage.locator('.workflow-pill', { hasText: 'Corporate cloud tenants' }).click();
  const cloudExclusions = await qaPage.locator('.workflow-path-exclusions').innerText().catch(() => '');
  if (!cloudExclusions.includes('OpenCode') || !cloudExclusions.includes('Goose')) {
    failures.push(`Cloud tenants workflow does not disclose excluded harnesses: "${cloudExclusions}"`);
  }
  await qaPage.locator('.workflow-path-card', { hasText: 'Kilo CLI' }).getByRole('button', { name: 'Compare this path ↑' }).click();
  const pathCols = await qaPage.evaluate(() => [...document.querySelectorAll('.sbs-col-select')].map((s) => s.value));
  if (pathCols.join(',') !== 'opencode,goose,kilo-cli') {
    failures.push(`Compare this path loaded the wrong harnesses: ${pathCols.join(',')}`);
  }
  if (qaErrors.length) failures.push(`use case and workflow QA errors: ${qaErrors[0]}`);
  console.log(`${failures.length ? 'FAIL' : 'ok  '} use case routes and workflow exclusion checks`);
  qaErrors.length = 0;
  await qaPage.evaluate(() => localStorage.setItem('bifrost.profile', '#req=custom-stt&subs=chatgpt-plus'));
  await qaPage.goto(origin + '/');
  await qaPage.click('a[href$="paseo/#polish-dictation"]');
  const speech = qaPage.locator('#polish-dictation[open]');
  await speech.waitFor();
  await qaPage.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) },
  }));
  await speech.getByText('Copy local endpoint check').click();
  if (!await speech.locator('code').evaluate((code) => window.getSelection()?.toString() === code.textContent)) {
    failures.push('clipboard denial did not select the example');
  }
  await speech.getByText('Compare control planes').click();
  const panel = qaPage.locator('#plane-compare[open]');
  const columns = () => panel.locator('.sbs-col-select').evaluateAll((els) => els.map((el) => el.value).join(','));
  await panel.waitFor();
  const filterRow = panel.locator('tr').filter({ hasText: 'Strict filters' });
  if (await columns() !== 'paseo,orca,hapi,t3-code' || !(await filterRow.innerText()).includes('Unavailable') ||
    await qaPage.evaluate(() => localStorage.getItem('bifrost.profile')) !== '#req=custom-stt&subs=chatgpt-plus') {
    failures.push('playbook lost the control planes, excluded route or saved profile');
  }
  await panel.getByLabel('Jump to a feature').selectOption({ label: 'Live preview' });
  if (await qaPage.evaluate(() => document.activeElement?.textContent) !== 'Live preview') {
    failures.push('feature jump lost focus');
  }
  await panel.locator('[data-focus-key="col-remove-3"]').click();
  if (await columns() !== 'paseo,orca,hapi' || !await panel.locator('[data-focus-key="col-select-2"]').evaluate((el) => el === document.activeElement)) {
    failures.push('remove column changed the wrong selection or lost focus');
  }
  await panel.locator('[data-focus-key="col-select-1"]').selectOption('happy');
  await panel.locator('#sbs-add-select').selectOption('t3-code');
  if (await columns() !== 'paseo,happy,hapi,t3-code' || !await panel.locator('#sbs-add-select').isDisabled()) {
    failures.push('swap or add changed another control plane');
  }
  await panel.locator('[data-focus-key="diff-toggle"]').focus();
  await qaPage.keyboard.press('Space');
  if (await panel.getByRole('rowheader', { name: 'Mobile', exact: true }).count() ||
    !await filterRow.count() || !await qaPage.evaluate(() => document.activeElement?.dataset.focusKey === 'diff-toggle')) {
    failures.push('differences did not hide identical mobile support, preserve exclusions and restore focus');
  }
  await qaPage.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) },
  }));
  await panel.getByText('Copy compare link').click();
  if (await panel.locator('#sbs-share-fallback').inputValue() !== qaPage.url()) failures.push('invalid comparison fallback');
  await qaPage.reload();
  await panel.waitFor();
  if (await columns() !== 'paseo,happy,hapi,t3-code' || !await panel.locator('[data-focus-key="diff-toggle"]').isChecked() ||
    !qaPage.url().includes('req=custom-stt')) failures.push('shared comparison did not survive reload');
  await qaPage.click('#plane-compare > summary');
  await qaPage.waitForFunction(() => !location.hash.includes('cmp='));
  if (qaPage.url().includes('diff=')) failures.push('closed comparison left stale differences');
  await qaPage.click('#plane-compare > summary');
  await qaPage.waitForSelector('#plane-compare .sbs-col-select');
  if (await panel.locator('.sbs-col-select').count() !== 2 || !await panel.locator('.sbs-remove').first().isDisabled()) {
    failures.push('default comparison did not keep a pair');
  }
  await qaPage.goto(origin + '/harnesses/');
  await qaPage.click('label:has(input[value="ind-multi-sub"])');
  await qaPage.click('a[href$="paseo/#split-review"]');
  const review = qaPage.locator('#split-review[open]');
  await review.waitFor();
  if (await qaPage.locator('.guide-card textarea, .guide-card input').count()) failures.push('guide requires manual input');
  await qaPage.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: async (value) => { window.copiedExample = value; } },
  }));
  await review.getByText('Copy worktree command').click();
  if (!await qaPage.evaluate(() => window.copiedExample?.startsWith('git worktree add -b'))) failures.push('wrong worktree example');
  await qaPage.click('#split-providers > summary');
  if (await qaPage.locator('#split-providers code').count() !== 3) failures.push('missing provider examples');
  await review.getByText('Compare these two harnesses').click();
  await qaPage.waitForSelector('#harness-compare-root .sbs-col-select');
  const pair = await qaPage.locator('.sbs-col-select').evaluateAll((els) => els.map((el) => el.value).join(','));
  if (pair !== 'codex-cli,claude-code' || !qaPage.url().includes('sanctioned=1')) failures.push('wrong client comparison');
  if (qaErrors.length) failures.push(`playbook and control plane errors: ${qaErrors[0]}`);
  console.log(`${failures.length ? 'FAIL' : 'ok  '} playbook and control plane comparisons`);
  qaErrors.length = 0;
  const saved = '#mode=org&providers=github-copilot&sanctioned=1&req=worktree-isolation&tab=surfaces';
  await qaPage.evaluate((value) => localStorage.setItem('bifrost.harnesses.profile', value), saved);
  const stored = () => qaPage.evaluate(() => localStorage.getItem('bifrost.harnesses.profile'));
  await qaPage.goto(origin + '/tools/claude-remote-control/');
  const bridge = qaPage.locator('.guide-bridge');
  if (await bridge.locator('a.button').isVisible()) failures.push('single client offered a fabricated pair');
  await bridge.locator('a[href$="#entry-claude-code"]').click();
  const excludedEntry = qaPage.locator('#excluded-harnesses[open] #entry-claude-code');
  await excludedEntry.waitFor();
  if (await stored() !== saved) failures.push('single entry changed saved filters');
  await excludedEntry.locator('summary').click();
  await excludedEntry.locator('a[href="../tools/opencode/"]').click();
  await bridge.locator('a.button').click();
  const selection = () => qaPage.locator('.sbs-col-select').evaluateAll((els) => els.map((el) => el.value).join(','));
  await qaPage.waitForSelector('.sbs-col-select');
  if (await selection() !== 'opencode,claude-code' || await stored() !== saved ||
    !await qaPage.locator('#tab-surfaces[aria-selected="true"]').count()) failures.push('tool pair reset the saved profile or tab');
  await qaPage.goto(origin + '/tools/paseo/');
  const inputs = bridge.locator('input');
  if (await inputs.count() < 5 || await bridge.locator('input[value="acp-protocol"]').count()) failures.push('invalid client picker');
  for (const index of [0, 1, 2, 4]) await inputs.nth(index).check();
  if (!await inputs.nth(3).isDisabled()) failures.push('picker allowed a fifth column');
  await inputs.nth(0).uncheck();
  await inputs.last().check();
  const expected = await bridge.locator('input:checked').evaluateAll((els) => els.map((el) => el.value).join(','));
  await bridge.screenshot({ path: join(outDir, 'harness-picker-phone-light.png') });
  if (await qaPage.evaluate(() => document.documentElement.scrollWidth > innerWidth)) failures.push('picker overflow');
  if (!await bridge.locator('a[rel~="noreferrer"][href^="https://"]').count()) failures.push('missing upstream route');
  await bridge.locator('a.button').click();
  await qaPage.waitForSelector('.sbs-col-select');
  if (await selection() !== expected || await stored() !== saved) failures.push('chosen harnesses changed during navigation');
  const siblings = async (selector) => qaPage.locator(selector).evaluateAll((anchors) => anchors.map((a) => {
    if (!a.relList.contains('noopener') || !a.relList.contains('noreferrer') || a.target !== '_blank' || a.search) {
      throw new Error('Unsafe cross-site link');
    }
    return a.href;
  }).sort());
  const board = await siblings('.harness-bench-callout a[href*="kvasir.blinkneuron.eu"]');
  if (board.join() !== 'https://kvasir.blinkneuron.eu/#agents,https://kvasir.blinkneuron.eu/#models') failures.push('unexpected benchmark target');
  await qaPage.goto(origin + '/#req=mobile&subs=claude-pro');
  const labs = await siblings('.lab-links a');
  const expectedLabs = ['openai', 'anthropic', 'google'].flatMap((lab) =>
    ['catalog', 'changes'].map((view) => `https://edda.blinkneuron.eu/#view=${view}&lab=${lab}`)).sort();
  if (labs.join() !== expectedLabs.join()) failures.push('unexpected Edda mapping');
  // Intercept the outgoing request. The browser must send no query, fragment or referrer.
  const edda = 'https://edda.blinkneuron.eu/';
  await qaCtx.route(edda + '**', (route) => route.fulfill({ contentType: 'text/plain', body: 'Test destination' }));
  await qaPage.click('#panel-subscriptions .policy-disclosure > summary');
  const [outbound, destination] = await Promise.all([
    qaCtx.waitForEvent('request', (request) => request.url().startsWith(edda)),
    qaPage.waitForEvent('popup'),
    qaPage.locator('.lab-links a').first().click(),
  ]);
  if (outbound.url() !== edda || outbound.headers().referer || await destination.evaluate(() => Boolean(window.opener))) {
    failures.push('cross-site navigation exposed state or an opener');
  }
  await destination.close();
  if (qaErrors.length) failures.push(`bridge errors: ${qaErrors[0]}`);
  console.log(`${failures.length ? 'FAIL' : 'ok  '} harness guide round trips and fixed sibling links`);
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
