/**
 * Movement in a real browser (`npm run test:browser`, after `npm run build`): pages, menu, windows, lists,
 * labs and pictures move, the end state is always the plain page, and nothing moves for people who asked for less.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import puppeteer from 'puppeteer';
import { rootDir } from '../helpers/load-ts.mjs';

const dist = path.join(rootDir, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
let server, browser, origin;

before(async () => {
  assert.ok(fs.existsSync(path.join(dist, 'sitemap.xml')), 'Run `npm run build` first');
  server = http.createServer((req, res) => {
    let file = path.join(dist, path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file.startsWith(dist) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await puppeteer.launch({ headless: true, args: process.env.CI ? ['--no-sandbox'] : [] });
});
after(async () => {
  await browser?.close();
  server?.close();
});

/** A tab that counts page transitions and the animations started by scripts. */
const open = async (address, { width = 1280, less = false } = {}) => {
  const tab = await (await browser.createBrowserContext()).newPage();
  await tab.setViewport({ width, height: 800 });
  await tab.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: less ? 'reduce' : 'no-preference' }]);
  await tab.setRequestInterception(true);
  tab.on('request', (r) => (r.url().startsWith(origin) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  tab.errors = [];
  tab.on('pageerror', (e) => tab.errors.push(e.message));
  await tab.evaluateOnNewDocument(() => {
    window.moved = { pages: [], parts: 0 };
    const start = document.startViewTransition;
    document.startViewTransition = function (update) {
      window.moved.pages.push(document.documentElement.dataset.turn);
      return start.call(this, update);
    };
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      window.moved.parts += 1;
      return animate.apply(this, args);
    };
  });
  await tab.goto(origin + address, { waitUntil: 'load' });
  await tab.waitForFunction(() => Object.keys(document.querySelector('main h1') ?? {}).some((k) => k.startsWith('__reactFiber')));
  return tab;
};
const moved = (tab) => tab.evaluate(() => window.moved);
const press = (tab, selector) => tab.$eval(selector, (el) => el.click());
/** Everything has arrived: no transition, nothing left faded or shifted on the screen. */
const settled = async (tab) => {
  await tab.waitForFunction(() => !document.documentElement.dataset.turn && !document.querySelector('[data-ghost]')
    && document.getAnimations().every((a) => a.playState !== 'running' || a.timeline !== document.timeline), { timeout: 5000 });
  assert.deepEqual(await tab.evaluate(() => [...document.querySelectorAll('[style*="view-transition-name"]')].length), 0);
  assert.deepEqual(tab.errors, []);
};

test('Motion - pages turn in the direction of the reading, and Back turns the other way', async () => {
  const tab = await open('/secure-mcp-guide/');
  await press(tab, 'main ol a');
  await tab.waitForSelector('a[rel="next"]');
  await settled(tab);
  const first = await tab.evaluate(() => location.pathname);
  await press(tab, 'a[rel="next"]');
  await tab.waitForFunction((was) => location.pathname !== was && document.querySelector('a[rel="prev"]'), {}, first);
  await settled(tab);
  await tab.goBack();
  await settled(tab);
  assert.deepEqual((await moved(tab)).pages, ['open', 'next', 'up']);
});

test('Motion - quick clicks end on the last page chosen', async () => {
  const tab = await open('/');
  await tab.evaluate(() => { for (const name of ['Topics', 'Frameworks', 'Tests']) [...document.querySelectorAll('header nav a')].find((a) => a.textContent === name).click(); });
  await tab.waitForFunction(() => document.querySelector('main h1').textContent === 'Security tests');
  await settled(tab);
  assert.equal(await tab.evaluate(() => location.pathname), '/tests/');
});

test('Motion - the phone menu and the windows leave the screen, and nothing of them stays', async () => {
  const phone = await open('/', { width: 390 });
  await press(phone, 'button[aria-controls="primary-navigation"]');
  await phone.waitForSelector('#primary-navigation');
  await press(phone, 'button[aria-label="Close navigation menu"]');
  assert.ok(await phone.$('[data-ghost][inert][aria-hidden="true"]'), 'The menu must slide out');
  assert.equal(await phone.$('#primary-navigation'), null, 'The real menu is gone at once');
  await settled(phone);

  // The contents list unrolls solid over the text: two entrances together would make it see-through
  const guide = await open('/owasp-llm-top-10/llm01-2026-prompt-injection/', { width: 390 });
  await press(guide, 'button[aria-controls="detail-menu"]');
  assert.equal(await guide.$eval('#detail-menu', (menu) => getComputedStyle(menu).opacity), '1');
  await settled(guide);

  const tab = await open('/tools/');
  await press(tab, 'main li a');
  await tab.waitForSelector('[role="dialog"]');
  await tab.keyboard.press('Escape');
  await settled(tab);
  assert.equal(await tab.$('[role="dialog"], [data-ghost]'), null);
  assert.equal(await tab.evaluate(() => document.body.style.overflow), '');
});

test('Motion - lists and labs glide to their new state', async () => {
  const tab = await open('/tests/');
  const before = (await moved(tab)).parts;
  await tab.select('select[aria-label="Group by"]', 'severity');
  assert.ok((await moved(tab)).parts > before, 'Rows must move to their new place');
  await settled(tab);
  const faded = await tab.$$eval('main li', (rows) => rows.filter((r) => getComputedStyle(r).opacity !== '1').length);
  assert.equal(faded, 0);
});

