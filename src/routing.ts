/**
 * Addresses. Data and components name a page with a short reference such as `#/LLM01:2026` or
 * `#/secure-mcp-guide/minimum-bar`; this module turns it into the public address and back.
 * The references were the addresses of the site until December 2026, so old links use them too.
 */
import { ROUTE_TABLE } from './routes.generated';
import { BASE } from './site';
import { ActivePillarKey, AppView } from './navigation';
import { Pillar } from './types';

export interface Place {
  view: AppView;
  pillar: ActivePillarKey;
  /** The page inside the view; null is the view's own first page. */
  id: string | null;
}

export interface Address {
  /** Without the base and without slashes at the ends: `topics/supply-chain`. */
  path: string;
  /** Element to scroll to. */
  anchor: string | null;
}

/** First part of the public address of each view. */
export const VIEW_PATHS: Record<Exclude<AppView, 'detail' | 'not-found'>, string> = {
  dashboard: '',
  topics: 'topics',
  frameworks: 'frameworks',
  guides: 'guides',
  start: 'start',
  tests: 'tests',
  'threat-model': 'risk-map',
  'mitre-atlas': 'mitre-atlas',
  'owasp-top10': 'owasp-llm-top-10',
  'owasp-ml-top10': 'owasp-machine-learning-top-10',
  'owasp-agent-top10': 'owasp-agentic-top-10',
  'owasp-saif-top10': 'google-saif',
  'owasp-mcp-top10': 'owasp-mcp-top-10',
  'secure-mcp-guide': 'secure-mcp-guide',
  'genai-data-security': 'genai-data-security',
  'data-security-best-practices': 'data-security-best-practices',
  'red-teaming-manual': 'red-teaming-manual',
  'securing-agentic-apps': 'securing-agentic-apps',
  'audit-checklist': 'audit-checklist',
  tools: 'tools',
  incidents: 'incidents',
};
/** The second list of the agentic view. */
export const SKILLS_PATH = 'owasp-agentic-skills-top-10';

const PILLARS: Partial<Record<AppView, ActivePillarKey>> = {
  'mitre-atlas': 'MITREATLAS',
  'owasp-top10': 'TOP10',
  'owasp-ml-top10': 'MLTOP10',
  'owasp-agent-top10': 'AGENTTOP10',
  'owasp-saif-top10': 'SAIFTOP10',
  'owasp-mcp-top10': 'MCPTOP10',
  'secure-mcp-guide': 'SECUREMCPGUIDE',
  'genai-data-security': 'GENAIDATASECURITY',
  'data-security-best-practices': 'DATASECURITYPRACTICES',
  'red-teaming-manual': 'REDTEAMINGMANUAL',
  'securing-agentic-apps': 'SECUREAGENTICAPPS',
};
const TEST_PILLARS: Record<string, Pillar> = { app: Pillar.APP, model: Pillar.MODEL, infra: Pillar.INFRA, data: Pillar.DATA };

/** Views whose page ids are already readable, so the address uses them as they are. */
const PLAIN_IDS: ReadonlySet<AppView> = new Set<AppView>(['topics', 'start', 'tools', 'incidents']);

const at = (view: AppView, id: string | null = null): Place => ({ view, pillar: PILLARS[view] ?? 'ALL', id });

/** Codes that name a page without naming its view. The order matters: AML before ML. */
const BARE_IDS: readonly (readonly [RegExp, AppView])[] = [
  [/^(minimum-bar|server-architecture|client-transport-security|authorization-boundaries|tool-execution-safety|data-privacy-context-hygiene|audit-logging-monitoring|supply-chain-dependency-security|testing-verification|deployment-infrastructure-hardening|incident-response-preparedness)$/, 'secure-mcp-guide'],
  [/^(dsgai|ai-dspm|genai-data-security-context$|risk-navigator$|dspm-framework$)/i, 'genai-data-security'],
  [/^(rtm-|phase-|dom-)/i, 'red-teaming-manual'],
  [/^bp-\d/i, 'data-security-best-practices'],
  [/^saa-/i, 'securing-agentic-apps'],
  [/^aml/i, 'mitre-atlas'],
  [/^llm/i, 'owasp-top10'],
  [/^ml/i, 'owasp-ml-top10'],
  [/^as[it]/i, 'owasp-agent-top10'],
  [/^saif/i, 'owasp-saif-top10'],
  [/^mcp/i, 'owasp-mcp-top10'],
  [/^(aitg|agt)-/i, 'detail'],
];

/** Reads a reference (`#/…`). Anything unknown is the home page. */
export const parseRef = (ref: string): Place => {
  let clean = ref.replace(/^#?\/?/, '').trim();
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // malformed escape: read it as it is
  }
  clean = clean.split('?')[0].replace(/\/+$/, '');
  const [first, second = null] = clean.split('/');
  if (first === 'tests') return { view: 'tests', pillar: TEST_PILLARS[second?.toLowerCase() ?? ''] ?? 'ALL', id: null };
  if (first === 'detail') return second ? at('detail', second) : at('tests');
  if (first !== 'dashboard' && Object.hasOwn(VIEW_PATHS, first)) return at(first as AppView, second);
  const bare = BARE_IDS.find(([pattern]) => pattern.test(first));
  return bare ? at(bare[1], first) : at('dashboard');
};

