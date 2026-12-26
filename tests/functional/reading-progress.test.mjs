/** Reading progress: the circles of the home page and the bar of the guides must tell the same story. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { loadGuides } from '../helpers/guides.mjs';

const [{ guides, model, render }, { progress, start, home, index }] = await Promise.all([
  loadGuides(),
  loadSource(`
    import React from 'react';
    import { renderToStaticMarkup } from 'react-dom/server.browser';
    import HomeView from './components/HomeView';
    import SectionIndexView from './components/SectionIndexView';
    export * as progress from './utils/readingProgress';
    export { GUIDE as start } from './components/StartView';
    export const home = renderToStaticMarkup(React.createElement(HomeView, { onOpenSearch() {} }));
    export const index = renderToStaticMarkup(React.createElement(SectionIndexView, { kind: 'guides' }));
  `),
]);
const all = [...Object.values(guides), start];
const counted = (guide) => guide.chapters.filter((c) => !c.lookup).flatMap((c) => c.pages);

test('Reading progress - the table of addresses knows exactly the pages of every guide', () => {
  for (const guide of all) {
    const pages = counted(guide);
    assert.equal(progress.guidePages(guide.route).length, pages.length, guide.route);
    pages.forEach((page, i) => {
      // As the reader saves it: every section of one page
      const saved = page.sections.map((s) => s.id);
      assert.deepEqual(progress.readingOf(guide.route, saved), { read: 1, total: pages.length }, `${guide.route} page ${i + 1}`);
    });
    assert.equal(progress.percentOf(progress.readingOf(guide.route, pages.flatMap((p) => p.sections.map((s) => s.id)))), 100);
  }
});

test('Reading progress - lookup pages do not count, damaged storage counts as nothing', () => {
  assert.equal(progress.guidePages('start').length, 10);
  assert.equal(progress.readingOf('start', ['words']).read, 0);
  for (const bad of [null, {}, 'x', 7, ['__proto__', 'nothing'], { __proto__: ['words'] }]) assert.equal(progress.readingOf('secure-mcp-guide', bad).read, 0);
});

test('Reading progress - 0% and 100% mean not started and finished', () => {
  assert.deepEqual([[0, 300], [1, 300], [150, 300], [299, 300], [300, 300], [0, 0]].map(([read, total]) => progress.percentOf({ read, total })), [0, 1, 50, 99, 100, 0]);
});

test('Reading progress - every guide has its circle, and the reader its bar', () => {
  for (const html of [home, index]) assert.equal((html.match(/ring-arc/g) ?? []).length >= 5, true);
  for (const guide of Object.values(guides)) {
    const total = counted(guide).length;
    for (const id of [undefined, model.pagesOf(guide)[0].id]) {
      const html = render(guide, id);
      assert.ok(html.includes('role="progressbar"') && html.includes(`0 of ${total} pages read`), `${guide.route} ${id}`);
    }
  }
});
