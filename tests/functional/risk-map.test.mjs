/**
 * Functional tests — the SAIF risk map follows Google's published placement and stays complete.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { visibleText, squash } from '../helpers/guides.mjs';
import { linkTo } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import ThreatModelling, { SaifExplorer } from './components/ThreatModelling';
  import OwaspTop10View from './components/OwaspTop10View';
  export * from './data/data_saif_map';
  export { OWASP_SAIF_THREATS_DATA as saif } from './data/data_saif';
  const html = (type, props) => renderToStaticMarkup(React.createElement(type, props));
  export const view = (globalDomain) => html(ThreatModelling, { globalDomain });
  export const explorer = (props) => html(SaifExplorer, props);
  export const riskPage = (id) => html(OwaspTop10View, { data: OWASP, title: 'SAIF', description: '', indexHref: '#/x', sourceUrl: 'https://example.org/', initialExpandedId: id });
  import { OWASP_SAIF_THREATS_DATA as OWASP } from './data/data_saif';
`);

const has = (markup, value, where) => assert.ok(squash(visibleText(markup)).includes(squash(value)), `${where} is not shown: "${value.slice(0, 90)}"`);
const PARTS = Object.keys(m.SAIF_PARTS);
const STAGES = Object.keys(m.SAIF_STAGES);

test('SAIF map - all 15 risks are placed, with valid parts, controls and owners', () => {
  assert.deepEqual(Object.keys(m.SAIF_MAP), m.saif.map((e) => e.id));
  assert.deepEqual(m.SAIF_LAYERS.flatMap((l) => l.parts).sort(), [...PARTS].sort(), 'Every part sits in exactly one layer');
  for (const [id, p] of Object.entries(m.SAIF_MAP)) {
    for (const s of STAGES) {
      assert.ok(p.stages[s].parts.length > 0 && p.stages[s].why.length > 20, `${id} ${s}`);
      for (const part of p.stages[s].parts) assert.ok(PARTS.includes(part), `${id}: ${part}`);
    }
    assert.ok(p.controls.length > 0 && p.controls.every((c) => m.SAIF_CONTROLS[c]), id);
    assert.ok(p.owners.length > 0, id);
  }
});

test('SAIF map - owners and controls match what Google publishes', () => {
  const creators = ['R01', 'R02', 'R03', 'R04'];
  const consumers = ['R07', 'R08', 'R09', 'R14', 'R15'];
  for (const [id, p] of Object.entries(m.SAIF_MAP)) {
    const r = id.replace('SAIF-', '');
    const expected = creators.includes(r) ? ['Model creators'] : consumers.includes(r) ? ['Model consumers'] : ['Model creators', 'Model consumers'];
    assert.deepEqual(p.owners, expected, id);
  }
  const c = (r) => m.SAIF_MAP[`SAIF-${r}`].controls;
  assert.deepEqual(c('R10'), ['Input Validation and Sanitization', 'Adversarial Training and Testing', 'Output Validation and Sanitization']);
  assert.deepEqual(c('R04'), ['User Data Management']);
  assert.deepEqual(c('R07'), ['Application Access Management']);
  assert.deepEqual(m.SAIF_MAP['SAIF-R06'].stages.stops.parts, ['serving']);
  assert.deepEqual(m.SAIF_MAP['SAIF-R14'].stages.stops.parts, ['output']);
});

test('SAIF map - each risk shows its three moments, controls and source', () => {
  for (const [id, p] of Object.entries(m.SAIF_MAP)) {
    for (const markup of [m.explorer({ initialRisk: id }), m.riskPage(id)]) {
      for (const s of STAGES) {
        has(markup, p.stages[s].why, id);
        const marks = visibleText(markup).split(m.SAIF_STAGES[s].label).length - 1;
        assert.ok(marks >= p.stages[s].parts.length, `${id}: "${m.SAIF_STAGES[s].label}" must be written on each part, not only coloured`);
      }
      for (const c of p.controls) { has(markup, c, id); has(markup, m.SAIF_CONTROLS[c], id); }
      assert.ok(markup.includes(`href="${m.SAIF_MAP_URL}"`), id);
    }
    assert.ok(m.explorer({ initialRisk: id }).includes(linkTo(`#/${id}`)));
  }
});

test('SAIF map - each part lists the risks that touch it', () => {
  for (const part of PARTS) {
    const markup = m.explorer({ initialPart: part });
    has(markup, m.SAIF_PARTS[part].about, part);
    for (const e of m.saif) {
      if (STAGES.some((s) => m.SAIF_MAP[e.id].stages[s].parts.includes(part))) has(markup.split('aria-live="polite"')[1], e.title, part);
    }
  }
});

test('Risk map page - the SAIF map has no system filter, our own map does and says so', () => {
  has(m.view('ALL'), 'Google SAIF risk map', 'ALL');
  for (const d of ['ALL', 'LLM', 'ML', 'AGENT', 'MCP']) has(m.view(d), 'made by AI Security Nexus', d);
  assert.ok(!m.view('LLM').includes('Google SAIF risk map'));
});
