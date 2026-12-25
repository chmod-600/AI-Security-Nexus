import { TestItem } from '../types';
import { AuditRecord, AuditStatus } from './auditRecords';

type Records = Record<string, AuditRecord>;

const WEIGHT: Record<TestItem['riskLevel'], number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
export const bySeverity = (a: TestItem, b: TestItem): number => WEIGHT[b.riskLevel] - WEIGHT[a.riskLevel] || a.id.localeCompare(b.id);

export const auditStats = (tests: TestItem[], records: Records) => {
  const count: Record<AuditStatus, number> = { NOT_TESTED: 0, PASSED: 0, VULNERABLE: 0, MITIGATED: 0, NA: 0 };
  for (const t of tests) count[records[t.id]?.status ?? 'NOT_TESTED'] += 1;
  const total = tests.length;
  const tested = total - count.NOT_TESTED;
  return { total, tested, progressPercent: total > 0 ? Math.round((tested / total) * 100) : 0, count };
};

export const toJson = (tests: TestItem[], records: Records, now: Date): string => {
  const { count, ...rest } = auditStats(tests, records);
  return JSON.stringify({
    title: 'AI Security Nexus - Audit Assessment Report',
    generatedAt: now.toISOString(),
    metrics: {
      total: rest.total, passed: count.PASSED, vulnerable: count.VULNERABLE, mitigated: count.MITIGATED,
      na: count.NA, notTested: count.NOT_TESTED, tested: rest.tested, progressPercent: rest.progressPercent,
    },
    results: [...tests].sort(bySeverity).map((t) => ({
      id: t.id, title: t.title, pillar: t.pillar, riskLevel: t.riskLevel,
      status: records[t.id]?.status ?? 'NOT_TESTED',
      notes: records[t.id]?.notes ?? '',
      updatedAt: records[t.id]?.updatedAt || null,
      owaspTop10Ref: t.owaspTop10Ref ?? null,
      owaspMlTop10Ref: t.owaspMlTop10Ref ?? null,
      owaspAgenticRef: t.owaspAgenticRef ?? null,
      owaspSaifRef: t.owaspSaifRef ?? null,
      owaspMcpTop10Ref: t.owaspMcpTop10Ref ?? null,
    })),
  }, null, 2);
};

/** Notes become one table cell that no spreadsheet will run as a formula. */
export const safeCell = (notes: string): string =>
  notes.trimStart().replace(/^([=+\-@\t\r])/, "'$1").replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');

export const toMarkdown = (tests: TestItem[], records: Records, now: Date): string => {
  const { count, total, tested, progressPercent } = auditStats(tests, records);
  return [
    '# AI Security Assessment Report', '',
    `**Date**: ${now.toLocaleDateString()}  `,
    `**Overall Progress**: ${progressPercent}% (${tested}/${total} tests evaluated)  `,
    `**Findings Summary**: Passed: ${count.PASSED} | Vulnerable: ${count.VULNERABLE} | Mitigated: ${count.MITIGATED} | N/A: ${count.NA}`, '',
    '## Results, highest risk first', '',
    '| Test ID | Title | Area | Risk | Status | Notes |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    ...[...tests].sort(bySeverity).map((t) => `| ${t.id} | ${t.title} | ${t.pillar} | ${t.riskLevel} | **${records[t.id]?.status ?? 'NOT_TESTED'}** | ${safeCell(records[t.id]?.notes ?? '')} |`),
    '',
  ].join('\n');
};

export const download = (name: string, type: string, text: string): void => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
