/** Functional tests — pictures on the risk pages, ATLAS techniques, tool records and incident records. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { squash, visibleText } from '../helpers/guides.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import AtlasTechniquePage from './components/AtlasTechniquePage';
  import { PreventionMap } from './components/figures/PreventionMap';
  import { ToolStageStrip } from './components/figures/ToolStageStrip';
  import { MITRE_ATLAS_TACTICS } from './data/data_mitre_atlas';
  export { MITRE_ATLAS_TACTICS, MITRE_ATLAS_TECHNIQUES } from './data/data_mitre_atlas';
  export * from './utils/atlasCases';
  export * from './data/data_prevention_maps';
  export * from './data/tool_stages';
  export { TOOL_DATABASE } from './data/tool_details_catalog';
  export { TOOLS_BY_THREAT_ID } from './data/tools_catalog';
  export * as lists from './data';
  export const techniquePage = (t) => renderToStaticMarkup(React.createElement(AtlasTechniquePage, { technique: t, tactic: MITRE_ATLAS_TACTICS.find((x) => x.id === t.tacticId) }));
  export const prevention = (steps) => renderToStaticMarkup(React.createElement(PreventionMap, { steps }));
  export const strip = (stages) => renderToStaticMarkup(React.createElement(ToolStageStrip, { stages }));
`);
const { lists } = m;
const entries = [lists.OWASP_TOP_10_DATA, lists.OWASP_AGENTIC_APPLICATIONS_DATA, lists.OWASP_AGENTIC_THREATS_DATA, lists.OWASP_MCP_TOP_10_DATA, lists.OWASP_ML_TOP_10_DATA, lists.OWASP_SAIF_THREATS_DATA].flat();

test('Prevention maps - every Top 10 entry has one, with a short name for each of its controls', () => {
  assert.equal(entries.length, 65);
  assert.deepEqual(Object.keys(m.PREVENTION_MAPS).sort(), entries.map((e) => e.id).sort());
  for (const e of entries) {
    const steps = m.PREVENTION_MAPS[e.id];
    assert.equal(steps.length, e.preventionStrategies.length, `${e.id}: one name per control`);
    assert.equal(new Set(steps.map((s) => s.name)).size, steps.length, `${e.id}: repeated name`);
    const markup = m.prevention(steps);
    for (const s of steps) {
      assert.ok(s.name.length >= 5 && s.name.length <= 50, `${e.id}: ${s.name}`);
      assert.ok(squash(visibleText(markup)).includes(squash(s.name)), s.name);
    }
  }
});

test('ATLAS techniques - every page shows the goals it serves, and cases show the neighbouring steps', () => {
  const steps = m.indexCases(m.MITRE_ATLAS_TECHNIQUES);
  for (const t of m.MITRE_ATLAS_TECHNIQUES) {
    const markup = m.techniquePage(t);
    const served = (t.tactics ?? [{ id: t.tacticId }]).length;
    assert.equal(markup.split('(this technique)').length - 1, served, t.id);
    for (const p of (t.procedureExamples ?? []).slice(0, 4)) {
      const { before, after } = m.caseNeighbours(steps, p.caseStudyId, p.stepId);
      const shown = squash(visibleText(markup));
      if (before) assert.ok(shown.includes(squash(`Just before ${before.name}`)), `${t.id} ${p.caseStudyId}`);
      if (after) assert.ok(shown.includes(squash(`Right after ${after.name}`)), `${t.id} ${p.caseStudyId}`);
    }
  }
});

test('ATLAS cases - a step missing from the data is left out, not guessed', () => {
  const make = (id, stepId) => ({ id, name: id, procedureExamples: [{ caseStudyId: 'C', stepId }] });
  const steps = m.indexCases([make('A', 'S00'), make('B', 'S01'), make('D', 'S05')]);
  assert.deepEqual(m.caseNeighbours(steps, 'C', 'S01'), { before: { id: 'A', name: 'A' }, after: undefined });
  assert.deepEqual(m.caseNeighbours(steps, 'C', 'S05'), { before: undefined, after: undefined });
  assert.deepEqual(m.caseNeighbours(steps, 'C', undefined), {});
});

test('Tools - each tool of the catalogue is placed in at least one moment of the life of a system', () => {
  const names = new Set(Object.values(m.TOOLS_BY_THREAT_ID).flat().map((t) => t.name));
  for (const name of names) assert.match(m.toolStages(name) ?? '', /^D?B?T?R?$/, name);
  for (const name of names) assert.ok(m.toolStages(name), `${name} has no moment: add it to tool_stages.ts`);
  assert.equal(m.strip('TR').split('(used here)').length - 1, 2);
});