/** LLM1, llm01 and LLM01:2025 are the same risk: published links keep working across editions. */
export const riskKey = (id: string): string =>
  id.trim().toUpperCase().split(':')[0]
    .replace(/^(LLM|ML|ASI|AST|DSGAI)-?0?(\d+)$/, '$1$2')
    .replace(/^MCP-?0?(\d+)$/, 'MCP$1')
    .replace(/^SAIF-?R?0?(\d)$/, 'SAIF-R0$1')
    .replace(/^SAIF-?R?(\d{2})$/, 'SAIF-R$1');

const keyOf = (view: AppView, id: string): string => {
  const wanted = view === 'mitre-atlas' ? id.trim().toUpperCase().replace(/^(?=TA?\d)/, 'AML.') : riskKey(id);
  return `${view} ${wanted.toLowerCase().replace(/ /g, '%20')}`;
};

const ADDRESSES = new Map<string, Address>();
const PLACES = new Map<string, Place>();
for (const [view, base, pages] of ROUTE_TABLE) {
  for (const line of pages.trim().split('\n')) {
    // slug=id other-id;section section old-section>section
    const [slug, ids] = line.trim().split('=');
    const [tops, sections = ''] = ids.split(';');
    const path = `${base}/${slug}`;
    const [id, ...others] = tops.split(' ');
    PLACES.set(path, at(view, id));
    for (const top of [id, ...others]) if (!ADDRESSES.has(keyOf(view, top))) ADDRESSES.set(keyOf(view, top), { path, anchor: null });
    for (const section of sections.split(' ').filter(Boolean)) {
      const [name, target = name] = section.split('>');
      if (!ADDRESSES.has(keyOf(view, name))) ADDRESSES.set(keyOf(view, name), { path, anchor: target });
    }
  }
}

const viewPath = (view: AppView): string => (view === 'detail' ? VIEW_PATHS.tests : view === 'not-found' ? '' : VIEW_PATHS[view]);

/** The public address of a reference. An id that does not exist leads to the list it should be in. */
export const addressOf = (ref: string): Address => {
  const { view, pillar, id } = parseRef(ref);
  if (view === 'tests') {
    const name = Object.keys(TEST_PILLARS).find((k) => TEST_PILLARS[k] === pillar);
    return { path: name ? `${VIEW_PATHS.tests}/${name}` : VIEW_PATHS.tests, anchor: null };
  }
  if (id === null) return { path: viewPath(view), anchor: null };
  if (view === 'owasp-agent-top10' && id.toLowerCase() === 'skills') return { path: SKILLS_PATH, anchor: null };
  const known = ADDRESSES.get(keyOf(view, id));
  if (known) return known;
  return { path: PLAIN_IDS.has(view) ? `${viewPath(view)}/${encodeURIComponent(id.toLowerCase())}` : viewPath(view), anchor: null };
};

/** Link target for a reference, from the root of the domain. External addresses pass unchanged. */
export const hrefOf = (ref: string): string => {
  if (!ref.startsWith('#/')) return ref;
  const { path, anchor } = addressOf(ref);
  return `${BASE}${path ? `${path}/` : ''}${anchor ? `#${anchor}` : ''}`;
};

/** What to show at a public address. */
export const placeAt = (pathname: string): Place => {
  if (!`${pathname}/`.startsWith(BASE)) return at('not-found');
  let path = pathname.slice(BASE.length).replace(/^\/+|(\/index\.html|index\.html|\/)+$/g, '').toLowerCase();
  try {
    path = decodeURIComponent(path);
  } catch {
    // malformed escape: read it as it is
  }
  if (path === '') return at('dashboard');
  if (path === SKILLS_PATH) return at('owasp-agent-top10', 'skills');
  const known = PLACES.get(path);
  if (known) return known;
  const [first, second, more] = path.split('/');
  const view = (Object.keys(VIEW_PATHS) as (keyof typeof VIEW_PATHS)[]).find((v) => VIEW_PATHS[v] === first);
  if (!view || more !== undefined) return at('not-found');
  if (!second) return at(view);
  if (view === 'tests' && Object.hasOwn(TEST_PILLARS, second)) return { view, pillar: TEST_PILLARS[second], id: null };
  return PLAIN_IDS.has(view) ? at(view, second) : at('not-found');
};

/** Lower-case words joined by hyphens, cut at a word. */
export const slugify = (text: string, max = 80): string => {
  const slug = text.normalize('NFKD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug.length <= max ? slug : slug.slice(0, max + 1).replace(/-[^-]*$/, '');
};

export const toolRef = (name: string): string => `#/tools/${slugify(name)}`;
export const incidentRef = (title: string): string => `#/incidents/${slugify(title)}`;
