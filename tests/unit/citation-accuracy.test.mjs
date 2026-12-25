import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const dataFiles = fs.readdirSync(path.join(root, 'src/data')).filter((f) => f.endsWith('.ts') && !f.startsWith('data_mitre_atlas'));

// These identifiers resolve (HTTP 200) but belong to unrelated papers or products.
const WRONG_ARXIV = ['2003.00834', '1801.08985', '1703.07661', '2311.09630', '2006.10842', '2003.04764', '1905.02299', '2006.06880',
  '1910.08880', '2309.05609', '2303.11156', '2311.12947', '2210.04092', '1610.08191', '2402.04253', '2402.05678', '2104.09540',
  '2307.03718', '2206.07703', '1904.03885', '1505.05778', '1510.06016', '2402.16438', '2403.13793', '2403.02345'];
const WRONG_CVE = ['CVE-2023-4366', 'CVE-2023-42465', 'CVE-2024-21503', 'CVE-2024-45338', 'CVE-2023-26136', 'CVE-2023-45145'];

test('Citations - known mismatched identifiers are not used', () => {
  for (const file of dataFiles) {
    const content = read(`src/data/${file}`);
    for (const id of WRONG_ARXIV) assert.ok(!content.includes(id), `${file}: arXiv ${id} is an unrelated paper`);
    for (const id of WRONG_CVE) assert.ok(!new RegExp(`${id}(?!\\d)`).test(content), `${file}: ${id} describes an unrelated product`);
  }
});

test('Incidents - no templated filler presented as documented facts', () => {
  const details = read('src/data/incident_details_catalog.ts');
  for (const filler of ['Mandatory security audit and vulnerability disclosure', 'AI Applications & Model Pipelines', 'system hardening & policy validation', '48–72 hours']) {
    assert.ok(!details.includes(filler), `Filler text found: ${filler}`);
  }
});

test('Incidents - identifiers in titles match the record URL', () => {
  const details = read('src/data/incident_details_catalog.ts');
  const records = [...details.matchAll(/"title": "([^"]+)",\n\s*"url": "([^"]+)"/g)];
  assert.ok(records.length >= 100);
  for (const [, title, url] of records) {
    const arxiv = title.match(/arXiv:(\d{4}\.\d{4,5})/)?.[1];
    if (arxiv) assert.ok(url.includes(arxiv), `${title} -> ${url}`);
    const cve = title.match(/^(CVE-\d{4}-\d+)/)?.[1];
    if (cve) assert.ok(url.includes(cve), `${title} -> ${url}`);
  }
});

test('MCP Top 10 - MCP06 uses the current official OWASP title', () => {
  assert.ok(read('src/data/data_mcp.ts').includes('title: "Intent Flow Subversion"'));
});

test('Tools - garak is listed as free', () => {
  const block = read('src/data/tool_details_catalog.ts').match(/"garak": \{[\s\S]*?\n  \}/)[0];
  assert.match(block, /cost: "Free"/);
});

test('ATLAS view - headline counts come from the dataset', () => {
  assert.doesNotMatch(read('src/components/MitreAtlasView.tsx'), /\b\d+ (Tactics|Techniques & Subs|Case Procedures|Mitigation)/);
});

test('ATLAS view - every tactic belongs to a lifecycle phase', () => {
  const ids = new Set([...read('src/data/data_mitre_atlas.ts').matchAll(/"id":\s*"(AML\.TA\d{4})"/g)].map((m) => m[1]));
  const phases = [...read('src/components/MitreAtlasView.tsx').matchAll(/tacticIds: \[([^\]]+)\]/g)].map((m) => m[1]).join(',');
  for (const id of ids) assert.ok(phases.includes(id), `${id} is missing from the lifecycle phases`);
});

test('Incidents - each source URL is listed under a single title', () => {
  const titles = new Map();
  for (const [, title, url] of read('src/data/incidents_catalog.ts').matchAll(/title:\s*"((?:[^"\\]|\\.)+)",\s*url:\s*"([^"]+)"/g)) {
    assert.equal(titles.get(url) ?? title, title, `${url} has two titles and would show as two cards`);
    titles.set(url, title);
  }
  assert.ok(titles.size >= 100);
});
