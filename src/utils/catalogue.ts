import { GlobalDomain, RealWorldIncident, SecurityTool, TestItem } from '../types';
import { TOOLS_BY_THREAT_ID } from '../data/tools_catalog';
import { getEnrichedTool } from '../data/tool_details_catalog';
import { INCIDENTS_BY_THREAT_ID } from '../data/incidents_catalog';
import { getEnrichedIncident } from '../data/incident_details_catalog';
import { toolRef } from '../routing';

export type CatalogueTool = SecurityTool & { mappedThreats: string[] };
export type CatalogueIncident = RealWorldIncident & { mappedThreats: string[] };

const PREFIXES: Record<Exclude<GlobalDomain, 'ALL'>, string[]> = { LLM: ['LLM'], ML: ['ML'], AGENT: ['ASI', 'AST'], MCP: ['MCP'] };

export const riskInDomain = (riskId: string, domain: GlobalDomain): boolean =>
  domain === 'ALL' || PREFIXES[domain].some((p) => riskId.startsWith(p));

export const testInDomain = (t: TestItem, domain: GlobalDomain): boolean => {
  switch (domain) {
    case 'LLM': return Boolean(t.owaspTop10Ref);
    case 'ML': return Boolean(t.owaspMlTop10Ref);
    case 'AGENT': return Boolean(t.owaspAgenticRef);
    case 'MCP': return Boolean(t.owaspMcpTop10Ref);
    default: return true;
  }
};

/** Merges the per-risk lists: one entry per item, with every risk it is listed under. */
const mergeByRisk = <In, Out extends { mappedThreats: string[] }>(
  lists: Record<string, In[]>, domain: GlobalDomain, keyOf: (item: In) => string, enrich: (item: In, riskId: string) => Out,
): Out[] => {
  const found = new Map<string, Out>();
  for (const [riskId, items] of Object.entries(lists)) {
    if (!riskInDomain(riskId, domain)) continue;
    for (const item of items) {
      const key = keyOf(item).toLowerCase().trim();
      const existing = found.get(key);
      if (!existing) found.set(key, { ...enrich(item, riskId), mappedThreats: [riskId] });
      else if (!existing.mappedThreats.includes(riskId)) existing.mappedThreats.push(riskId);
    }
  }
  return [...found.values()];
};

export const catalogueTools = (domain: GlobalDomain): CatalogueTool[] =>
  mergeByRisk(TOOLS_BY_THREAT_ID, domain, (t) => t.name, (t): CatalogueTool => ({ ...getEnrichedTool(t), mappedThreats: [] }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

let toolPages: ReadonlySet<string> | null = null;
/** Risks and tests also name single modules of a tool, which are not in the directory: those have no page. */
export const hasToolPage = (name: string): boolean =>
  (toolPages ??= new Set(catalogueTools('ALL').map((t) => toolRef(t.name)))).has(toolRef(name));

/** Newest first. */
export const catalogueIncidents = (domain: GlobalDomain): CatalogueIncident[] =>
  mergeByRisk(INCIDENTS_BY_THREAT_ID, domain, (i) => i.title, (i, id): CatalogueIncident => ({ ...getEnrichedIncident(i, id), mappedThreats: [] }))
    .sort((a, b) => (b.year ?? '').localeCompare(a.year ?? '') || a.title.localeCompare(b.title, 'en'));

export type Purpose = 'all' | 'Defensive' | 'Offensive';
export type Price = 'all' | 'free' | 'paid';
export type Hosting = 'all' | SecurityTool['type'];

export const PURPOSES: readonly (readonly [Purpose, string])[] = [['all', 'Attack and defence'], ['Defensive', 'Defence'], ['Offensive', 'Attack (testing)']];
export const PRICES: readonly (readonly [Price, string])[] = [['all', 'Any price'], ['free', 'Free or free tier'], ['paid', 'Paid']];
export const HOSTINGS: readonly (readonly [Hosting, string])[] = [['all', 'Any hosting'], ['Local', 'On your systems'], ['Third-party', 'Hosted service']];

/** A tool for both purposes matches either of them. */
export const matchesPurpose = (tool: SecurityTool, purpose: Purpose): boolean => {
  const own = tool.category ?? 'Defensive';
  return purpose === 'all' || own === purpose || own === 'Both';
};

export const matchesPrice = (tool: SecurityTool, price: Price): boolean => {
  const cost = tool.cost.toLowerCase();
  if (price === 'free') return cost.includes('free');
  if (price === 'paid') return !cost.startsWith('free') || /[/+$€~]|paid/.test(cost);
  return true;
};

const has = (query: string, parts: (string | string[] | undefined)[]) => {
  const clean = query.trim().toLowerCase();
  return !clean || parts.flat().join(' ').toLowerCase().includes(clean);
};

export const toolMatches = (t: CatalogueTool, query: string): boolean =>
  has(query, [t.name, t.description, t.authorOrMaintainer, t.license, t.type, t.cost, t.mappedThreats, t.ecosystem, t.typicalUseCase, t.keyFeatures]);

export const incidentMatches = (i: CatalogueIncident, query: string): boolean =>
  has(query, [i.title, i.url, i.year, i.mappedThreats, i.targetOrVictim, i.cveOrAdvisoryId, i.attackVector, i.impact, i.repercussions, i.remediation, i.lessonsLearned]);
