/** The own pages of tools and incidents, folded lists and the page for wrong addresses. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { visibleText, squash } from '../helpers/guides.mjs';
import { hrefOf } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import ToolsDirectoryView from './components/ToolsDirectoryView';
  import IncidentsDirectoryView from './components/IncidentsDirectoryView';
  import NotFound from './components/NotFound';
  import { ToolRows } from './components/CatalogueLists';
  import { useFold } from './utils/useFold';
  import { getEnrichedTool } from './data/tool_details_catalog';
  export { getEnrichedTool };
  export { catalogueTools, catalogueIncidents, hasToolPage } from './utils/catalogue';
  export { toolRef, incidentRef, slugify } from './routing';
  const html = (type, props) => renderToStaticMarkup(React.createElement(type, props));
  const noop = () => {};
  export const tool = (slug) => html(ToolsDirectoryView, { globalDomain: 'ALL', onSelectTool: noop, slug });
  export const incident = (slug) => html(IncidentsDirectoryView, { globalDomain: 'ALL', onSelectIncident: noop, slug });
  export const rows = (tools) => html(ToolRows, { tools, onOpen: noop });
  export const notFound = (props) => html(NotFound, props);
  const Fold = ({ count }) => { const [cls, button] = useFold(count, 5); return <div className={cls}><ul>{Array.from({ length: count }, (_, i) => <li key={i}>item {i}</li>)}</ul>{button}</div>; };
  export const fold = (count) => html(Fold, { count });
`);
const has = (markup, value, where) => assert.ok(squash(visibleText(markup)).includes(squash(value)), `${where} is not shown: "${value.slice(0, 90)}"`);
const tools = m.catalogueTools('ALL');
const incidents = m.catalogueIncidents('ALL');

test('Record pages - every tool has its own page with all its verified details', () => {
  assert.equal(new Set(tools.map((t) => m.slugify(t.name))).size, tools.length, 'Two tools share an address');
  for (const t of tools) {
    const markup = m.tool(m.slugify(t.name));
    const d = m.getEnrichedTool(t);
    assert.equal(markup.match(/<h1/g)?.length, 1, t.name);
    for (const x of [t.name, d.authorOrMaintainer, d.license, d.longDescription, d.typicalUseCase, ...d.keyFeatures, ...d.ecosystem]) has(markup, x, t.name);
    assert.ok(markup.includes(t.url.replace(/&/g, '&amp;')), t.name);
  }
});

test('Record pages - every incident has its own page with all its details', () => {
  assert.equal(new Set(incidents.map((i) => m.slugify(i.title))).size, incidents.length, 'Two incidents share an address');
  for (const i of incidents) {
    const markup = m.incident(m.slugify(i.title));
    assert.equal(markup.match(/<h1/g)?.length, 1, i.title);
    for (const k of ['title', 'year', 'targetOrVictim', 'attackVector', 'impact', 'remediation', 'lessonsLearned']) if (i[k]) has(markup, i[k], i.title);
  }
});

test('Record pages - only tools of the directory get a link, the others open in place', () => {
  const [known] = tools;
  const other = { ...known, name: 'A module of some tool' };
  assert.equal(m.hasToolPage(other.name), false);
  const markup = m.rows([known, other]);
  assert.ok(markup.includes(`href="${hrefOf(m.toolRef(known.name))}"`));
  assert.equal(markup.match(/<a /g).length, 1);
  assert.equal(markup.match(/<button type="button"/g).length, 1);
});

test('Record pages - an unknown address explains itself', () => {
  for (const bad of ['nope', '__proto__', 'constructor']) {
    assert.match(m.tool(bad), /There is no such tool/);
    assert.match(m.incident(bad), /There is no such incident/);
  }
  assert.match(m.notFound({}), /There is no such page/);
});

test('Folded lists - every item is on the page, only the rest is hidden', () => {
  const long = m.fold(12);
  assert.equal(long.match(/<li>/g).length, 12);
  assert.ok(long.includes('class="fold-5"') && long.includes('aria-expanded="false"') && long.includes('Show all 12'));
  assert.ok(!m.fold(5).includes('<button'));
});
