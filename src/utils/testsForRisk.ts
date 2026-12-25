import { TEST_DATA } from '../data/data';
import { TestItem } from '../types';

export const shortId = (id: string) => id.split(':')[0];

const refsOf = (t: TestItem): string[] =>
  [t.owaspTop10Ref, t.owaspMlTop10Ref, t.owaspAgenticRef, t.owaspSaifRef, t.owaspMcpTop10Ref, t.owaspDsgaiRef]
    .filter((r): r is string => Boolean(r));

/** Exact code match, so MCP1 never matches MCP10. */
const mentions = (ref: string, id: string) => ref.split(/[^A-Za-z0-9-]+/).includes(shortId(id));

const RISK_ORDER: Record<TestItem['riskLevel'], number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

/** Tests that reference at least one of the risks, closest match first. */
export const testsForRisks = (ids: string[]): { test: TestItem; matched: string[] }[] =>
  TEST_DATA
    .map((test) => ({ test, matched: ids.filter((id) => refsOf(test).some((ref) => mentions(ref, id))) }))
    .filter((x) => x.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length || RISK_ORDER[a.test.riskLevel] - RISK_ORDER[b.test.riskLevel]);
