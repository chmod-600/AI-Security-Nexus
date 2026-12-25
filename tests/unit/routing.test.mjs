/**
 * Addresses: every reference used by data and components has one public address, both ways,
 * and every link published before December 2026 (`#/…`) still opens its page.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadSource, rootDir } from '../helpers/load-ts.mjs';
import { hrefOf, isKnown, parseRef, placeAt, routing } from '../helpers/links.mjs';

const { BASE, ROUTE_TABLE, VIEW_PATHS, slugify } = routing;
const { pageTitle, TEST_DATA, TOPICS, FRAMEWORKS, GUIDES, NAV_SECTIONS } = await loadSource(`
  export { pageTitle } from './pageTitle';
  export { TEST_DATA } from './data';
  export { TOPICS } from './data/data_topics';
  export { FRAMEWORKS } from './data/frameworks';
  export { GUIDES } from './data/guides';
  export { NAV_SECTIONS } from './navigation';
`);
const rows = ROUTE_TABLE.flatMap(([view, base, lines]) => lines.trim().split('\n').map((line) => {
  const [slug, ids] = line.trim().split('=');
  const [pages, sections = ''] = ids.split(';');
  return { view, address: `${BASE}${base}/${slug}/`, ids: pages.split(' '), sections: sections.split(' ').filter(Boolean).map((s) => s.split('>')) };
}));

test('Addresses - the generated table is up to date', () => {
  const run = spawnSync(process.execPath, ['scripts/sync-routes.mjs', '--check'], { cwd: rootDir, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test('Addresses - every page has one readable address, and it opens that page', () => {
  assert.ok(rows.length >= 600);
  assert.equal(new Set(rows.map((r) => r.address)).size, rows.length, 'Two pages share an address');
  for (const { view, address, ids } of rows) {
    assert.match(address, /^\/ai-security-nexus\/[a-z0-9-]+\/[a-z0-9-]+\/$/);
    assert.ok(address.length < 140, address);
    const place = placeAt(address);
    assert.deepEqual([place.view, place.id], [view, ids[0]], address);
    for (const form of [address.slice(0, -1), `${address}index.html`, address.toUpperCase().replace(BASE.toUpperCase(), BASE)]) assert.deepEqual(placeAt(form), place, form);
  }
});

test('Addresses - every code and section leads to its page', () => {
  for (const { view, address, ids, sections } of rows) {
    const ref = (id) => (view === 'detail' ? `#/detail/${id}` : `#/${view}/${id}`);
    for (const id of ids) assert.equal(hrefOf(ref(id)), address, id);
    for (const [name] of sections) assert.ok(hrefOf(ref(name)).startsWith(`${BASE}${VIEW_PATHS[view]}/`), name);
  }
  assert.equal(hrefOf('#/secure-mcp-guide/minimum-bar'), hrefOf('#/minimum-bar'));
});

test('Addresses - every view opens at its own address', () => {
  for (const [view, first] of Object.entries(VIEW_PATHS)) assert.equal(placeAt(`${BASE}${first ? `${first}/` : ''}`).view, view);
  for (const p of ['app', 'model', 'infra', 'data']) assert.deepEqual(placeAt(hrefOf(`#/tests/${p}`)), parseRef(`#/tests/${p}`));
  assert.equal(placeAt(hrefOf('#/owasp-agent-top10/skills')).id, 'skills');
});

test('Addresses - codes of earlier editions and short forms open the same risk', () => {
  const same = {
    '#/LLM01:2026': ['#/LLM01', '#/llm1', '#/LLM01:2025', '#/owasp-top10/LLM01'],
    '#/MCP1:2025': ['#/MCP1', '#/mcp01'],
    '#/ML01:2023': ['#/ML01', '#/ml1'],
    '#/SAIF-R10': ['#/SAIF-10', '#/saif-r10'],
    '#/DSGAI01': ['#/dsgai1', '#/DSGAI-01', '#/genai-data-security/DSGAI01'],
    '#/AML.T0051': ['#/aml.t0051', '#/mitre-atlas/T0051'],
  };
  for (const [ref, others] of Object.entries(same)) for (const other of others) assert.equal(hrefOf(other), hrefOf(ref), other);
  assert.notEqual(hrefOf('#/MCP1'), hrefOf('#/MCP10'));
  assert.notEqual(hrefOf('#/LLM1'), hrefOf('#/LLM10'));
});

test('Addresses - published addresses never change', () => {
  const published = {
    '#/LLM01:2026': 'owasp-llm-top-10/llm01-2026-prompt-injection/',
    '#/owasp-agent-top10/skills': 'owasp-agentic-skills-top-10/',
    '#/owasp-saif-top10': 'google-saif/',
    '#/threat-model': 'risk-map/',
    '#/topics/supply-chain': 'topics/supply-chain/',
    '#/start': 'start/',
    '#/minimum-bar': 'secure-mcp-guide/minimum-bar/',
  };
  for (const [ref, address] of Object.entries(published)) assert.equal(hrefOf(ref), BASE + address, ref);
});

test('Addresses - no reference in the source falls back on another page', () => {
  const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(path.join(dir, f.name)) : /\.tsx?$/.test(f.name) ? [path.join(dir, f.name)] : []));
  let checked = 0;
  for (const file of files(path.join(rootDir, 'src'))) {
    const code = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    for (const [, ref] of code.matchAll(/["'(](#\/[A-Za-z0-9][^"'`)\s$\\]*)["')]/g)) {
      checked++;
      assert.ok(isKnown(ref), `${path.relative(rootDir, file)}: ${ref}`);
    }
  }
  assert.ok(checked > 200, `${checked} references`);
  for (const ref of [...TEST_DATA.map((t) => `#/detail/${t.id}`), ...TOPICS.flatMap((t) => t.threatIds.map((id) => `#/${id}`)), ...FRAMEWORKS.map((f) => f.href), ...GUIDES.map((g) => g.href), ...NAV_SECTIONS.flatMap((s) => s.pages.map((p) => p.href))]) assert.ok(isKnown(ref), ref);
  assert.equal(isKnown('#/LLM99'), false);
  assert.equal(isKnown('#/nonsense'), false);
});

test('Addresses - external links pass unchanged', () => {
  for (const url of ['https://owasp.org/x#/y', 'mailto:a@example.org']) assert.equal(hrefOf(url), url);
});

test('Addresses - slugs are lower case, plain and cut at a word', () => {
  assert.equal(slugify('Côte d’Azur & “RAG”: 100%'), 'cote-dazur-and-rag-100');
  assert.equal(slugify('one two three', 8), 'one-two');
  assert.equal(slugify('one two', 7), 'one-two');
});

test('Titles - name the page first, then the site', () => {
  const title = (ref, heading, chapter) => pageTitle(parseRef(ref), heading, chapter);
  assert.match(title('#/LLM01:2026', 'Prompt Injection'), /LLM01.*Prompt Injection|Prompt Injection.*LLM01/);
  assert.notEqual(title('#/data-security-best-practices/BP-6.1', 'What this chapter covers', '6. RAG & Memory'), title('#/data-security-best-practices/BP-7.1', 'What this chapter covers', '7. Vector Stores & Embeddings'));
  assert.notEqual(title('#/start/plan-agent-build', 'An agent that acts'), title('#/start/plan-agent-decide', 'An agent that acts'));
});
