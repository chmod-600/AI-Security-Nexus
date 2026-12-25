/**
 * Security tests — stored results and exported reports treat every value as untrusted.
 * The real functions run against hostile input.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';

const m = await loadSource(`
  export { STORAGE_KEY, STATUSES, sanitizeRecords } from './utils/auditRecords';
  export { auditStats, bySeverity, download, toJson, toMarkdown } from './utils/auditReport';
  export { sanitizeChecklist } from './components/SecureMcpGuideView';
  export { TEST_DATA } from './data';
`);
const NOW = new Date('2026-12-25T10:00:00Z');
const [first, second] = m.TEST_DATA;

test('Security - Prototype Pollution Resilience in Storage Deserialization (CWE-1321)', () => {
  const stored = JSON.parse(JSON.stringify({
    constructor: { prototype: { polluted: 1 }, status: 'PASSED' }, prototype: { status: 'PASSED' },
    'AITG-APP-01': { status: '<script>alert(1)</script>', notes: 'A real note', updatedAt: 42 },
    'AITG-APP-02': { status: 'PASSED', notes: 'A'.repeat(10000), updatedAt: '2026-08-23' },
    'AITG-APP-03': 'PASSED', ['x'.repeat(60)]: { status: 'PASSED' },
  }).replace('{', '{"__proto__":{"polluted":1,"status":"PASSED"},'));
  const out = m.sanitizeRecords(stored);
  assert.deepEqual(Object.keys(out), ['AITG-APP-01', 'AITG-APP-02']);
  assert.deepEqual(out['AITG-APP-01'], { status: 'NOT_TESTED', notes: 'A real note', updatedAt: '' });
  assert.equal(out['AITG-APP-02'].notes.length, 5000);
  assert.equal({}.polluted, undefined);
  for (const bad of [null, undefined, 'x', 7, [], ['a']]) assert.deepEqual(m.sanitizeRecords(bad), {});
  assert.deepEqual(Object.keys(m.sanitizeChecklist(stored) ?? {}).filter((k) => ['__proto__', 'constructor'].includes(k)), []);
});

test('Security - results saved before the redesign still load', () => {
  assert.equal(m.STORAGE_KEY, 'ai_security_nexus_audit_state_v1');
  assert.deepEqual(m.STATUSES.map(([s]) => s), ['NOT_TESTED', 'PASSED', 'VULNERABLE', 'MITIGATED', 'NA']);
});

test('Security - Report Export Markdown & CSV Table Injection Sanitization (CWE-1236)', () => {
  const columns = (line) => line.replace(/\\\|/g, '').split('|').length;
  const header = columns('| Test ID | Title | Area | Risk | Status | Notes |');
  for (const notes of ['=1+1', '+12345', '-cmd|/C calc', '@SUM(A1:A10)', '\t=HYPERLINK("http://evil.example")', '   =CMD()', '\r=1', 'a | b \n| new | row |', 'ends with \\', 'x \\| y']) {
    const lines = m.toMarkdown([first], { [first.id]: { status: 'VULNERABLE', notes, updatedAt: '' } }, NOW).trimEnd().split('\n');
    const row = lines[lines.length - 1];
    assert.ok(row.startsWith(`| ${first.id} |`), `A note must stay on its row: ${JSON.stringify(notes)}`);
    assert.equal(columns(row), header, `A note must stay in its cell: ${JSON.stringify(notes)}`);
    const cell = row.split('** | ')[1];
    assert.ok(!/^[=+\-@\t\r]/.test(cell), `No formula may start a cell: ${cell}`);
  }
});

test('Reports - numbers, order and content are right', () => {
  const records = { [first.id]: { status: 'PASSED', notes: 'ok', updatedAt: '' }, [second.id]: { status: 'NA', notes: '', updatedAt: '' } };
  assert.equal(m.auditStats([], {}).progressPercent, 0, 'No tests must not give NaN');
  assert.deepEqual([m.auditStats([first, second], records).tested, m.auditStats([first, second], records).progressPercent], [2, 100]);
  const json = JSON.parse(m.toJson(m.TEST_DATA, records, NOW));
  assert.equal(json.results.length, m.TEST_DATA.length);
  assert.equal(json.metrics.passed, 1);
  assert.equal(json.results.find((r) => r.id === first.id).notes, 'ok');
  const rank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  const order = json.results.map((r) => rank[r.riskLevel]);
  assert.deepEqual(order, [...order].sort());
});

test('Reports - the download address is released afterwards', () => {
  const log = [];
  const saved = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL, document: globalThis.document };
  URL.createObjectURL = () => 'blob:1';
  URL.revokeObjectURL = (u) => log.push(`revoke ${u}`);
  globalThis.document = { createElement: () => ({ click() { log.push(`click ${this.download}`); }, remove: () => log.push('remove') }), body: { appendChild: () => log.push('append') } };
  try {
    m.download('r.md', 'text/markdown', 'x');
    assert.deepEqual(log, ['append', 'click r.md', 'remove', 'revoke blob:1']);
  } finally {
    Object.assign(URL, { createObjectURL: saved.createObjectURL, revokeObjectURL: saved.revokeObjectURL });
    globalThis.document = saved.document;
  }
});
