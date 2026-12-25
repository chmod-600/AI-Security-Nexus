/**
 * Functional tests — framework lists, risk pages and detail dialogs, rendered for real.
 * They fail if a text of the catalogue disappears, a link leads nowhere or a page loses
 * its structure.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { visibleText, squash } from '../helpers/guides.mjs';
import { linkTo, linksIn } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import OwaspTop10View, { findRisk } from './components/OwaspTop10View';
  import AgenticTop10View from './components/AgenticTop10View';
  import HomeView from './components/HomeView';
  import SectionIndexView from './components/SectionIndexView';
  import { ToolDetailModal } from './components/ToolDetailModal';
  import { IncidentDetailModal } from './components/IncidentDetailModal';
  export { findRisk };
  export { TOPICS } from './data/data_topics';
  export { FRAMEWORKS } from './data/frameworks';
  export { GUIDES } from './data/guides';
  export { ATTACK_PATHS } from './data/data_attack_paths';
  export { TOOLS_BY_THREAT_ID, mergeTools } from './data/tools_catalog';
  export { INCIDENTS_BY_THREAT_ID } from './data/incidents_catalog';
  export { INCIDENT_DATABASE } from './data/incident_details_catalog';
  export { getEnrichedTool } from './data/tool_details_catalog';
  export { AGENTIC_APPLICATIONS_OVERVIEW, AGENTIC_SKILLS_OVERVIEW, OWASP_AGENTIC_APPLICATIONS_DATA as asi, OWASP_AGENTIC_THREATS_DATA as ast } from './data';
  export { OWASP_TOP_10_DATA as llm } from './data/data_llm';
  export { OWASP_ML_TOP_10_DATA as ml } from './data/data_ml';
  export { OWASP_MCP_TOP_10_DATA as mcp } from './data/data_mcp';
  export { OWASP_SAIF_THREATS_DATA as saif } from './data/data_saif';
  const html = (type, props) => renderToStaticMarkup(React.createElement(type, props));
  export const list = (data, id) => html(OwaspTop10View, { data, title: 'List', description: 'About', indexHref: '#/x', sourceUrl: 'https://example.org/', initialExpandedId: id });
  export const agentic = (id) => html(AgenticTop10View, { initialExpandedId: id });
  export const home = () => html(HomeView, { onOpenSearch: () => {} });
  export const index = (kind) => html(SectionIndexView, { kind });
  export const toolDialog = (tool) => html(ToolDetailModal, { tool, onClose: () => {}, onNavigateToOwasp: () => {} });
  export const incidentDialog = (incident) => html(IncidentDetailModal, { incident, onClose: () => {}, onNavigateToOwasp: () => {} });
`);

const LISTS = [m.llm, m.ml, m.asi, m.ast, m.mcp, m.saif];
const pages = LISTS.flatMap((data) => data.map((entry) => ({ entry, data, markup: m.list(data, entry.id) })));
const has = (markup, value, where) => assert.ok(squash(visibleText(markup)).includes(squash(value)), `${where} is not shown: "${value.slice(0, 90)}"`);
const allRisks = new Set([...LISTS.flat().map((e) => e.id), ...m.FRAMEWORKS.flatMap((f) => f.entries.map((e) => e.id))]);

test('Risk pages - all 65 show every text of their entry', () => {
  assert.equal(pages.length, 65);
  for (const { entry, markup } of pages) {
    const texts = [
      entry.title, entry.whyUnique, ...entry.commonRisks, ...entry.preventionStrategies,
      ...entry.description.split('\n'),
      ...entry.attackScenarios.flatMap((s) => [s.title, s.description]),
      ...(entry.realWorldEvidence ?? []),
      ...(entry.implementationNotes ?? []).flatMap((n) => [n.title, ...n.content.split('\n')]),
      ...(entry.owaspMappings ?? []), ...(entry.otherMappings ?? []), ...(entry.mitreAtlasRefs ?? []),
      ...(entry.maestroMappings ?? []).flatMap((x) => [x.layer, x.name, x.details]),
      ...(entry.relatedRisks ?? []).flatMap((r) => [r.title, r.relationship]),
      ...entry.references.map((r) => r.title),
    ].filter(Boolean);
    for (const t of texts) has(markup, t, entry.id);
  }
});

test('Risk pages - the attack path is drawn with its control', () => {
  for (const { entry, markup } of pages) {
    const p = m.ATTACK_PATHS[entry.id];
    for (const t of [p.gist, p.stop, ...p.steps.map((s) => s.text), `Stop it before step ${p.stopBefore + 1}`]) has(markup, t, entry.id);
  }
});

test('Risk pages - long lists say how much they hold', () => {
  for (const { entry, markup } of pages) {
    const incidents = (m.INCIDENTS_BY_THREAT_ID[entry.id] ?? []).length;
    if (incidents > 5) assert.ok(markup.includes(`Show all ${incidents}`), `${entry.id}: ${incidents} cases`);
    const tools = m.mergeTools(m.TOOLS_BY_THREAT_ID[entry.id] ?? [], entry.suggestedTools ?? []).length;
    if (tools > 0) assert.ok(markup.includes(`${tools} of ${tools} tools`), `${entry.id}: ${tools} tools`);
  }
});

test('Risk pages - one h1, contents match the sections, siblings in order', () => {
  for (const { entry, data, markup } of pages) {
    assert.equal(markup.match(/<h1/g).length, 1, entry.id);
    const nav = markup.split('<nav aria-label="Contents">')[1].split('</nav>')[0];
    const names = [...markup.matchAll(/<section id="[\w-]+" aria-label="([^"]+)"/g)].map((x) => x[1]);
    assert.ok(names.length >= 6, entry.id);
    for (const n of names) assert.ok(nav.includes(`>${n}</button>`), `${entry.id}: ${n} missing from contents`);
    const at = data.indexOf(entry);
    const pager = markup.split('aria-label="Previous and next risk"')[1];
    assert.deepEqual(linksIn(pager).map((l) => l.id).slice(0, 2), [data[at - 1]?.id, data[at + 1]?.id].filter(Boolean));
  }
});

test('Risk pages - links: related risks exist, external ones are safe', () => {
  for (const { entry, markup } of pages) {
    for (const r of entry.relatedRisks ?? []) assert.ok(allRisks.has(r.id), `${entry.id} links to ${r.id}`);
    for (const [tag] of markup.matchAll(/<a [^>]*href="https?:[^>]*>/g)) assert.ok(tag.includes('target="_blank"') && tag.includes('rel="noopener noreferrer"'), tag);
    for (const [tag] of markup.matchAll(/<button [^>]*>/g)) assert.ok(tag.includes('type="button"'), tag);
  }
});

test('Framework lists - every risk is linked, with the map and the original source', () => {
  for (const data of LISTS) {
    const markup = m.list(data, null);
    for (const e of data) assert.ok(markup.includes(linkTo(`#/${e.id}`)), e.id);
    // Each row names the parts its example attack crosses, so nobody has to decode a drawing.
    assert.equal(visibleText(markup).match(/Example attack: /g).length, data.length);
    assert.ok(markup.includes('Read the original publication'));
    assert.ok(visibleText(markup).split(/\s+/).length < 520, 'A list is for choosing: keep it short');
  }
});

test('Framework lists - older and shorter codes open the right risk', () => {
  for (const id of ['LLM01:2026', 'llm1', 'LLM01', 'LLM01:2025']) assert.equal(m.findRisk(m.llm, id)?.id, 'LLM01:2026', id);
  assert.equal(m.findRisk(m.llm, 'LLM10')?.id, 'LLM10:2026');
  assert.equal(m.findRisk(m.mcp, 'MCP1')?.id, 'MCP1:2025');
  assert.equal(m.findRisk(m.mcp, 'MCP10')?.id, 'MCP10:2025');
  assert.equal(m.findRisk(m.saif, 'SAIF-10')?.id, 'SAIF-R10');
  assert.equal(m.findRisk(m.llm, 'nonsense'), undefined);
  assert.equal(m.findRisk(m.llm, null), undefined);
});

test('Agentic lists - applications and skills each have an address, an overview and a source', () => {
  const cases = [
    [null, m.asi, m.AGENTIC_APPLICATIONS_OVERVIEW, 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/'],
    ['skills', m.ast, m.AGENTIC_SKILLS_OVERVIEW, 'https://owasp.org/www-project-agentic-skills-top-10/'],
  ];
  for (const [id, data, overview, source] of cases) {
    const markup = m.agentic(id);
    for (const e of data) assert.ok(markup.includes(linkTo(`#/${e.id}`)), e.id);
    assert.ok(markup.includes(`href="${source}"`));
    for (const t of [overview.edition, overview.scopeNote, overview.severityNote, ...overview.triageSteps, ...overview.terminology.flatMap((x) => [x.term, x.definition]), ...overview.riskGroups.flatMap((g) => [g.title, g.description])].filter(Boolean)) has(markup, t, String(id));
  }
  for (const id of ['asi03', 'AST07']) has(m.agentic(id), m.findRisk([...m.asi, ...m.ast], id).description.split('\n')[0], id);
});

test('Home and index pages - every destination is there and the text stays short', () => {
  const home = m.home();
  const targets = [...m.TOPICS.map((t) => `#/topics/${t.id}`), ...m.FRAMEWORKS.map((f) => f.href), ...m.GUIDES.map((g) => g.href)];
  for (const href of targets) assert.ok(home.includes(linkTo(href)), href);
  assert.ok(visibleText(home).split(/\s+/).length < 260, 'The home page is for choosing: keep it short');
  for (const t of m.TOPICS) has(m.index('topics'), t.summary, t.id);
  for (const f of m.FRAMEWORKS) has(m.index('frameworks'), f.covers, f.id);
  for (const g of m.GUIDES) has(m.index('guides'), g.useWhen, g.href);
  for (const kind of ['topics', 'frameworks', 'guides']) assert.ok(!/<svg(?![^>]*aria-hidden)/.test(m.index(kind)), `${kind}: decorative icons must be hidden`);
});

test('Dialogs - tools and incidents show all their verified details', () => {
  const tools = new Map(Object.values(m.TOOLS_BY_THREAT_ID).flat().map((t) => [t.name, t]));
  for (const tool of tools.values()) {
    const markup = m.toolDialog({ ...tool, mappedThreats: ['LLM01:2026'] });
    const d = m.getEnrichedTool(tool);
    for (const t of [tool.name, d.authorOrMaintainer, d.license, d.longDescription, d.typicalUseCase, ...d.installationOrQuickstart.split('\n'), ...d.keyFeatures, ...d.ecosystem, 'Prompt Injection']) has(markup, t, tool.name);
    assert.ok(markup.includes('role="dialog"') && markup.includes('aria-modal="true"') && markup.includes('aria-label="Close dialog"'));
  }
  for (const incident of Object.values(m.INCIDENT_DATABASE)) {
    const markup = m.incidentDialog(incident);
    for (const k of ['title', 'year', 'targetOrVictim', 'severity', 'attackVector', 'impact', 'recoveryTime', 'repercussions', 'remediation', 'lessonsLearned']) has(markup, incident[k], incident.title);
  }
});
