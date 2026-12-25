/** Unit tests — every framework entry has an attack path that follows its own text. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';

const m = await loadSource(`
  export * from './data/data_attack_paths';
  export { OWASP_TOP_10_DATA } from './data/data_llm';
  export { OWASP_ML_TOP_10_DATA } from './data/data_ml';
  export { OWASP_AGENTIC_APPLICATIONS_DATA } from './data/data_agentic_applications';
  export { OWASP_AGENTIC_THREATS_DATA } from './data/data_agentic';
  export { OWASP_MCP_TOP_10_DATA } from './data/data_mcp';
  export { OWASP_SAIF_THREATS_DATA } from './data/data_saif';
  export { DATA_SECURITY_RISK_TEXTS } from './data/data_genai_data_security_text';
`);
const entries = [m.OWASP_TOP_10_DATA, m.OWASP_ML_TOP_10_DATA, m.OWASP_AGENTIC_APPLICATIONS_DATA, m.OWASP_AGENTIC_THREATS_DATA, m.OWASP_MCP_TOP_10_DATA, m.OWASP_SAIF_THREATS_DATA].flat();

const dataRisks = m.DATA_SECURITY_RISK_TEXTS;

test('Attack paths - one for each of the 65 Top 10 entries and 21 data risks, and no strays', () => {
  assert.equal(entries.length, 65);
  assert.equal(dataRisks.length, 21);
  assert.deepEqual(Object.keys(m.ATTACK_PATHS).sort(), [...entries, ...dataRisks].map((e) => e.id).sort());
});

test('Attack paths - each follows a scenario published in the entry', () => {
  for (const e of entries) {
    const titles = e.attackScenarios.map((s) => s.title);
    assert.ok(titles.includes(m.ATTACK_PATHS[e.id].scenario), `${e.id}: "${m.ATTACK_PATHS[e.id].scenario}" is not one of ${titles.join(', ')}`);
  }
  for (const r of dataRisks) {
    assert.equal(m.ATTACK_PATHS[r.id].scenario, 'Illustrative scenario');
    assert.ok(r.scenario.length > 0, r.id);
  }
});

test('Attack paths - four short steps on known places, with a control inside the path', () => {
  const mapped = m.MAP_ROWS.flatMap((r) => r.places);
  assert.deepEqual([...mapped].sort(), Object.keys(m.PLACES).sort());
  for (const [id, p] of Object.entries(m.ATTACK_PATHS)) {
    assert.equal(p.steps.length, 4, id);
    assert.ok(p.stopBefore > 0 && p.stopBefore < 4, id);
    assert.ok(p.stop.length > 30 && p.stop.length < 170, `${id} stop`);
    assert.ok(p.gist.length < 85, `${id} gist: ${p.gist.length}`);
    for (const s of p.steps) {
      assert.ok(m.PLACES[s.at], `${id}: ${s.at}`);
      assert.ok(s.text.length < 90, `${id}: "${s.text}"`);
    }
  }
});
