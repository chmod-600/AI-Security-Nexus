import { Pillar } from './types';

export type AppView =
  | 'dashboard'
  | 'topics'
  | 'frameworks'
  | 'guides'
  | 'start'
  | 'tests'
  | 'detail'
  | 'threat-model'
  | 'mitre-atlas'
  | 'owasp-top10'
  | 'owasp-ml-top10'
  | 'owasp-agent-top10'
  | 'owasp-saif-top10'
  | 'owasp-mcp-top10'
  | 'secure-mcp-guide'
  | 'genai-data-security'
  | 'data-security-best-practices'
  | 'red-teaming-manual'
  | 'securing-agentic-apps'
  | 'audit-checklist'
  | 'tools'
  | 'incidents'
  | 'not-found';

export type ActivePillarKey =
  | Pillar
  | 'ALL'
  | 'MITREATLAS'
  | 'TOP10'
  | 'MLTOP10'
  | 'AGENTTOP10'
  | 'SAIFTOP10'
  | 'MCPTOP10'
  | 'SECUREMCPGUIDE'
  | 'GENAIDATASECURITY'
  | 'DATASECURITYPRACTICES'
  | 'REDTEAMINGMANUAL'
  | 'SECUREAGENTICAPPS';

export type SectionId = 'topics' | 'frameworks' | 'guides' | 'tests' | 'resources';

export interface NavPage {
  label: string;
  href: string;
  view: AppView;
  /** Only set where several pages share one view (the test pillars). */
  pillar?: ActivePillarKey;
}

export interface NavSection {
  id: SectionId;
  label: string;
  href: string;
  /** Views that belong to this section without having their own entry in `pages`. */
  views: AppView[];
  pages: NavPage[];
}

export const NAV_SECTIONS: NavSection[] = [
  { id: 'topics', label: 'Topics', href: '#/topics', views: ['topics'], pages: [] },
  {
    id: 'frameworks',
    label: 'Frameworks',
    href: '#/frameworks',
    views: ['frameworks'],
    pages: [
      { label: 'LLM Top 10', href: '#/owasp-top10', view: 'owasp-top10' },
      { label: 'Agentic Top 10', href: '#/owasp-agent-top10', view: 'owasp-agent-top10' },
      { label: 'MCP Top 10', href: '#/owasp-mcp-top10', view: 'owasp-mcp-top10' },
      { label: 'ML Top 10', href: '#/owasp-ml-top10', view: 'owasp-ml-top10' },
      { label: 'Data Security', href: '#/genai-data-security', view: 'genai-data-security' },
      { label: 'Google SAIF', href: '#/owasp-saif-top10', view: 'owasp-saif-top10' },
      { label: 'Risk map', href: '#/threat-model', view: 'threat-model' },
      { label: 'MITRE ATLAS', href: '#/mitre-atlas', view: 'mitre-atlas' },
    ],
  },
  {
    id: 'guides',
    label: 'Guides',
    href: '#/guides',
    views: ['guides'],
    pages: [
      { label: 'Start here', href: '#/start', view: 'start' },
      { label: 'Securing agentic applications', href: '#/securing-agentic-apps', view: 'securing-agentic-apps' },
      { label: 'Secure MCP servers', href: '#/secure-mcp-guide', view: 'secure-mcp-guide' },
      { label: 'Data security best practices', href: '#/data-security-best-practices', view: 'data-security-best-practices' },
      { label: 'Red teaming manual', href: '#/red-teaming-manual', view: 'red-teaming-manual' },
    ],
  },
  {
    id: 'tests',
    label: 'Tests',
    href: '#/tests',
    views: ['detail'],
    pages: [
      { label: 'All tests', href: '#/tests', view: 'tests', pillar: 'ALL' },
      { label: 'Application', href: '#/tests/app', view: 'tests', pillar: Pillar.APP },
      { label: 'Model', href: '#/tests/model', view: 'tests', pillar: Pillar.MODEL },
      { label: 'Infrastructure', href: '#/tests/infra', view: 'tests', pillar: Pillar.INFRA },
      { label: 'Data', href: '#/tests/data', view: 'tests', pillar: Pillar.DATA },
      { label: 'Audit checklist', href: '#/audit-checklist', view: 'audit-checklist' },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    href: '#/tools',
    views: [],
    pages: [
      { label: 'Tools', href: '#/tools', view: 'tools' },
      { label: 'Incidents and research', href: '#/incidents', view: 'incidents' },
    ],
  },
];

/** Views whose content reacts to the global domain filter. */
export const DOMAIN_FILTERED_VIEWS: ReadonlySet<AppView> = new Set<AppView>([
  'tests', 'audit-checklist', 'tools', 'incidents', 'threat-model',
]);

export const sectionForView = (view: AppView): NavSection | undefined =>
  NAV_SECTIONS.find((s) => s.views.includes(view) || s.pages.some((p) => p.view === view));

export const isActivePage = (page: NavPage, view: AppView, pillar: ActivePillarKey): boolean =>
  page.view === view && (page.pillar === undefined || page.pillar === pillar);

/** Reference to any catalogue entry (LLM01:2026, ASI03, AITG-APP-01, ...); `routing.ts` turns it into the address. */
export const hrefForId = (id: string): string => `#/${id}`;