test('Motion - pictures below the screen draw when reached, and are whole on paper', async () => {
  const address = '/owasp-llm-top-10/llm01-2026-prompt-injection/';
  const faded = () => [...document.querySelectorAll('main figure li')].filter((s) => getComputedStyle(s).opacity !== '1').length;
  // Steps are held back only once the page is alive, which takes longer on a slow computer
  const waiting = (page) => page.waitForFunction(faded, { timeout: 10000 });
  const tab = await open(address, { width: 390 });
  await waiting(tab);
  await tab.$eval('main figure', (f) => f.scrollIntoView({ block: 'center' }));
  await tab.waitForFunction(() => [...document.querySelectorAll('main figure')][0].querySelectorAll('li').length > 0
    && [...document.querySelector('main figure').querySelectorAll('li')].every((s) => getComputedStyle(s).opacity === '1'), { timeout: 5000 });
  const paper = await open(address, { width: 390 });
  await waiting(paper);
  await paper.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  assert.equal(await paper.evaluate(faded), 0);
});

test('Motion - the phone menu only ever comes in from the right', async () => {
  const tab = await open('/', { width: 390, height: 800 });
  const seen = await tab.evaluate(async () => {
    document.querySelector('button[aria-label="Open navigation menu"]').click();
    const lefts = [];
    let scrolled = 0;
    for (const start = performance.now(); performance.now() - start < 600;) {
      await new Promise(requestAnimationFrame);
      const menu = document.querySelector('#primary-navigation');
      if (!menu) continue;
      lefts.push(menu.getBoundingClientRect().left);
      // What Safari does when something off the screen is focused
      menu.parentElement.scrollLeft = 320;
      scrolled = Math.max(scrolled, menu.parentElement.scrollLeft);
    }
    return { lefts, scrolled, focused: document.activeElement.getAttribute('aria-label') };
  });
  const end = seen.lefts.at(-1);
  assert.ok(seen.lefts.length > 5 && seen.lefts.every((x) => x >= end - 1), `The menu went past its place: ${seen.lefts.map(Math.round)}`);
  assert.equal(end, 0, 'The menu fills the screen');
  assert.equal(await tab.$eval('#primary-navigation', (menu) => menu.offsetWidth), 390);
  const closeTop = await tab.$eval('#primary-navigation', (menu) => {
    menu.scrollTop = menu.scrollHeight;
    return menu.scrollTop > 0 && menu.querySelector('button').getBoundingClientRect().top;
  });
  assert.ok(closeTop !== false && closeTop >= 0, 'The close button stays in reach while the menu scrolls');
  // Until the font of the site arrives, another one is used and may be wider
  await tab.$eval('.site-header a[href="/"] span', (title) => { title.style.letterSpacing = '3px'; });
  for (const width of [320, 390]) {
    await tab.setViewport({ width, height: 800 });
    const right = await tab.$eval('button[aria-label="Open navigation menu"]', (b) => b.getBoundingClientRect().right);
    assert.ok(right <= width - 15, `At ${width}px the menu button must stay on the screen, it ends at ${right}`);
  }
  assert.equal(seen.scrolled, 0, 'The menu must not be scrollable sideways');
  assert.equal(seen.focused, 'Close navigation menu');
});

test('Reading progress - going on fills the bar of the guide and the circle on the home page', async () => {
  const tab = await open('/secure-mcp-guide/introduction-background/');
  const shown = () => tab.$eval('.guide-progress', (bar) => bar.getAttribute('aria-valuetext'));
  assert.equal(await shown(), '0 of 13 pages read');
  await press(tab, 'a[rel="next"]');
  await tab.waitForSelector('a[rel="prev"]');
  await settled(tab);
  assert.equal(await shown(), '1 of 13 pages read');
  await tab.evaluate(() => window.scrollTo(0, 600));
  const top = await tab.$eval('.guide-progress', (bar) => bar.getBoundingClientRect().top);
  assert.ok(top >= 55 && top <= 57, `The bar must stay under the header while reading, it is at ${top}`);
  await press(tab, 'header a[href="/"]');
  await tab.waitForFunction(() => document.querySelector('main a[href="/secure-mcp-guide/"]')?.textContent.includes('8%'));
  await tab.reload({ waitUntil: 'load' });
  await tab.waitForFunction(() => document.querySelector('main a[href="/secure-mcp-guide/"]')?.textContent.includes('8% read'));
  const sizes = await tab.$$eval('[data-ring]', (rings) => rings.map((r) => r.offsetWidth));
  assert.ok(sizes.length >= 5 && sizes.every((s) => s === 20), `The circles are as large as the icons: ${sizes}`);
  assert.deepEqual(tab.errors, []);
});

test('Motion - people who asked for less movement get none', async () => {
  const tab = await open('/', { less: true });
  await press(tab, 'main a[href="/topics/prompt-injection/"], main ul.grid a');
  await tab.waitForFunction(() => location.pathname !== '/' && !document.querySelector('main [data-loading]'));
  await tab.goto(`${origin}/tests/`, { waitUntil: 'load' });
  await tab.select('select[aria-label="Group by"]', 'severity');
  await press(tab, 'header button[title*="theme"]');
  assert.deepEqual(await moved(tab), { pages: [], parts: 0 });
  assert.equal(await tab.evaluate(() => document.getAnimations().length), 0);
  assert.deepEqual(tab.errors, []);
});
