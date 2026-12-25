/**
 * Every page of the site, with its address and what search engines should know about it.
 * Used only when the site is built: it brings all the texts with it and must never reach the browser.
 */
import {
  OWASP_AGENTIC_APPLICATIONS_DATA, OWASP_AGENTIC_THREATS_DATA, OWASP_MCP_TOP_10_DATA, OWASP_ML_TOP_10_DATA,
  OWASP_SAIF_THREATS_DATA, OWASP_TOP_10_DATA, TEST_DATA,
} from '../data';
import { ATTACK_PATHS } from '../data/data_attack_paths';
import { MITRE_ATLAS_TACTICS, MITRE_ATLAS_TECHNIQUES } from '../data/data_mitre_atlas';
import { GOALS, START_SYSTEMS } from '../data/data_start';
import { START_CHOICES } from '../data/start_choices';
import { TOPICS } from '../data/data_topics';
import { FRAMEWORKS } from '../data/frameworks';
import { GUIDE as BEST_PRACTICES } from '../components/DataSecurityPracticesView';
import { GUIDE as DATA_SECURITY } from '../components/GenAiDataSecurityView';
import { GUIDE as RED_TEAMING } from '../components/RedTeamingManualView';
import { GUIDE as SECURE_MCP } from '../components/SecureMcpGuideView';
import { buildGuide } from '../components/SecuringAgenticAppsView';
import { GUIDE as START } from '../components/StartView';
import { GuideDoc, GuidePage, findTarget, pagesOf } from '../components/guide/model';
import { AppView } from '../navigation';
import { SKILLS_PATH, VIEW_PATHS, incidentRef, slugify, toolRef } from '../routing';
import { OwaspTop10Entry } from '../types';
import { catalogueIncidents, catalogueTools } from '../utils/catalogue';
import { shortId } from '../utils/testsForRisk';

export interface PageSource { name: string; url: string; publisher?: string; license?: string }

export interface PageInfo {
  /** Internal reference, `#/…`. */
  ref: string;
  kind: 'home' | 'list' | 'risk' | 'technique' | 'test' | 'guide' | 'lesson' | 'tool' | 'incident' | 'page';
  description: string;
  /** Pages above this one, from the section down. */
  trail: { name: string; ref: string }[];
  source?: PageSource;
  /** Other names people search for. */
  keywords?: string[];
}

/** A row of the table of addresses: ids that open the page at its top, and ids of points inside it. */
export interface RouteRow { view: AppView; base: string; slug: string; tops: string[]; inside: string[] }

const SAA = buildGuide(null, () => undefined);
export const GUIDE_DOCS: GuideDoc[] = [START, SAA, SECURE_MCP, DATA_SECURITY, BEST_PRACTICES, RED_TEAMING];

