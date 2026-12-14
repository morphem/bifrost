// Build a temporary 30-tool catalog in memory. Never write fixtures to src/data or dist.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { build, preview } from 'vite';

const toolsFile = resolve('src/data/tools.json');
const tools = JSON.parse(readFileSync(toolsFile, 'utf8'));
const csp = readFileSync('nginx.generated.conf', 'utf8').match(/Content-Security-Policy "([^"]+)"/)?.[1];
assert.ok(csp);
const planes = tools.filter((t) => t.category === 'control-plane');
const fixture = [...tools];
while (fixture.length < 30) {
  const i = fixture.length - tools.length;
  fixture.push({ ...planes[i % planes.length], id: `fixture-${i}`, name: `Test control plane ${i + 1} with a long name` });
}

async function measure(browser, origin, width, count, home) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
  });
  const last = count > tools.length ? 'fixture-0' : 'hapi';
  const path = home ? `/#cmp=paseo,orca,t3-code,${last}` : '/harnesses/#cmp=claude-code,codex-cli,opencode,pi';
  await page.goto(origin + path);
  const tabs = home ? ['subscriptions', 'capabilities', 'privacy', 'harnesses', 'vitality']
    : ['auth', 'agentic', 'surfaces', 'benchmarks'];
  const stats = {};
  const dimensions = () => page.evaluate(() => ({
    width: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    columns: document.querySelectorAll('.sbs-col-select').length,
    scopedScroll: document.querySelector('.sbs-region').scrollWidth - document.querySelector('.sbs-region').clientWidth,
  }));
  const comparison = await dimensions();
  assert.equal(comparison.columns, 4);
  assert.equal(comparison.width, 0);
  assert.equal(comparison.scopedScroll, 0);
  if (home) {
    assert.equal(await page.locator('#router-access a').count(), 8);
    assert.ok(await page.locator('#router-canvas').evaluate((node) => node.width > 0 && node.height > 0));
    await page.click('#full-ranking > summary');
    assert.equal(await page.locator('#spotlight article, #ranked-tools article').count(), count);
    assert.equal((await dimensions()).width, 0);
  }
  for (const id of tabs) {
    await page.click('#tab-' + id);
    const table = page.locator(`#panel-${id} .table-region table`).first();
    const rows = table.locator('tbody tr');
    assert.equal(await rows.count(), home ? (id === 'harnesses' ? 18 : count) : 17);
    await rows.last().scrollIntoViewIfNeeded();
    assert.equal((await dimensions()).width, 0, `${id} page overflow at ${width}px`);
    stats[id] = await table.evaluate((node) => Math.round(node.getBoundingClientRect().height));
  }
  if (home) {
    await page.click('#tab-subscriptions');
    const cell = page.locator('#panel-subscriptions tbody tr:last-child .matrix-cell-btn').last();
    await cell.click();
    assert.ok(await cell.evaluate((button) => button.hasAttribute('data-pinned')));
    const original = page.url();
    await page.goto(origin + '/#req=mobile,custom-stt');
    await page.waitForFunction(() => document.querySelectorAll('#requirements input:checked').length === 2);
    const profileUrl = page.url();
    await page.check('#matrix-matched-only');
    const matches = (count === tools.length ? tools : fixture).filter((t) =>
      t.surfaces.mobile === 'yes' && t.capabilities.customStt === 'yes').length;
    for (const id of tabs) {
      assert.equal(await page.locator(`#panel-${id} .table-region tbody tr`).count(), id === 'harnesses' ? 18 : matches);
    }
    const subscriptions = page.locator('#panel-subscriptions .table-region table');
    stats.filtered = Math.round(await subscriptions.evaluate((node) => node.getBoundingClientRect().height));
    stats.matches = matches;
    assert.equal(page.url(), profileUrl);
    assert.notEqual(original, profileUrl);
    await page.goto(origin + '/#cat=autonomous-bot&req=mobile,custom-stt,no-telemetry');
    await page.waitForFunction(() => document.querySelector('#matrix-scope').textContent.includes('No tools match'));
    await page.uncheck('#matrix-matched-only');
    assert.equal(await subscriptions.locator('tbody tr').count(), count);
  } else {
    await page.click('#tab-surfaces');
    await page.click('#panel-surfaces .policy-disclosure > summary');
    assert.equal((await dimensions()).width, 0);
    if (count > tools.length) assert.ok(await page.locator('.bridge-links a[href*="fixture-"]').count());
  }
  assert.deepEqual(errors, []);
  console.log(count, width, home ? 'home' : 'harnesses', JSON.stringify({ comparison, heights: stats }));
  await page.close();
}

const scratch = mkdtempSync(join(tmpdir(), 'bifrost-scale-'));
const browser = await chromium.launch();
try {
  for (const [outDir, catalog] of [['dist', tools], [scratch, fixture]]) {
    if (outDir === scratch) {
      await build({ logLevel: 'error', build: { outDir, emptyOutDir: false }, plugins: [{
        name: 'test-catalog',
        enforce: 'pre',
        load(id) { return id === toolsFile ? JSON.stringify(catalog) : null; },
      }] });
    }
    const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } });
    try {
      const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
      for (const width of [1600, 390]) {
        for (const home of [true, false]) await measure(browser, origin, width, catalog.length, home);
      }
    } finally { await new Promise((done) => server.httpServer.close(done)); }
  }
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
