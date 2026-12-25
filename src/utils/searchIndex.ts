import { guideBlockText } from '../data/guide_blocks';
import {
  TEST_DATA, OWASP_TOP_10_DATA, OWASP_ML_TOP_10_DATA, OWASP_AGENTIC_APPLICATIONS_DATA, OWASP_AGENTIC_THREATS_DATA,
  OWASP_SAIF_THREATS_DATA, OWASP_MCP_TOP_10_DATA, GENAI_DATA_SECURITY_RISKS, DATA_SECURITY_RISK_TEXTS, DATA_SECURITY_SECTIONS,
  RED_TEAMING_CHAPTERS, SAA_ALL_SECTIONS, SAA_KEY_COMPONENTS, SAA_HOOKS, SAA_SECTION_SEARCH_TEXT,
} from '../data';
import { GUIDES } from '../data/guides';
import { SECURE_MCP_PAGE_EXTRAS } from '../data/data_secure_mcp_additions';
import { SECURE_MCP_GUIDE_SECTIONS } from '../data/data_secure_mcp_guide';
import { PATTERN_NOTES } from '../data/data_best_practices';
import { BEST_PRACTICES_SECTIONS_1 } from '../data/data_best_practices_part1';
import { BEST_PRACTICES_PATTERNS_2, BEST_PRACTICES_SECTIONS_2 } from '../data/data_best_practices_part2';
import { BEST_PRACTICES_PATTERNS_3, BEST_PRACTICES_SECTIONS_3 } from '../data/data_best_practices_part3';
import { BEST_PRACTICES_PATTERNS_4, BEST_PRACTICES_SECTIONS_4 } from '../data/data_best_practices_part4';
import { GLOSSARY, LESSON_GROUPS } from '../data/data_start';
import { TOPICS } from '../data/data_topics';
import { hrefForId } from '../navigation';
import { OwaspTop10Entry, RealWorldIncident, SecurityTool } from '../types';
import { catalogueIncidents, catalogueTools } from './catalogue';
import { tokenizeQuery, rankSearchResults } from './searchRanking';
import { shortId } from './testsForRisk';

export type SearchGroup = 'topics' | 'risks' | 'guides' | 'tests' | 'atlas' | 'tools' | 'incidents';

export interface SearchItem {
  id: string;
  /** "CODE: name", which is what the ranking reads. */
  title: string;
  code?: string;
  name: string;
  subtitle: string;
  group: SearchGroup;
  kind: string;
  /** Lower-cased once, when the index is built. */
  searchText: string;
  href?: string;
  tool?: SecurityTool;
  incident?: RealWorldIncident;
}

export const SEARCH_GROUPS: readonly (readonly [SearchGroup | 'all', string])[] = [
  ['all', 'Everything'], ['topics', 'Topics'], ['risks', 'Risks'], ['guides', 'Guides'], ['tests', 'Tests'],
  ['atlas', 'MITRE ATLAS'], ['tools', 'Tools'], ['incidents', 'Incidents'],
];

type Draft = Omit<SearchItem, 'title' | 'searchText'> & { more?: (string | undefined)[] };
const item = ({ more = [], ...x }: Draft): SearchItem => {
  const title = x.code ? `${x.code}: ${x.name}` : x.name;
  return { ...x, title, searchText: [title, x.subtitle, x.kind, ...more].filter(Boolean).join(' ').toLowerCase() };
};

const risks = (kind: string, entries: OwaspTop10Entry[]) => entries.map((e) => item({
  id: `risk-${e.id}`, code: shortId(e.id), name: e.title, subtitle: e.description, group: 'risks', kind, href: hrefForId(e.id),
  more: [e.id, ...e.commonRisks, ...e.preventionStrategies, ...e.attackScenarios.flatMap((s) => [s.title, s.description])],
}));

let cached: SearchItem[] | null = null;

