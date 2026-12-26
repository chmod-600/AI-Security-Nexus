/**
 * The built site in a real browser (`npm run test:browser`, after `npm run build`).
 * Every page must come alive without an error: React complains when the HTML written at build
 * time differs from what the browser draws. Then links, history, old addresses and search.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import puppeteer from 'puppeteer';
import { rootDir } from '../helpers/load-ts.mjs';
import { hrefOf, routing } from '../helpers/links.mjs';

const { BASE, SITE_ORIGIN } = routing;
const dist = path.join(rootDir, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
let server, browser, origin;

before(async () => {
  assert.ok(fs.existsSync(path.join(dist, 'sitemap.xml')), 'Run `npm run build` first');
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(dist, path.normalize(pathname.startsWith(BASE) ? pathname.slice(BASE.length) : 'none'));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const found = file.startsWith(dist) && fs.existsSync(file);
    res.writeHead(found ? 200 : 404, { 'content-type': found ? TYPES[path.extname(file)] ?? 'application/octet-stream' : TYPES['.html'] });
    fs.createReadStream(found ? file : path.join(dist, '404.html')).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  // The runners of GitHub do not allow the sandbox of Chrome; the pages opened are our own
  browser = await puppeteer.launch({ headless: true, args: process.env.CI ? ['--no-sandbox'] : [] });
});
after(async () => {
  await browser?.close();
  server?.close();
});

/** A tab that talks only to the local copy and keeps every error. */
const newTab = async ({ width = 1280, dark = false } = {}) => {
  const tab = await (await browser.createBrowserContext()).newPage();
  await tab.setViewport({ width, height: 900 });
  await tab.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }]);
  await tab.setRequestInterception(true);
  tab.on('request', (r) => (r.url().startsWith(origin) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  tab.errors = [];
  tab.on('pageerror', (e) => tab.errors.push(e.message.slice(0, 160)));
  // Fonts and statistics are blocked here, and the browser says so
  tab.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) tab.errors.push(m.text().slice(0, 160)); });
  return tab;
};
const alive = (tab) => tab.waitForFunction(() => {
  const title = document.querySelector('main h1');
  return title && Object.keys(title).some((key) => key.startsWith('__reactFiber'));
}, { timeout: 15000 });
const open = async (tab, ref) => { await tab.goto(origin + (ref.startsWith('#') ? hrefOf(ref) : ref), { waitUntil: 'load' }); await alive(tab); };
const at = (tab) => tab.evaluate(() => location.pathname + location.hash);
const heading = (tab) => tab.$eval('main h1', (h) => h.textContent);

const addresses = [...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)/g)].map((m) => m[1].slice(SITE_ORIGIN.length));
const visitAll = async (list, look) => {
  const queue = [...list];
  const problems = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    const tab = await newTab(look);
    for (let address = queue.shift(); address; address = queue.shift()) {
      tab.errors.length = 0;
      try {
        await tab.goto(origin + address, { waitUntil: 'load' });
        await alive(tab);
        const extra = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (extra > 0) tab.errors.push(`${extra}px wider than the screen`);
      } catch (error) {
        tab.errors.push(error.message);
      }
      if (tab.errors.length) problems.push(`${address}: ${tab.errors.join(' | ')}`);
    }
    await tab.close();
  }));
  assert.deepEqual(problems.slice(0, 10), [], `${problems.length} pages with problems`);
};

test('Browser - every page comes alive without errors, on a computer', () => {
  assert.ok(addresses.length > 1000);
  return visitAll(addresses);
});
test('Browser - pages fit a phone, in the dark theme', () => visitAll(addresses.filter((_, i) => i % 4 === 0), { width: 375, dark: true }));

test('Browser - the check above notices a page that differs from its HTML', async () => {
  const tab = await newTab();
  tab.removeAllListeners('request');
  tab.on('request', (r) => (r.isNavigationRequest()
    ? r.respond({ contentType: 'text/html', body: fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace(/<h1([^>]*)>[^<]*/, '<h1$1>Something else') })
    : r.url().startsWith(origin) ? r.continue() : r.abort()));
  await open(tab, '#/dashboard');
  assert.ok(tab.errors.length > 0);
  await tab.close();
});

test('Browser - links change page, title and canonical; Back returns to the same line', async () => {
  const tab = await newTab();
  await open(tab, '#/owasp-top10');
  await tab.evaluate(() => { window.stayed = true; window.scrollTo(0, 300); });
  await tab.waitForFunction(() => window.scrollY === 300);
  await tab.evaluate((href) => document.querySelector(`main a[href="${href}"]`).click(), hrefOf('#/LLM05:2026'));
  await tab.waitForFunction((h) => location.pathname === h, {}, hrefOf('#/LLM05:2026'));
  await tab.waitForFunction(() => document.title.includes('LLM05'));
  assert.equal(await tab.$eval('link[rel="canonical"]', (l) => l.href), SITE_ORIGIN + hrefOf('#/LLM05:2026'));
  assert.equal(await tab.evaluate(() => window.scrollY), 0, 'A new page starts at the top');
  await tab.goBack();
  await tab.waitForFunction((h) => location.pathname === h && window.scrollY === 300, { timeout: 5000 }, hrefOf('#/owasp-top10'));
  assert.equal(await tab.evaluate(() => window.stayed), true, 'The site must not load again');
  assert.deepEqual(tab.errors, []);
  await tab.close();
});

