import { SECURE_MCP_GUIDE_META } from './data_secure_mcp_guide';
import { RED_TEAMING_MANUAL_META } from './data_red_teaming_manual';
import { SECURING_AGENTIC_APPS_META } from './data_securing_agentic_apps';

export interface Guide {
  title: string;
  edition: string;
  useWhen: string;
  href: string;
}

const plain = (s: string) => s.replace(',', '');

export const GUIDES: Guide[] = [
  {
    title: SECURING_AGENTIC_APPS_META.title,
    edition: `v${SECURING_AGENTIC_APPS_META.version}, ${SECURING_AGENTIC_APPS_META.publicationDate}`,
    useWhen: 'You are designing or hardening an agent: architecture, enforcement hooks, delegation and runtime controls.',
    href: '#/securing-agentic-apps',
  },
  {
    title: SECURE_MCP_GUIDE_META.title,
    edition: `v1.0, ${plain(SECURE_MCP_GUIDE_META.publicationDate)}`,
    useWhen: 'You are building or reviewing an MCP server and need the controls and a readiness checklist.',
    href: '#/secure-mcp-guide',
  },
  {
    title: 'GenAI Data Security Best Practices v2',
    edition: 'Parts 1 to 4, October to November 2026',
    useWhen: 'You are protecting the data behind an AI system: training sets, documents for RAG, vector stores, agents and their tools.',
    href: '#/data-security-best-practices',
  },
  {
    title: RED_TEAMING_MANUAL_META.title.replace('OWASP ', ''),
    edition: `v${RED_TEAMING_MANUAL_META.version}, ${RED_TEAMING_MANUAL_META.publicationDate}`,
    useWhen: 'You are planning or running an adversarial test of a generative AI system, from scoping to report.',
    href: '#/red-teaming-manual',
  },
];