const LISTS: { view: AppView; base: string; ref: string; name: string; data: OwaspTop10Entry[]; intro: string; source: PageSource }[] = [
  {
    view: 'owasp-top10', base: VIEW_PATHS['owasp-top10'], ref: '#/owasp-top10', name: 'OWASP Top 10 for LLM Applications (2026)', data: OWASP_TOP_10_DATA,
    intro: 'The ten risks of the OWASP Top 10 for LLM Applications 2026, each with an attack drawn step by step, prevention, real incidents, tools and tests.',
    source: { name: 'OWASP Top 10 for LLM Applications 2026', url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/', publisher: 'OWASP' },
  },
  {
    view: 'owasp-agent-top10', base: VIEW_PATHS['owasp-agent-top10'], ref: '#/owasp-agent-top10', name: 'OWASP Top 10 for Agentic Applications (2026)', data: OWASP_AGENTIC_APPLICATIONS_DATA,
    intro: 'ASI01 to ASI10, the risks of AI agents that plan, use tools and work with other agents: attack examples, prevention, real incidents and tests.',
    source: { name: 'OWASP Top 10 for Agentic Applications 2026', url: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/', publisher: 'OWASP' },
  },
  {
    view: 'owasp-agent-top10', base: SKILLS_PATH, ref: '#/owasp-agent-top10/skills', name: 'OWASP Agentic Skills Top 10', data: OWASP_AGENTIC_THREATS_DATA,
    intro: 'AST01 to AST10, the risks of the installable skills and extensions that AI agents load: attack examples, prevention, tools and tests.',
    source: { name: 'OWASP Agentic Skills Top 10', url: 'https://owasp.org/www-project-agentic-skills-top-10/', publisher: 'OWASP' },
  },
  {
    view: 'owasp-mcp-top10', base: VIEW_PATHS['owasp-mcp-top10'], ref: '#/owasp-mcp-top10', name: 'OWASP Model Context Protocol (MCP) Top 10', data: OWASP_MCP_TOP_10_DATA,
    intro: 'The ten risks of Model Context Protocol servers and clients, from token exposure to tool poisoning: attack examples, prevention and tests.',
    source: { name: 'OWASP MCP Top 10', url: 'https://owasp.org/www-project-mcp-top-10/', publisher: 'OWASP' },
  },
  {
    view: 'owasp-ml-top10', base: VIEW_PATHS['owasp-ml-top10'], ref: '#/owasp-ml-top10', name: 'OWASP Machine Learning Security Top 10', data: OWASP_ML_TOP_10_DATA,
    intro: 'The ten risks of predictive models and of the pipelines that train them, from input manipulation to model poisoning: examples, prevention and tests.',
    source: { name: 'OWASP Machine Learning Security Top 10', url: 'https://owasp.org/www-project-machine-learning-security-top-10/', publisher: 'OWASP' },
  },
  {
    view: 'owasp-saif-top10', base: VIEW_PATHS['owasp-saif-top10'], ref: '#/owasp-saif-top10', name: 'Google Secure AI Framework (SAIF) risks', data: OWASP_SAIF_THREATS_DATA,
    intro: 'The fifteen risks of Google’s Secure AI Framework across the AI lifecycle, from training data to live use: examples, controls and who owns them.',
    source: { name: 'Secure AI Framework risks', url: 'https://saif.google/secure-ai-framework/risks', publisher: 'Google' },
  },
];

const FRAMEWORKS_HOME = { name: 'Frameworks', ref: '#/frameworks' };
const GUIDES_HOME = { name: 'Guides', ref: '#/guides' };
const TESTS_HOME = { name: 'Tests', ref: '#/tests' };

/** Plain sentence of at most 160 characters. A short text is completed with what the page offers. */
export const describe = (text: string, more = ''): string => {
  const plain = text
    .replace(/<[^>]+>/g, '').replace(/\[\[[^\]]*\]\]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`#]/g, '')
    .replace(/\s+/g, ' ').trim();
  const full = more && plain.length < 100 ? `${plain}${/[.!?]$/.test(plain) ? '' : '.'} ${more}` : plain;
  if (full.length <= 160) return full;
  const sentence = /^.{70,160}?[.!?](?=\s)/.exec(full.slice(0, 161));
  if (sentence) return sentence[0];
  return `${full.slice(0, 158).replace(/[\s,;:(]+\S*$/, '')}…`;
};

/** Codes of the documents mean nothing to a visitor, so the address uses the title of the page. */
const guideSlug = (page: GuidePage): string =>
  (/^(SAA|RTM|BP|DSGAI|ai-dspm)/i.test(page.id) ? slugify(page.title.replace(/^(Pattern \d+:|\d[\d.–-]*[.):]?)\s+/, ''), 70) : slugify(page.id));

const guideRows = (guide: GuideDoc): RouteRow[] => {
  const used = new Set<string>();
  const seen = new Set<string>();
  return pagesOf(guide).map((page) => {
    let slug = guideSlug(page);
    // The chapters of the best practices repeat the same page titles
    const chapter = /^BP-[4-9]\.(\d|map)/.test(page.id) && guide.chapters.find((c) => c.pages.includes(page));
    if (chapter) slug = `${slugify(chapter.title.slice(3))}-${slug}`;
    if (used.has(slug)) slug = `${slug}-${slugify(page.id)}`;
    used.add(slug);
    const tops: string[] = [page.id];
    const inside: string[] = [];
    const ids = [page.id, ...(page.aliases ?? []), ...page.sections.flatMap((s) => [s.id, ...(s.aliases ?? []), ...(s.anchors ?? [])])];
    for (const id of ids) {
      if (seen.has(id.toLowerCase())) continue;
      seen.add(id.toLowerCase());
      const target = findTarget(guide, id);
      if (!target || target.page !== page) throw new Error(`${guide.route}/${id} opens another page`);
      if (target.anchor === null) tops.push(id);
      else inside.push(target.anchor === id ? id : `${id}>${target.anchor}`);
    }
    return { view: guide.route as AppView, base: VIEW_PATHS[guide.route as keyof typeof VIEW_PATHS], slug, tops: [...new Set(tops)], inside };
  });
};

/** "LLM Prompt Injection: Direct": the name of a variant alone says little. */
const atlasName = (t: { name: string; parentTechniqueId?: string }): string => {
  const parent = MITRE_ATLAS_TECHNIQUES.find((x) => x.id === t.parentTechniqueId);
  return parent ? `${parent.name}: ${t.name}` : t.name;
};

export const routeRows = (): RouteRow[] => [
  ...LISTS.flatMap(({ view, base, data }) => data.map((e): RouteRow => ({ view, base, slug: slugify(`${e.id} ${e.title}`), tops: [e.id], inside: [] }))),
  ...[...MITRE_ATLAS_TACTICS, ...MITRE_ATLAS_TECHNIQUES].map((t): RouteRow => ({ view: 'mitre-atlas', base: VIEW_PATHS['mitre-atlas'], slug: slugify(`${t.id} ${atlasName(t)}`), tops: [t.id], inside: [] })),
  ...TEST_DATA.map((t): RouteRow => ({ view: 'detail', base: VIEW_PATHS.tests, slug: slugify(`${t.id} ${t.title}`), tops: [t.id], inside: [] })),
  ...GUIDE_DOCS.flatMap(guideRows),
];

const guidePages = (guide: GuideDoc): PageInfo[] => {
  const home = `#/${guide.route}`;
  const lessons = guide === START;
  const above = [guide === DATA_SECURITY ? FRAMEWORKS_HOME : GUIDES_HOME];
  const source: PageSource | undefined = guide.sourceUrl ? { name: guide.title, url: guide.sourceUrl, publisher: guide.publisher, license: guide.license?.url } : undefined;
  return [
    { ref: home, kind: 'list', description: describe(guide.intro, lessons ? 'Plain English, real cases, exercises, a glossary and a reading plan for your system.' : ''), trail: above, source },
    ...pagesOf(guide).map((page): PageInfo => {
      const chapter = guide.chapters.find((c) => c.pages.includes(page));
      const summary = page.summary || page.sections[0].summary || page.sections[0].text;
      // Short summaries, and those the chapters of the best practices repeat, need their subject
      const text = summary.length < 60 || summary.startsWith('The map of the chapter') ? `${page.title}${chapter ? `, ${chapter.title.replace(/^\d+\. /, '')}` : ''}: ${summary}` : summary;
      return {
        ref: `${home}/${page.id}`,
        kind: lessons ? 'lesson' : 'guide',
        description: describe(text, lessons ? 'A lesson in plain English, with real cases and exercises.' : `${chapter && chapter.title !== page.title ? `${chapter.title}. ` : ''}From ${guide.title}.`),
        trail: [...above, { name: guide.title, ref: home }],
        source,
      };
    }),
  ];
};

export const sitePages = (): PageInfo[] => {
  const tools = catalogueTools('ALL');
  const incidents = catalogueIncidents('ALL');
  const entries = FRAMEWORKS.reduce((n, f) => n + f.entries.length, 0);
  return [
    {
      ref: '#/dashboard', kind: 'home', trail: [],
      description: `Free reference for AI security: OWASP Top 10 for LLMs, agents, MCP and ML, Google SAIF and MITRE ATLAS, with ${TEST_DATA.length} tests, ${tools.length} tools and ${incidents.length} incidents.`,
    },
    { ref: '#/topics', kind: 'list', trail: [], description: `${entries} risks from OWASP and Google grouped into ${TOPICS.length} subjects, from prompt injection to supply chain, with the tests that check them.` },
    ...TOPICS.map((t): PageInfo => ({
      ref: `#/topics/${t.id}`, kind: 'list', trail: [{ name: 'Topics', ref: '#/topics' }],
      description: describe(t.summary, `What ${t.threatIds.slice(0, 3).map(shortId).join(', ')} and others say, with tests.`), keywords: t.threatIds,
    })),
    { ref: '#/frameworks', kind: 'list', trail: [], description: 'The published risk lists for AI side by side: OWASP Top 10 for LLMs, agents, skills, MCP and machine learning, GenAI data security, Google SAIF, MITRE ATLAS.' },
    ...LISTS.flatMap((list): PageInfo[] => [
      { ref: list.ref, kind: 'list', trail: [FRAMEWORKS_HOME], description: describe(list.intro), source: list.source },
      ...list.data.map((e): PageInfo => ({
        ref: `#/${e.id}`, kind: 'risk', trail: [FRAMEWORKS_HOME, { name: list.name, ref: list.ref }],
        description: describe(ATTACK_PATHS[e.id]?.gist ?? e.description, `${shortId(e.id)} explained: example attack, prevention, real incidents, tools and tests.`),
        source: list.source, keywords: [e.id, shortId(e.id), e.title],
      })),
    ]),
    { ref: '#/threat-model', kind: 'page', trail: [FRAMEWORKS_HOME], description: 'See where each AI risk enters a system, where it shows and who should fix it, on Google’s SAIF risk map and on a map of the OWASP Top 10 risks.' },
    { ref: '#/mitre-atlas', kind: 'list', trail: [FRAMEWORKS_HOME], description: `The ${MITRE_ATLAS_TACTICS.length} tactics and ${MITRE_ATLAS_TECHNIQUES.length} techniques of MITRE ATLAS, how attackers go after AI systems, with real cases, mitigations and related tests.`, source: ATLAS },
    ...MITRE_ATLAS_TACTICS.map((t): PageInfo => ({ ref: `#/${t.id}`, kind: 'list', trail: [FRAMEWORKS_HOME, ATLAS_HOME], description: describe(t.description, `The ${t.techniques.length} techniques of this MITRE ATLAS tactic.`), source: { ...ATLAS, url: `https://atlas.mitre.org/tactics/${t.id}` }, keywords: [t.id, t.name] })),
    ...MITRE_ATLAS_TECHNIQUES.map((t): PageInfo => ({
      ref: `#/${t.id}`, kind: 'technique', trail: [FRAMEWORKS_HOME, ATLAS_HOME],
      description: describe(t.description, `MITRE ATLAS technique ${t.id}: real cases and mitigations.`), source: { ...ATLAS, url: `https://atlas.mitre.org/techniques/${t.id}` }, keywords: [t.id, t.name],
    })),
    { ref: '#/guides', kind: 'list', trail: [], description: 'The long OWASP documents on AI security made easy to read: securing agents, MCP servers, data security, red teaming. Plus ten lessons for beginners.' },
    ...GUIDE_DOCS.flatMap(guidePages),
    ...START_SYSTEMS.flatMap((s) => GOALS.map((g): PageInfo => ({
      ref: `#/start/plan-${s.id}-${g.id}`, kind: 'lesson', trail: [GUIDES_HOME, { name: 'Start here', ref: '#/start' }],
      description: describe(`${START_CHOICES.find((c) => c.id === s.id)?.title}. ${g.title}: what can go wrong, what to read first, what to test and what to fix.`),
    }))),
    { ref: '#/tests', kind: 'list', trail: [], description: `${TEST_DATA.length} security tests for AI systems: goal, steps, payloads, how to read the result and how to fix it. Mapped to OWASP, Google SAIF and MITRE ATLAS.` },
    ...(['app', 'model', 'infra', 'data'] as const).map((p): PageInfo => ({ ref: `#/tests/${p}`, kind: 'list', trail: [TESTS_HOME], description: PILLAR_TEXT[p] })),
    ...TEST_DATA.map((t): PageInfo => ({
      ref: `#/detail/${t.id}`, kind: 'test', trail: [TESTS_HOME],
      description: describe(t.summary, 'Goal, steps, payloads, how to read the result and how to fix it.'), keywords: [t.id, t.title],
    })),
    { ref: '#/audit-checklist', kind: 'page', trail: [TESTS_HOME], description: 'Record the result of each AI security test, add notes and export a report in Markdown, JSON or PDF. Results stay in your browser.' },
    { ref: '#/tools', kind: 'list', trail: [], description: `${tools.length} tools for AI security, open source and commercial: scanners, guardrails, red teaming kits. What each does, how to install it, which risks it covers.` },
    ...tools.map((t): PageInfo => ({
      ref: toolRef(t.name), kind: 'tool', trail: [{ name: 'Tools', ref: '#/tools' }],
      description: describe(t.description, `Licence, cost, features, how to install ${t.name} and the AI risks it helps with.`), source: { name: t.name, url: t.url, publisher: t.authorOrMaintainer },
    })),
    { ref: '#/incidents', kind: 'list', trail: [], description: `${incidents.length} real attacks on AI systems, published vulnerabilities and studies: how each happened, what it caused, how to prevent it.` },
    ...incidents.map((i): PageInfo => ({
      ref: incidentRef(i.title), kind: 'incident', trail: [{ name: 'Incidents and research', ref: '#/incidents' }],
      description: describe(i.attackVector || i.impact || i.title, 'How it happened, what it caused and how to prevent it.'), source: { name: i.title, url: i.url },
    })),
  ];
};

const ATLAS: PageSource = { name: 'MITRE ATLAS', url: 'https://atlas.mitre.org/matrices/ATLAS', publisher: 'MITRE' };
const ATLAS_HOME = { name: 'MITRE ATLAS', ref: '#/mitre-atlas' };
const PILLAR_TEXT = {
  app: 'Security tests for AI applications: prompt injection, output handling, agents and their tools, with payloads, expected results and fixes.',
  model: 'Security tests for AI models: evasion, poisoning, extraction and robustness, with payloads, expected results and fixes.',
  infra: 'Security tests for AI infrastructure: supply chain, resources, plugins and serving, with payloads, expected results and fixes.',
  data: 'Security tests for AI data: training data, privacy, leakage and quality, with payloads, expected results and fixes.',
} as const;
