/**
 * Topics group the catalogue entries. The grouping is ours, so these tests make sure it
 * never hides, duplicates or invents an entry, and that it says it is not official.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadSource, rootDir } from '../helpers/load-ts.mjs';
import { linkTo, linksIn } from '../helpers/links.mjs';

const { TOPICS, FRAMEWORKS, GUIDES, findCatalogueEntry, TEST_DATA, HomeView, SectionIndexView, TopicView, React, render, parseTheme } =
  await loadSource(`
    export { TOPICS } from './data/data_topics';
    export { FRAMEWORKS, findCatalogueEntry } from './data/frameworks';
    export { GUIDES } from './data/guides';
    export { TEST_DATA } from './data/data';
    export { parseTheme } from './utils/theme';
    export { default as HomeView } from './components/HomeView';
    export { default as SectionIndexView } from './components/SectionIndexView';
    export { default as TopicView } from './components/TopicView';
    export { default as React } from 'react';
    export { renderToStaticMarkup as render } from 'react-dom/server.browser';
  `);

const html = (el, props) => render(React.createElement(el, props)).replace(/<!-- -->/g, '');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const allEntries = FRAMEWORKS.flatMap((f) => f.entries);

test('Topics - every framework entry belongs to exactly one topic', () => {
  const assigned = TOPICS.flatMap((t) => t.threatIds);
  assert.equal(TOPICS.length, 12);
  assert.equal(allEntries.length, 86);
  assert.equal(new Set(assigned).size, assigned.length, 'an entry is listed in two topics');
  assert.deepEqual([...assigned].sort(), allEntries.map((e) => e.id).sort());
});

test('Topics - ids are unique, safe in a URL and described', () => {
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length);
  for (const t of TOPICS) {
    assert.match(t.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(t.title.length > 5 && t.summary.length > 40);
  }
});

test('Topic pages - show each entry with its official title and link', () => {
  for (const topic of TOPICS) {
    const page = html(TopicView, { topicId: topic.id });
    for (const id of topic.threatIds) {
      assert.ok(page.includes(linkTo(`#/${id}`)), `${topic.id} does not link ${id}`);
      assert.ok(page.includes(escape(findCatalogueEntry(id).entry.title)), `${topic.id} does not show the title of ${id}`);
    }
  }
});

test('Topic pages - tests match the exact code (MCP1 is not MCP10)', () => {
  const refs = ['owaspTop10Ref', 'owaspMlTop10Ref', 'owaspAgenticRef', 'owaspSaifRef', 'owaspMcpTop10Ref', 'owaspDsgaiRef'];
  for (const topic of TOPICS) {
    const page = html(TopicView, { topicId: topic.id });
    const shown = linksIn(page).filter((l) => l.view === 'detail').map((l) => l.id).sort();
    const codes = topic.threatIds.map((id) => id.split(':')[0]);
    const expected = TEST_DATA
      .filter((t) => refs.some((r) => t[r] && t[r].split(/[^A-Za-z0-9-]+/).some((c) => codes.includes(c))))
      .map((t) => t.id).sort();
    assert.deepEqual(shown, expected, topic.id);
  }
});

test('Topic pages - an unknown address explains itself instead of breaking', () => {
  for (const bad of ['nope', '__proto__', 'constructor']) {
    assert.ok(html(TopicView, { topicId: bad }).includes('There is no such topic'));
  }
});

test('Topics index - says the grouping is not official', () => {
  assert.ok(html(SectionIndexView, { kind: 'topics' }).includes('The grouping is ours, not an official classification.'));
});

test('Home - links every topic, framework and guide, plus checklist, tools and incidents', () => {
  const page = html(HomeView, { onOpenSearch() {} });
  const hrefs = [
    ...TOPICS.map((t) => `#/topics/${t.id}`), ...FRAMEWORKS.map((f) => f.href), ...GUIDES.map((g) => g.href),
    '#/audit-checklist', '#/tools', '#/incidents',
  ];
  for (const href of hrefs) assert.ok(page.includes(linkTo(href)), `home does not link ${href}`);
  assert.ok(page.includes(`${TEST_DATA.length} practical tests`));
});

test('Theme - only known values are accepted, in the module and in the first-paint script', () => {
  assert.equal(parseTheme('dark'), 'dark');
  assert.equal(parseTheme('light'), 'light');
  for (const bad of ['__proto__', 'constructor', '', null, undefined, {}, '"><script>']) assert.equal(parseTheme(bad), null);
  const index = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(index.includes("if (t !== 'light' && t !== 'dark')"));
  assert.ok(index.includes("localStorage.getItem('nexus-theme')"));
});
