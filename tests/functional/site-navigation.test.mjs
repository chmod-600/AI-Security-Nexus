/**
 * Functional tests: the five-section navigation, and every route it depends on.
 * These run the real navigation and routing modules.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadSource, rootDir } from '../helpers/load-ts.mjs';
import { hrefOf, parseRef, placeAt } from '../helpers/links.mjs';

const read = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');
const app = read('src/App.tsx');

const { NAV_SECTIONS, DOMAIN_FILTERED_VIEWS, sectionForView, isActivePage } = await loadSource("export * from './navigation';");
const parse = parseRef;

const pages = NAV_SECTIONS.flatMap((s) => s.pages);
const viewUnion = read('src/navigation.ts').match(/export type AppView =([\s\S]*?);/)[1];
const allViews = [...viewUnion.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);

test('Navigation - exactly five top-level sections', () => {
  assert.deepEqual(NAV_SECTIONS.map((s) => s.label), ['Topics', 'Frameworks', 'Guides', 'Tests', 'Resources']);
});

test('Navigation - every view belongs to a section, except home', () => {
  assert.equal(allViews.length, 23);
  for (const view of allViews.filter((v) => v !== 'dashboard' && v !== 'not-found')) {
    assert.ok(sectionForView(view), `${view} is not reachable from any section`);
  }
  assert.equal(sectionForView('dashboard'), undefined);
});

test('Navigation - every link opens the view it is labelled with', () => {
  for (const page of pages) {
    const state = parse(page.href);
    assert.equal(state.view, page.view, `${page.href} opens ${state.view}`);
    assert.ok(isActivePage(page, state.view, state.pillar), `${page.label} is not highlighted on its own page`);
    const active = pages.filter((p) => isActivePage(p, state.view, state.pillar));
    assert.equal(active.length, 1, `${page.href} highlights ${active.length} pages`);
  }
  for (const section of NAV_SECTIONS) {
    assert.equal(sectionForView(parse(section.href).view)?.id, section.id, `${section.href} opens another section`);
  }
});

test('Navigation - App.tsx renders every view in the union', () => {
  for (const view of allViews) assert.ok(app.includes(`currentView === '${view}'`), `App.tsx never renders ${view}`);
});

test('Routing - links published before the redesign still open the same place', () => {
  const legacy = {
    '#/dashboard': 'dashboard', '#/threat-model': 'threat-model', '#/mitre-atlas': 'mitre-atlas',
    '#/owasp-top10': 'owasp-top10', '#/owasp-ml-top10': 'owasp-ml-top10', '#/owasp-agent-top10': 'owasp-agent-top10',
    '#/owasp-saif-top10': 'owasp-saif-top10', '#/owasp-mcp-top10': 'owasp-mcp-top10',
    '#/secure-mcp-guide': 'secure-mcp-guide', '#/genai-data-security': 'genai-data-security',
    '#/data-security-best-practices': 'data-security-best-practices', '#/data-security-best-practices/BP-4.P1': 'data-security-best-practices',
    '#/red-teaming-manual': 'red-teaming-manual', '#/securing-agentic-apps': 'securing-agentic-apps',
    '#/audit-checklist': 'audit-checklist', '#/tools': 'tools', '#/incidents': 'incidents', '#/tests': 'tests',
    '#/LLM01:2026': 'owasp-top10', '#/ML01:2023': 'owasp-ml-top10', '#/ASI01': 'owasp-agent-top10',
    '#/AST01': 'owasp-agent-top10', '#/MCP1:2025': 'owasp-mcp-top10', '#/SAIF-R01': 'owasp-saif-top10',
    '#/DOM-05': 'red-teaming-manual', '#/phase-1-planning-scoping': 'red-teaming-manual', '#/minimum-bar': 'secure-mcp-guide',
    '#/DSGAI01': 'genai-data-security', '#/genai-data-security-context': 'genai-data-security', '#/SAA-1.1': 'securing-agentic-apps',
    '#/AITG-APP-01': 'detail', '#/detail/AITG-APP-01': 'detail',
  };
  for (const [hash, view] of Object.entries(legacy)) assert.equal(parse(hash).view, view, hash);
  assert.equal(parse('#/genai-data-security-context').id, 'genai-data-security-context');
  assert.equal(parse('#/securing-agentic-apps/SAA-3.3.7').id, 'SAA-3.3.7');
});

test('Routing - new pages survive a round trip through the address bar', () => {
  for (const ref of ['#/topics', '#/topics/supply-chain', '#/frameworks', '#/guides', '#/start', '#/start/plan-rag-build']) assert.deepEqual(placeAt(hrefOf(ref)), parse(ref), ref);
  assert.equal(hrefOf('#/start/plan-rag-build'), '/ai-security-nexus/start/plan-rag-build/');
});

test('Header - search, theme switch, menu and system filter are operable', () => {
  const header = read('src/components/SiteHeader.tsx');
  assert.ok(header.includes('onClick={onOpenSearch}') && header.includes('⌘K'));
  assert.ok(header.includes('aria-label={`Switch to ${nextTheme} theme`}'));
  assert.ok(header.includes('aria-expanded={isOpen}') && header.includes('aria-controls="primary-navigation"'));
  assert.ok(header.includes('aria-label="Close navigation menu"') && header.includes('onClick={onClose}'));
  assert.ok(header.includes("aria-current={active ? 'page' : undefined}"));
  assert.ok(header.includes('<Logo '));
  assert.ok(app.includes('<SectionNav') && app.includes('<SiteHeader') && app.includes('<SiteFooter'));
});

test('System filter - shown only where the view uses it', () => {
  assert.deepEqual([...DOMAIN_FILTERED_VIEWS].sort(), ['audit-checklist', 'incidents', 'tests', 'threat-model', 'tools']);
  assert.ok(read('src/components/SiteHeader.tsx').includes('DOMAIN_FILTERED_VIEWS.has(currentView)'));
});

test('In-app links are real anchors that respect open-in-new-tab', () => {
  const link = read('src/components/HashLink.tsx');
  assert.ok(link.includes('<a') && link.includes('href={hrefOf(href)}'));
  assert.ok(link.includes('e.metaKey') && link.includes('e.ctrlKey'));
});
