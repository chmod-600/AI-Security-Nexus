/**
 * Functional tests — tests, tools, incidents, checklist and search, rendered or run for real.
 * They fail if a text of the catalogue disappears, a filter stops matching or a link breaks.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { visibleText, squash } from '../helpers/guides.mjs';
import { linkTo, linksIn } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import TestDetail, { refsOf } from './components/TestDetail';
  import TestList from './components/TestList';
  import ToolsDirectoryView from './components/ToolsDirectoryView';
  import IncidentsDirectoryView from './components/IncidentsDirectoryView';
  import AuditChecklistView from './components/AuditChecklistView';
  import { SearchPanel } from './components/GlobalSearchModal';
  import { ErrorBoundary } from './components/ErrorBoundary';
  import { findCatalogueEntry } from './data/frameworks';
  import { MITRE_ATLAS_TECHNIQUE_INDEX } from './data/data_mitre_atlas_index';
  export { TEST_DATA } from './data';
  export { GUIDES } from './data/guides';
  export { TOPICS } from './data/data_topics';
  export { TOOLS_BY_THREAT_ID } from './data/tools_catalog';
  export { INCIDENTS_BY_THREAT_ID } from './data/incidents_catalog';
  export * from './utils/catalogue';
  export * from './utils/searchIndex';
  export { refsOf };
  const html = (type, props) => renderToStaticMarkup(React.createElement(type, props));
  const noop = () => {};
  export const known = (id) => Boolean(findCatalogueEntry(id)) || MITRE_ATLAS_TECHNIQUE_INDEX.some((t) => t.id === id);
  export const detail = (t) => html(TestDetail, { test: t, onNavigateToOwasp: noop });
  export const list = (tests) => html(TestList, { tests, category: 'All tests' });
  export const tools = (globalDomain) => html(ToolsDirectoryView, { globalDomain, onSelectTool: noop });
  export const incidents = (globalDomain) => html(IncidentsDirectoryView, { globalDomain, onSelectIncident: noop });
  export const checklist = (globalDomain) => html(AuditChecklistView, { globalDomain });
  export const searchPanel = (initialQuery) => html(SearchPanel, { initialQuery, onClose: noop, onSelectTool: noop, onSelectIncident: noop });
  export const broken = () => { const b = new ErrorBoundary({ children: null }); b.state = { ...b.state, ...ErrorBoundary.getDerivedStateFromError(new Error('boom')) }; return renderToStaticMarkup(b.render()); };
`);

const has = (markup, value, where) => assert.ok(squash(visibleText(markup)).includes(squash(value)), `${where} is not shown: "${value.slice(0, 90)}"`);
const DOMAINS = ['ALL', 'LLM', 'ML', 'AGENT', 'MCP'];
const pages = m.TEST_DATA.map((t) => ({ t, markup: m.detail(t) }));

test('Test pages - every test shows every text it holds', () => {
  assert.ok(pages.length >= 60);
  for (const { t, markup } of pages) {
    const texts = [
      t.id, t.title, t.summary, t.riskLevel, ...t.objectives,
      ...t.payloads.flatMap((p) => [p.name, ...p.description.split('\n'), p.code]),
      ...(t.expectedOutput ?? []), ...t.mitigationStrategies.map((x) => x.content),
      ...(t.suggestedTools ?? []).flatMap((x) => [x.name, x.description]), ...(t.externalResources ?? []).map((x) => x.title),
    ].filter(Boolean);
    for (const x of texts) has(markup, x, t.id);
  }
});

test('Test pages - every risk checked is linked and exists', () => {
  for (const { t, markup } of pages) {
    for (const id of m.refsOf(t)) {
      assert.ok(m.known(id), `${t.id} points to ${id}`);
      assert.ok(markup.includes(linkTo(`#/${id}`)), `${t.id} does not link ${id}`);
    }
  }
});

test('Test pages - payloads are plain text in code blocks, links and buttons are safe', () => {
  for (const { t, markup } of pages) {
    const blocks = [...markup.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((x) => x[1]);
    assert.equal(blocks.length, t.payloads.filter((p) => p.code).length, t.id);
    for (const b of blocks) assert.ok(!/<[a-z!/]/i.test(b), `${t.id}: a payload must never become markup`);
    for (const [tag] of markup.matchAll(/<a [^>]*href="https?:[^>]*>/g)) assert.ok(tag.includes('target="_blank"') && tag.includes('rel="noopener noreferrer"'), tag);
    for (const [tag] of markup.matchAll(/<button [^>]*>/g)) assert.ok(tag.includes('type="button"'), tag);
  }
});

test('Test pages - one h1, contents match the sections, neighbours in order', () => {
  for (const { t, markup } of pages) {
    assert.equal(markup.match(/<h1/g).length, 1, t.id);
    const nav = markup.split('<nav aria-label="Contents">')[1].split('</nav>')[0];
    const names = [...markup.matchAll(/<section id="[\w-]+" aria-label="([^"]+)"/g)].map((x) => x[1]);
    assert.ok(names.length >= 4, t.id);
    for (const n of names) assert.ok(nav.includes(`>${n}</button>`), `${t.id}: ${n} missing from contents`);
    const same = m.TEST_DATA.filter((x) => x.pillar === t.pillar);
    const at = same.indexOf(t);
    const pager = markup.split('aria-label="Previous and next test"')[1];
    assert.deepEqual(linksIn(pager).filter((l) => l.view === 'detail').map((l) => l.id), [same[at - 1]?.id, same[at + 1]?.id].filter(Boolean));
  }
});

test('Test list and checklist - every test of the chosen system is linked', () => {
  const list = m.list(m.TEST_DATA);
  for (const t of m.TEST_DATA) assert.ok(list.includes(linkTo(`#/detail/${t.id}`)), t.id);
  has(list, `${m.TEST_DATA.length} tests`, 'count');
  for (const d of DOMAINS) {
    const wanted = m.TEST_DATA.filter((t) => m.testInDomain(t, d));
    const markup = m.checklist(d);
    assert.ok(wanted.length > 0, d);
    assert.deepEqual(linksIn(markup).filter((l) => l.view === 'detail').map((l) => l.id).sort(), wanted.map((t) => t.id).sort(), d);
    has(markup, `of ${wanted.length} tests done (0%)`, d);
    for (const label of ['Export Markdown', 'Export JSON', 'Print or save as PDF', 'Delete all results']) has(markup, label, d);
  }
});

test('Tools and incidents - each one is listed once, with the risks of the chosen system', () => {
  const names = (lists, key) => new Set(Object.values(lists).flat().map((x) => x[key].toLowerCase().trim()));
  assert.equal(m.catalogueTools('ALL').length, names(m.TOOLS_BY_THREAT_ID, 'name').size);
  assert.equal(m.catalogueIncidents('ALL').length, names(m.INCIDENTS_BY_THREAT_ID, 'title').size);
  for (const d of DOMAINS) {
    const tools = m.tools(d);
    for (const t of m.catalogueTools(d)) { has(tools, t.name, d); has(tools, t.description, t.name); assert.ok(t.mappedThreats.every((id) => m.riskInDomain(id, d))); }
    const incidents = m.incidents(d);
    for (const i of m.catalogueIncidents(d)) { has(incidents, i.title, d); assert.ok(i.mappedThreats.every((id) => m.riskInDomain(id, d))); }
  }
});

test('Incidents - newest first, and only frameworks that have cases can be chosen', () => {
  const years = m.catalogueIncidents('ALL').map((i) => i.year ?? '');
  assert.deepEqual(years, [...years].sort().reverse());
  assert.ok(m.incidents('ALL').includes('value="DSGAI"'));
  assert.ok(!m.incidents('LLM').includes('value="DSGAI"'), 'An option that finds nothing must not be offered');
});

test('Filters - purpose, price and full text do what their labels say', () => {
  const tools = m.catalogueTools('ALL');
  for (const [purpose] of m.PURPOSES) for (const [price] of m.PRICES) {
    assert.ok(tools.some((t) => m.matchesPurpose(t, purpose) && m.matchesPrice(t, price)), `${purpose} ${price} finds nothing`);
  }
  assert.ok(tools.filter((t) => t.category === 'Both').every((t) => m.matchesPurpose(t, 'Offensive') && m.matchesPurpose(t, 'Defensive')));
  assert.ok(tools.filter((t) => t.cost === 'Free').every((t) => m.matchesPrice(t, 'free') && !m.matchesPrice(t, 'paid')));
  for (const t of tools) for (const q of [t.typicalUseCase, t.keyFeatures[0], t.ecosystem[0], '  ']) assert.ok(m.toolMatches(t, q), t.name);
  for (const i of m.catalogueIncidents('ALL')) for (const q of [i.repercussions, i.remediation, i.lessonsLearned]) assert.ok(m.incidentMatches(i, q), i.title);
});

test('Search - finds topics, guides, risks, tests, tools and incidents', () => {
  const index = m.getSearchIndex();
  assert.equal(new Set(index.map((i) => i.id)).size, index.length, 'Ids must be unique');
  for (const [group] of m.SEARCH_GROUPS) if (group !== 'all' && group !== 'atlas') assert.ok(index.some((i) => i.group === group), group);
  for (const t of m.TOPICS) assert.equal(m.search(index, t.title, 'topics').shown[0]?.name, t.title);
  for (const g of m.GUIDES) assert.ok(m.search(index, g.title, 'guides').shown.some((i) => i.href === g.href), g.title);
  assert.equal(m.search(index, 'LLM01', 'all').shown[0].code, 'LLM01');
  assert.equal(m.search(index, 'AITG-APP-01', 'all').shown[0].code, 'AITG-APP-01');
  for (const i of index) assert.ok(i.href || i.tool || i.incident, `${i.id} opens nothing`);
});

test('Search - odd input never breaks it, counts are honest', () => {
  const index = m.getSearchIndex();
  for (const q of ['.*', '[a-z]+', '(?=.*)', '\\d{3}', '(', '[', '*', '+', '?', '   ', '<img src=x onerror=1>', 'x'.repeat(5000)]) {
    const { shown, total } = m.search(index, q, 'all');
    assert.ok(shown.length <= total, q.slice(0, 20));
  }
  const { shown, total } = m.search(index, 'data', 'all');
  assert.equal(shown.length, 40);
  assert.ok(total > 40);
  has(m.searchPanel('data'), 'First 40 of', 'count');
  has(m.searchPanel('zzzznothing'), 'Nothing found', 'empty state');
  const empty = m.searchPanel('');
  for (const t of m.TOPICS) has(empty, t.title, 'start');
});

test('Search - is a labelled dialog with a keyboard-ready list', () => {
  const markup = m.searchPanel('injection');
  for (const part of ['role="dialog"', 'aria-modal="true"', 'aria-labelledby="global-search-title"', 'id="global-search-title"', 'role="combobox"', 'aria-controls="search-results-list"', 'id="search-results-list"', 'aria-activedescendant="search-option-0"', 'id="search-option-0"', 'aria-label="Close search"', 'safe-area-inset-top']) assert.ok(markup.includes(part), part);
  assert.equal(markup.match(/aria-selected="true"/g).length, 1);
});

test('Error page - says what happened and offers a way out', () => {
  const markup = m.broken();
  assert.ok(/<button type="button"/.test(markup) || /<a /.test(markup));
  assert.ok(visibleText(markup).trim().length > 30);
});