/** Everything on the site except MITRE ATLAS, whose full text is loaded on demand. */
export const getSearchIndex = (): SearchItem[] => cached ??= [
  ...TOPICS.map((t) => item({ id: `topic-${t.id}`, name: t.title, subtitle: t.summary, group: 'topics', kind: 'Topic', href: `#/topics/${t.id}` })),
  ...risks('LLM Top 10', OWASP_TOP_10_DATA),
  ...risks('ML Top 10', OWASP_ML_TOP_10_DATA),
  ...risks('Agentic applications', OWASP_AGENTIC_APPLICATIONS_DATA),
  ...risks('Agentic skills', OWASP_AGENTIC_THREATS_DATA),
  ...risks('MCP Top 10', OWASP_MCP_TOP_10_DATA),
  ...risks('Google SAIF', OWASP_SAIF_THREATS_DATA),
  ...GENAI_DATA_SECURITY_RISKS.map((e) => item({
    id: `risk-${e.id}`, code: e.id, name: e.title, subtitle: e.summary, group: 'risks', kind: 'GenAI data security', href: hrefForId(e.id),
    more: [e.theme, ...e.keywords, ...(DATA_SECURITY_RISK_TEXTS.find((t) => t.id === e.id)?.tiers ?? []).flatMap((t) => t.items.flatMap((i) => [i.label, i.text]))],
  })),
  ...LESSON_GROUPS.flatMap((g) => g.lessons).map((l) => item({
    id: `start-${l.id}`, name: l.title, subtitle: l.summary, group: 'guides', kind: 'Start here', href: `#/start/${l.id}`,
    more: [...l.sections.flatMap((s) => [s.title, ...(s.blocks ?? []).map(guideBlockText)]), ...(l.id === 'words' ? GLOSSARY.map((w) => w.term) : [])],
  })),
  ...GUIDES.map((g) => item({ id: `guide-${g.href}`, name: g.title, subtitle: g.useWhen, group: 'guides', kind: 'Guide', href: g.href })),
  ...SECURE_MCP_GUIDE_SECTIONS.map((s) => item({
    id: `mcp-guide-${s.id}`, name: s.title, subtitle: SECURE_MCP_PAGE_EXTRAS[s.id]?.gist ?? s.lead, group: 'guides',
    kind: 'Secure MCP guide', href: `#/secure-mcp-guide/${s.id}`,
    more: s.controls.flatMap((c) => [c.title, ...c.blocks.map(guideBlockText)]),
  })),
  ...DATA_SECURITY_SECTIONS.filter((s) => /^ai-dspm-\d/.test(s.id)).map((s) => item({
    id: `dspm-${s.id}`, code: s.id, name: s.title.replace(/^\d+\) /, ''), subtitle: s.blocks.map(guideBlockText).join(' '), group: 'guides', kind: 'AI-DSPM capability', href: hrefForId(s.id),
  })),
  ...[...BEST_PRACTICES_PATTERNS_2, ...BEST_PRACTICES_PATTERNS_3, ...BEST_PRACTICES_PATTERNS_4].map((p) => item({
    id: `practice-${p.id}`, name: p.title, subtitle: PATTERN_NOTES[p.id].gist, group: 'guides', kind: 'Data security pattern',
    href: `#/data-security-best-practices/${p.id}`, more: p.parts.flatMap((x) => x.blocks.map(guideBlockText)),
  })),
  ...[...BEST_PRACTICES_SECTIONS_1, ...BEST_PRACTICES_SECTIONS_2, ...BEST_PRACTICES_SECTIONS_3, ...BEST_PRACTICES_SECTIONS_4].filter((s) => s.blocks.length > 0 && /^BP-\d/.test(s.id)).map((s) => item({
    id: `practice-${s.id}`, name: s.title, subtitle: `Chapter ${s.id[3]}`, group: 'guides', kind: 'Data security best practices',
    href: `#/data-security-best-practices/${s.id}`, more: s.blocks.map(guideBlockText),
  })),
  ...RED_TEAMING_CHAPTERS.flatMap((c) => c.pages.map((p) => item({
    id: `rtm-${p.sections[0]}`, name: p.title, subtitle: p.summary, group: 'guides', kind: 'Red teaming manual',
    href: `#/red-teaming-manual/${p.sections[0]}`, more: [c.title],
  }))),
  ...SAA_ALL_SECTIONS.map((s) => ({
    ...item({
      id: `saa-${s.id}`, code: `§${s.number}`, name: s.title, subtitle: s.summary, group: 'guides', kind: 'Securing agentic applications',
      href: `#/securing-agentic-apps/${s.id}`, more: [s.chapterTitle, SAA_SECTION_SEARCH_TEXT[s.id]],
    }),
    title: `§${s.number} ${s.title}`,
  })),
  ...SAA_KEY_COMPONENTS.map((k) => item({
    id: `saa-${k.id}`, code: k.id, name: k.name, subtitle: k.riskSummary, group: 'guides', kind: 'Agent component', href: '#/securing-agentic-apps/SAA-2.1',
    more: [k.definition, 'key component', ...k.subcomponents.map((s) => `${s.id} ${s.name}`)],
  })),
  ...SAA_HOOKS.map((h) => item({
    id: `saa-hook-${h.id}`, code: h.id, name: 'security hook', subtitle: h.controls, group: 'guides', kind: 'Agent hook',
    href: '#/securing-agentic-apps/SAA-3.3.7', more: [h.scope, ...h.dispositions, 'enforcement point'],
  })),
  ...TEST_DATA.map((t) => item({
    id: `test-${t.id}`, code: t.id, name: t.title, subtitle: t.summary, group: 'tests', kind: 'Test', href: `#/detail/${t.id}`,
    more: [t.pillar, t.riskLevel, t.owaspTop10Ref, t.owaspMlTop10Ref, t.owaspAgenticRef, t.owaspSaifRef, t.owaspMcpTop10Ref, t.owaspDsgaiRef, t.mitreAtlasRef, ...t.objectives],
  })),
  ...catalogueTools('ALL').map((t) => item({
    id: `tool-${t.name}`, name: t.name, subtitle: t.description, group: 'tools', kind: 'Tool', tool: t,
    more: [t.authorOrMaintainer, t.license, t.type, t.cost, ...t.mappedThreats],
  })),
  ...catalogueIncidents('ALL').map((i) => item({
    id: `incident-${i.title}`, name: i.title, subtitle: i.targetOrVictim ?? '', group: 'incidents', kind: 'Incident', incident: i,
    more: [i.cveOrAdvisoryId, i.year, i.severity, ...i.mappedThreats],
  })),
];

interface AtlasSource { id: string; name: string; tacticName: string; description?: string; platforms?: readonly string[] }

export const atlasItems = (entries: readonly AtlasSource[]): SearchItem[] => entries.map((e) => item({
  id: `atlas-${e.id}`, code: e.id, name: e.name, subtitle: e.tacticName, group: 'atlas', kind: 'MITRE ATLAS', href: hrefForId(e.id),
  more: [e.description, ...(e.platforms ?? [])],
}));

/** No words yet: offer the topics. Otherwise every word must appear, best titles first. */
export const search = (items: SearchItem[], query: string, group: SearchGroup | 'all', limit = 40): { shown: SearchItem[]; total: number } => {
  const inGroup = group === 'all' ? items : items.filter((i) => i.group === group);
  const clean = query.trim().toLowerCase();
  if (!clean) {
    const start = group === 'all' ? items.filter((i) => i.group === 'topics') : inGroup;
    return { shown: start.slice(0, limit), total: start.length };
  }
  const tokens = tokenizeQuery(clean);
  const matched = inGroup.filter((i) => tokens.every((variants) => variants.some((v) => i.searchText.includes(v))));
  return { shown: rankSearchResults(matched, clean).slice(0, limit), total: matched.length };
};