test('Browser - links published before December 2026 open their page', async () => {
  const tab = await newTab();
  for (const ref of ['#/LLM01:2026', '#/llm1', '#/minimum-bar', '#/DSGAI01', '#/genai-data-security/DSGAI01-controls', '#/detail/AITG-APP-01', '#/start/plan-rag-build', '#/AML.T0051', '#/DOM-05', '#/tests/app']) {
    await tab.goto('about:blank');
    await tab.goto(`${origin}${BASE}${ref}`, { waitUntil: 'load' });
    await tab.waitForFunction((target) => location.pathname + location.hash === target, { timeout: 8000 }, hrefOf(ref));
    const direct = await newTab();
    await open(direct, ref);
    // The code of a view may still be on its way when the address is already the new one
    await tab.waitForFunction((title) => document.querySelector('main h1')?.textContent === title, { timeout: 8000 }, await heading(direct));
    await direct.close();
  }
  assert.deepEqual(tab.errors, []);
  await tab.close();
});

test('Browser - the home page, the indexes and the lists opened from a link start at the top', async () => {
  const tab = await newTab();
  await tab.setViewport({ width: 1280, height: 500 }); // low enough for every page to scroll
  await open(tab, '#/secure-mcp-guide');
  for (const ref of ['#/dashboard', '#/topics', '#/frameworks', '#/tests', '#/guides']) {
    await tab.evaluate(() => window.scrollTo(0, 400));
    await tab.waitForFunction(() => window.scrollY > 100);
    await tab.evaluate((href) => document.querySelector(`header a[href="${href}"]`).click(), hrefOf(ref));
    // The old page stays for a moment while the new one is prepared
    await tab.waitForFunction((h) => location.pathname === h && document.querySelector('link[rel="canonical"]').href.endsWith(h) && !document.documentElement.dataset.turn, {}, hrefOf(ref));
    assert.equal(await tab.evaluate(() => window.scrollY), 0, ref);
  }
  assert.deepEqual(tab.errors, []);
  await tab.close();
});

test('Browser - an address with a point inside a page scrolls to it', async () => {
  const tab = await newTab();
  await open(tab, '#/genai-data-security/DSGAI01-controls');
  const id = (await at(tab)).split('#')[1];
  assert.ok(id);
  await tab.waitForFunction((x) => Math.abs(document.getElementById(x).getBoundingClientRect().top) < 250, { timeout: 5000 }, id);
  await tab.close();
});

test('Browser - search finds a risk and opens it from the keyboard', async () => {
  const tab = await newTab();
  await open(tab, '#/dashboard');
  await tab.keyboard.down('Control');
  await tab.keyboard.press('k');
  await tab.keyboard.up('Control');
  await tab.waitForSelector('[role="dialog"] input');
  await tab.type('[role="dialog"] input', 'prompt injection');
  await tab.waitForFunction(() => /Prompt Injection/i.test(document.querySelector('[role="option"][aria-selected="true"]')?.textContent ?? ''));
  await tab.keyboard.press('Enter');
  await tab.waitForFunction((home) => location.pathname !== home && !document.querySelector('[role="dialog"]'), { timeout: 8000 }, BASE);
  // The address changes at once, the page is drawn with its transition a moment later
  await tab.waitForFunction(() => /Prompt Injection/i.test(document.querySelector('main h1')?.textContent ?? ''), { timeout: 8000 });
  assert.deepEqual(tab.errors, []);
  await tab.close();
});

test('Browser - tools open in a window, and the window leads to the page of the tool', async () => {
  const tab = await newTab();
  await open(tab, '#/tools');
  const name = await tab.evaluate(() => { const a = document.querySelector('main li a[href*="/tools/"]'); a.click(); return a.querySelector('.font-medium').textContent; });
  await tab.waitForSelector('[role="dialog"]');
  await tab.evaluate(() => [...document.querySelectorAll('[role="dialog"] a')].find((a) => a.textContent === 'Open as a page').click());
  await tab.waitForFunction((n) => !document.querySelector('[role="dialog"]') && document.querySelector('main h1').textContent.includes(n), {}, name);
  assert.deepEqual(tab.errors, []);
  await tab.close();
});

test('Browser - a wrong address explains itself and offers a way out', async () => {
  const tab = await newTab();
  await tab.goto(`${origin}${BASE}nothing/here/`, { waitUntil: 'load' });
  await alive(tab);
  assert.match(await heading(tab), /There is no such page/);
  await tab.evaluate((h) => document.querySelector(`main a[href="${h}"]`).click(), BASE);
  await tab.waitForFunction((h) => location.pathname === h, {}, BASE);
  await tab.close();
});

test('Browser - everything can be read without scripts', async () => {
  const tab = await newTab();
  await tab.setJavaScriptEnabled(false);
  await tab.goto(origin + hrefOf('#/LLM01:2026'));
  const text = await tab.$eval('main', (m) => m.innerText);
  assert.ok(text.length > 5000, `${text.length} characters`);
  assert.ok(!/Loading…/.test(text));
  await tab.close();
});
