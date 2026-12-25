import type { Place } from './routing';
import { NAV_SECTIONS, isActivePage } from './navigation';
import { SITE_NAME } from './site';

const HOME = `${SITE_NAME}: OWASP Top 10 for AI, MITRE ATLAS and security tests`;

/** Titles of the pages whose heading alone would say too little in a list of search results. */
const FIXED: Partial<Record<Place['view'], string>> = {
  topics: 'AI security risks by topic',
  frameworks: 'AI security frameworks: OWASP, Google SAIF and MITRE ATLAS',
  guides: 'AI security guides: agents, MCP, data and red teaming',
  start: 'Learn AI security from zero, in ten lessons',
  'threat-model': 'AI security risk map: Google SAIF and OWASP risks',
  'mitre-atlas': 'MITRE ATLAS tactics and techniques for AI systems',
  'audit-checklist': 'AI security audit checklist',
  tools: 'AI security tools: scanners, guardrails, red teaming',
  incidents: 'AI security incidents, CVEs and research',
};

const PLANS: Record<string, string> = { understand: 'understand the AI risks', build: 'build it or fix it safely', test: 'test its security', decide: 'approve it or set the rules' };

const about = ({ view, pillar, id }: Place, heading: string, chapter: string): string => {
  if (view === 'not-found') return heading;
  if (view === 'tests') return pillar === 'ALL' ? 'AI security tests: payloads, expected results and fixes' : `${heading}: AI security test cases`;
  if (!id || id === 'skills') return FIXED[view] ?? heading;
  switch (view) {
    case 'topics': return `${heading} in AI systems: risks and tests`;
    case 'owasp-saif-top10': return `${heading} (${id}): Google SAIF risk explained`;
    case 'owasp-top10': case 'owasp-ml-top10': case 'owasp-agent-top10': case 'owasp-mcp-top10': return `${id} ${heading}: attack example and fixes`;
    case 'mitre-atlas': return /^AML\.TA/i.test(id) ? `${heading} (${id})` : `${heading} (${id}), MITRE ATLAS`;
    case 'detail': return `${heading}: how to test for it (${id})`;
    case 'tools': return `${heading}: what it does and how to start`;
    case 'incidents': return heading;
    case 'start': return id.startsWith('plan-') ? `${heading}: how to ${PLANS[id.split('-')[2]] ?? PLANS.understand}` : `${heading.replace(/^\d+\. /, '')}: AI security basics`;
    // Its chapters repeat the same page titles, so the subject of the chapter goes with them
    case 'data-security-best-practices': return `${heading.replace(/^(Pattern \d+: |\d[\d.]* )/, '')}${/^\d\. /.test(chapter) ? `: ${chapter.slice(3)}` : ' | GenAI data security best practices'}`;
    default: {
      const guide = NAV_SECTIONS.flatMap((s) => s.pages).find((p) => isActivePage(p, view, pillar))?.label;
      return guide && !heading.includes(guide) ? `${heading} | ${guide}` : heading;
    }
  }
};

/** Title of the browser tab and of the search result, from the page, its main heading and its chapter. */
export const pageTitle = (place: Place, heading: string, chapter = ''): string => {
  if (place.view === 'dashboard') return HOME;
  const title = about(place, heading.replace(/\s+/g, ' ').trim(), chapter);
  return title.length + SITE_NAME.length + 3 <= 75 ? `${title} | ${SITE_NAME}` : title;
};
