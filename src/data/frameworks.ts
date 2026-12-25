import { OwaspTop10Entry } from '../types';
import { OWASP_TOP_10_DATA } from './data_llm';
import { OWASP_ML_TOP_10_DATA } from './data_ml';
import { OWASP_AGENTIC_APPLICATIONS_DATA } from './data_agentic_applications';
import { OWASP_AGENTIC_THREATS_DATA } from './data_agentic';
import { OWASP_MCP_TOP_10_DATA } from './data_mcp';
import { OWASP_SAIF_THREATS_DATA } from './data_saif';
import { GENAI_DATA_SECURITY_META, GENAI_DATA_SECURITY_RISKS } from './data_genai_data_security';
import { MITRE_ATLAS_SUMMARY } from './data_mitre_atlas_index';

export interface CatalogueEntry {
  id: string;
  title: string;
  description: string;
}

export interface Framework {
  id: string;
  title: string;
  publisher: string;
  edition: string;
  covers: string;
  size: string;
  href: string;
  entries: CatalogueEntry[];
}

const pick = (data: OwaspTop10Entry[]): CatalogueEntry[] =>
  data.map(({ id, title, description }) => ({ id, title, description }));

export const FRAMEWORKS: Framework[] = [
  {
    id: 'llm', title: 'Top 10 for LLM Applications', publisher: 'OWASP', edition: '2026',
    covers: 'Applications built on large language models', size: `${OWASP_TOP_10_DATA.length} risks`,
    href: '#/owasp-top10', entries: pick(OWASP_TOP_10_DATA),
  },
  {
    id: 'asi', title: 'Top 10 for Agentic Applications', publisher: 'OWASP', edition: '2026',
    covers: 'Autonomous and multi-agent systems', size: `${OWASP_AGENTIC_APPLICATIONS_DATA.length} risks`,
    href: '#/owasp-agent-top10', entries: pick(OWASP_AGENTIC_APPLICATIONS_DATA),
  },
  {
    id: 'ast', title: 'Agentic Skills Top 10', publisher: 'OWASP', edition: '2026',
    covers: 'Installable skills and extensions for agents', size: `${OWASP_AGENTIC_THREATS_DATA.length} risks`,
    href: '#/owasp-agent-top10/skills', entries: pick(OWASP_AGENTIC_THREATS_DATA),
  },
  {
    id: 'mcp', title: 'MCP Top 10', publisher: 'OWASP', edition: 'v0.1, 2025',
    covers: 'Model Context Protocol servers and clients', size: `${OWASP_MCP_TOP_10_DATA.length} risks`,
    href: '#/owasp-mcp-top10', entries: pick(OWASP_MCP_TOP_10_DATA),
  },
  {
    id: 'ml', title: 'Machine Learning Security Top 10', publisher: 'OWASP', edition: '2023',
    covers: 'Predictive models and training pipelines', size: `${OWASP_ML_TOP_10_DATA.length} risks`,
    href: '#/owasp-ml-top10', entries: pick(OWASP_ML_TOP_10_DATA),
  },
  {
    id: 'dsgai', title: 'GenAI Data Security Risks and Mitigations', publisher: 'OWASP',
    edition: `v1.0, ${GENAI_DATA_SECURITY_META.publicationDate}`,
    covers: 'Data across the generative AI lifecycle', size: `${GENAI_DATA_SECURITY_RISKS.length} risks`,
    href: '#/genai-data-security',
    entries: GENAI_DATA_SECURITY_RISKS.map(({ id, title, summary }) => ({ id, title, description: summary })),
  },
  {
    id: 'saif', title: 'Secure AI Framework risks', publisher: 'Google', edition: 'SAIF',
    covers: 'The AI lifecycle from training data to live use', size: `${OWASP_SAIF_THREATS_DATA.length} risks`,
    href: '#/owasp-saif-top10', entries: pick(OWASP_SAIF_THREATS_DATA),
  },
  {
    id: 'atlas', title: 'ATLAS', publisher: 'MITRE', edition: MITRE_ATLAS_SUMMARY.version,
    covers: 'Adversary tactics and techniques against AI', size: `${MITRE_ATLAS_SUMMARY.totalTechniques} techniques`,
    href: '#/mitre-atlas', entries: [],
  },
];

const ENTRY_INDEX: ReadonlyMap<string, { entry: CatalogueEntry; framework: Framework }> = new Map(
  FRAMEWORKS.flatMap((framework) => framework.entries.map((entry) => [entry.id, { entry, framework }] as const)),
);

export const findCatalogueEntry = (id: string) => ENTRY_INDEX.get(id);
