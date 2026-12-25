/**
 * OWASP GenAI Data Security Risks and Mitigations 2026: what the lists, the search and the guide's structure need.
 * The full text is in data_genai_data_security_text.ts. Summaries, ATLAS links, notes and keywords here are ours;
 * the groups follow the introduction of the source.
 */
export type GenAiDataSecurityGroup =
  | 'Direct exposure' | 'Pipeline integrity' | 'Governance' | 'Surfaces unique to GenAI'
  | 'Operational infrastructure' | 'The model as a data artifact';

export interface GenAiDataSecurityMeta {
  title: string;
  shortTitle: string;
  version: string;
  publicationDate: string;
  site: string;
  resourceUrl: string;
  disclaimer: string;
  license: {
    name: string;
    url: string;
    permissions: string[];
    terms: { title: string; description: string }[];
    attributionGuidelines: string[];
    referencedAsset: string;
  };
}

export interface GenAiDspmCapability { id: string; title: string; category: 'Extend DSPM' | 'GenAI Specific DSPM' }

export interface GenAiDataSecurityRisk {
  id: string;
  title: string;
  theme: GenAiDataSecurityGroup;
  summary: string;
  mitreAtlasRef?: string;
  mitreAtlasRefs?: string[];
  /** Entries of other lists about the same problem. */
  related?: string[];
  keywords: string[];
}

export interface GenAiDataSecurityAcknowledgements {
  authors: string[];
  contributors: string[];
  reviewers: string[];
  sponsorsNote: string[];
  supporters: string[];
}

export const GENAI_DATA_SECURITY_META: GenAiDataSecurityMeta = {
  title: 'OWASP GenAI Data Security Risks and Mitigations 2026',
  shortTitle: 'OWASP GenAI Data Security',
  version: 'Version 1.0',
  publicationDate: 'March 2026',
  site: 'genai.owasp.org',
  resourceUrl: 'https://genai.owasp.org/resource/owasp-genai-data-security-risks-mitigations-2026/',
  disclaimer:
    'The information provided in this document does not, and is not intended to, constitute legal advice. All information is for general informational purposes only. This document contains links to other third-party websites. Such links are only for convenience and OWASP does not recommend or endorse the contents of the third-party sites.',
  license: {
    name: 'Source license',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/legalcode',
    permissions: [
      'Share - copy and redistribute the material in any medium or format.',
      'Adapt - remix, transform, and build upon the material for any purpose, even commercially.'
    ],
    terms: [
      {
        title: 'Attribution',
        description:
          'Give appropriate credit, provide a link to the license, and indicate if changes were made. Attribution must not suggest OWASP endorses this application or its use.'
      },
      {
        title: 'ShareAlike',
        description:
          'If you remix, transform, or build upon the material, distribute your contributions under the same license as the original.'
      }
    ],
    attributionGuidelines: [
      'Attribution must include the project name.',
      'Attribution must include the name of the asset referenced.'
    ],
    referencedAsset: 'OWASP Top 10 for LLMs - GenAI Red Teaming Guide'
  }
};

/** The six groups in which the introduction of the source presents its entries. */
export const GENAI_DATA_SECURITY_GROUPS: { title: GenAiDataSecurityGroup; id: string; text: string }[] = [
  { id: 'group-exposure', title: 'Direct exposure', text: 'Data leaks from models and retrieval, through credentials, or through AI nobody approved.' },
  { id: 'group-pipeline', title: 'Pipeline integrity', text: 'What enters the pipeline is poisoned, badly checked, or shared with tools and agents.' },
  { id: 'group-governance', title: 'Governance', text: 'Lifecycle, classification, traceability and compliance: the base for every other control.' },
  { id: 'group-genai', title: 'Surfaces unique to GenAI', text: 'Images and voice, synthetic data, shared sessions, questions turned into queries, vector stores.' },
  { id: 'group-operations', title: 'Operational infrastructure', text: 'Logs, oversized prompts, assistants on the user’s device, and retrieval that goes stale.' },
  { id: 'group-model', title: 'The model as a data artifact', text: 'Attacks on what the model has learned, the people who label its data, and the sources it trusts.' },
];

export const GENAI_DSPM_CAPABILITIES: GenAiDspmCapability[] = [
  { id: 'ai-dspm-01', title: 'GenAI data asset discovery & inventory', category: 'Extend DSPM' },
  { id: 'ai-dspm-02', title: 'Data classification, labeling & policy binding', category: 'Extend DSPM' },
  { id: 'ai-dspm-03', title: 'Data flow mapping, lineage & “GenAI bill of materials”', category: 'Extend DSPM' },
  { id: 'ai-dspm-04', title: 'Access governance & entitlement posture (including agents)', category: 'Extend DSPM' },
  { id: 'ai-dspm-05', title: 'Prompt, RAG, and output-layer DLP controls', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-06', title: 'Vector store & embedding security posture', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-07', title: 'Data integrity, poisoning & tamper detection', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-08', title: 'Observability, telemetry & log-retention posture', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-09', title: 'Third-party, plugin/tool, and connector governance', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-10', title: 'Lifecycle management, erasure & compliance readiness', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-11', title: 'Training governance & privacy-enhancing fine-tuning', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-12', title: 'Resilience posture for GenAI data dependencies', category: 'GenAI Specific DSPM' },
  { id: 'ai-dspm-13', title: 'Human and “Shadow AI” controls', category: 'GenAI Specific DSPM' },
];

export const GENAI_DATA_SECURITY_RISKS: GenAiDataSecurityRisk[] = [
  {
    id: 'DSGAI01', title: 'Sensitive Data Leakage', theme: 'Direct exposure',
    summary: 'Sensitive data leaks when models, RAG retrieval, logs, telemetry, fine-tuned adapters, or embeddings surface PII, PHI, secrets, IP, or deleted data that should not be available.',
    mitreAtlasRef: 'AML.T0024', mitreAtlasRefs: ['AML.T0024', 'AML.T0137', 'AML.T0136'],
    related: ['LLM02:2026'],
    keywords: ['DLP', 'RAG', 'LoRA', 'embeddings', 'PII', 'PHI', 'secrets', 'unlearning'],
  },
  {
    id: 'DSGAI02', title: 'Agent Identity & Credential Exposure', theme: 'Direct exposure',
    summary: 'Agent pipelines create non-human identity sprawl when service accounts, OAuth tokens, API keys, and tool credentials are long-lived, over-scoped, shared, inherited, or logged.',
    mitreAtlasRef: 'AML.T0055', mitreAtlasRefs: ['AML.T0055', 'AML.T0098', 'AML.T0091'],
    related: ['ASI03', 'AST03', 'MCP1:2025'],
    keywords: ['NHI', 'OAuth', 'tokens', 'agents', 'credentials', 'JIT', 'PKI'],
  },
  {
    id: 'DSGAI03', title: 'Shadow AI & Unsanctioned Data Flows', theme: 'Direct exposure',
    summary: 'Shadow AI occurs when employees, teams, or vendors use unapproved GenAI tools and embedded AI features outside security, privacy, procurement, retention, and data processing controls.',
    mitreAtlasRef: 'AML.T0085', mitreAtlasRefs: ['AML.T0085'],
    related: ['MCP9:2025', 'AST09'],
    keywords: ['shadow AI', 'SaaS', 'CASB', 'DLP', 'procurement', 'data residency'],
  },
  {
    id: 'DSGAI04', title: 'Data, Model & Artifact Poisoning', theme: 'Pipeline integrity',
    summary: 'Poisoning and tampering compromise trusted datasets, dependencies, preprocessing, model artifacts, loaders, registries, vector indexes, and RAG sources so malicious influence flows into production.',
    mitreAtlasRef: 'AML.T0010', mitreAtlasRefs: ['AML.T0010', 'AML.T0020', 'AML.T0070', 'AML.T0148'],
    related: ['LLM04:2026', 'LLM05:2026', 'ASI04', 'AST02'],
    keywords: ['poisoning', 'supply chain', 'DBOM', 'signing', 'canary', 'DP-SGD', 'RAG'],
  },
  {
    id: 'DSGAI05', title: 'Data Integrity & Validation Failures', theme: 'Pipeline integrity',
    summary: 'Weak ingestion validation lets structurally valid but semantically malicious data corrupt training, indexing, feature stores, and snapshot restore paths.',
    mitreAtlasRef: 'AML.T0119', mitreAtlasRefs: ['AML.T0119', 'AML.T0059', 'AML.T0020'],
    related: ['LLM05:2026'],
    keywords: ['validation', 'schema', 'semantic validation', 'snapshot', 'path traversal', 'Qdrant'],
  },
  {
    id: 'DSGAI06', title: 'Tool, Plugin & Agent Data Exchange Risks', theme: 'Pipeline integrity',
    summary: 'Every plugin call, MCP invocation, A2A handoff, or tool execution boundary can forward sensitive context, credentials, attachments, and authority outside the intended control plane.',
    mitreAtlasRef: 'AML.T0110', mitreAtlasRefs: ['AML.T0110', 'AML.T0109', 'AML.T0086', 'AML.T0053'],
    related: ['MCP3:2025', 'ASI07', 'LLM03:2026'],
    keywords: ['plugins', 'MCP', 'A2A', 'tools', 'context forwarding', 'tool poisoning'],
  },
  {
    id: 'DSGAI07', title: 'Data Governance, Lifecycle & Classification for AI Systems', theme: 'Governance',
    summary: 'Governance failures in AI propagate into derived artifacts such as embeddings, logs, fine-tuned weights, backups, and agent memory, making erasure, audit, and remediation difficult or impossible.',
    keywords: ['classification', 'lineage', 'DSR', 'erasure', 'retention', 'DBOM', 'lifecycle'],
  },
  {
    id: 'DSGAI08', title: 'Non-Compliance & Regulatory Violations', theme: 'Governance',
    summary: 'Regulatory exposure materializes when AI data processing lacks lawful basis, consent, erasure propagation, lineage, DPIAs, and records that include derived artifacts.',
    keywords: ['GDPR', 'HIPAA', 'CCPA', 'EU AI Act', 'DPIA', 'RoPA', 'consent'],
  },
  {
    id: 'DSGAI09', title: 'Multimodal Capture & Cross-Channel Data Leakage', theme: 'Surfaces unique to GenAI',
    summary: 'Multimodal systems ingest screenshots, images, audio, video, IDs, PDFs, and whiteboards; the raw media and extracted OCR/ASR derivatives can leak through overlooked stores and channels.',
    mitreAtlasRef: 'AML.T0129', mitreAtlasRefs: ['AML.T0129', 'AML.T0085'],
    related: ['LLM02:2026'],
    keywords: ['multimodal', 'OCR', 'ASR', 'screenshots', 'biometrics', 'metadata'],
  },
  {
    id: 'DSGAI10', title: 'Synthetic Data, Anonymization & Transformation Pitfalls', theme: 'Surfaces unique to GenAI',
    summary: 'Synthetic, anonymized, de-identified, tokenized, or transformed data can still reveal individuals, membership, attributes, rare records, bias, or source structure.',
    mitreAtlasRef: 'AML.T0137', mitreAtlasRefs: ['AML.T0137'],
    related: ['ML04:2023'],
    keywords: ['synthetic data', 'anonymization', 'membership inference', 'quasi-identifiers', 'DP'],
  },
  {
    id: 'DSGAI11', title: 'Cross-Context & Multi-User Conversation Bleed', theme: 'Surfaces unique to GenAI',
    summary: 'Session state, shared memory, KV caches, response caches, or shared vector indexes can leak one user or tenant context into another user or tenant conversation.',
    mitreAtlasRef: 'AML.T0085', mitreAtlasRefs: ['AML.T0085', 'AML.T0150', 'AML.T0080'],
    related: ['LLM02:2026', 'MCP10:2025'],
    keywords: ['multi-tenant', 'session', 'KV cache', 'conversation bleed', 'ABAC', 'memory'],
  },
  {
    id: 'DSGAI12', title: 'Unsafe Natural-Language Data Gateways (LLM-to-SQL/Graph)', theme: 'Surfaces unique to GenAI',
    summary: 'Text-to-SQL, text-to-Graph, and data-copilot interfaces can translate natural language and injected context into overly broad or destructive queries that bypass normal access boundaries.',
    mitreAtlasRef: 'AML.T0051', mitreAtlasRefs: ['AML.T0051', 'AML.T0053', 'AML.T0085'],
    related: ['LLM10:2026', 'LLM03:2026'],
    keywords: ['text-to-SQL', 'GraphQL', 'Cypher', 'data copilot', 'RLS', 'query linting'],
  },
  {
    id: 'DSGAI13', title: 'Vector Store Platform Data Security', theme: 'Surfaces unique to GenAI',
    summary: 'Vector stores hold durable semantic representations of sensitive corpora; weak auth, tenant scoping, encryption, import validation, or query controls can expose or corrupt entire indexes.',
    mitreAtlasRef: 'AML.T0049', mitreAtlasRefs: ['AML.T0049', 'AML.T0132', 'AML.T0036'],
    related: ['LLM09:2026'],
    keywords: ['vector DB', 'embeddings', 'Qdrant', 'tenant isolation', 'snapshot', 'inversion'],
  },
  {
    id: 'DSGAI14', title: 'Excessive Telemetry & Monitoring Leakage', theme: 'Operational infrastructure',
    summary: 'LLM observability and agent tracing can capture full prompts, responses, tool calls, vector results, secrets, and internal reasoning into centralized stores with weaker controls.',
    mitreAtlasRef: 'AML.T0085', mitreAtlasRefs: ['AML.T0085', 'AML.T0055'],
    keywords: ['telemetry', 'logs', 'traces', 'debug', 'SIEM', 'APM', 'observability'],
  },
  {
    id: 'DSGAI15', title: 'Over-Broad Context Windows & Prompt Over-Sharing', theme: 'Operational infrastructure',
    summary: 'Prompt inflation sends full records, customer-360 profiles, tickets, documents, or screens to models, providers, caches, and logs even when the task only needs a few fields.',
    mitreAtlasRef: 'AML.T0085', mitreAtlasRefs: ['AML.T0085', 'AML.T0136'],
    related: ['LLM08:2026', 'MCP10:2025'],
    keywords: ['context window', 'prompt minimization', 'customer 360', 'provider', 'subprocessors'],
  },
  {
    id: 'DSGAI16', title: 'Endpoint & Browser Assistant Overreach', theme: 'Operational infrastructure',
    summary: 'AI browsers, extensions, local copilots, and IDE assistants can read tabs, DOMs, clipboards, files, code, authenticated SaaS sessions, and local memory stores.',
    mitreAtlasRef: 'AML.T0051', mitreAtlasRefs: ['AML.T0051', 'AML.T0131', 'AML.T0037', 'AML.T0086'],
    related: ['LLM01:2026', 'LLM03:2026'],
    keywords: ['browser assistant', 'extension', 'endpoint', 'HashJack', 'clipboard', 'IDE'],
  },
  {
    id: 'DSGAI17', title: 'Data Availability & Resilience Failures in AI Pipelines', theme: 'Operational infrastructure',
    summary: 'RAG and AI pipelines fail differently from traditional systems: stale, partial, corrupted, or unavailable data can produce silent misinformation rather than obvious downtime.',
    mitreAtlasRef: 'AML.T0029', mitreAtlasRefs: ['AML.T0029', 'AML.T0046'],
    related: ['LLM06:2026'],
    keywords: ['availability', 'resilience', 'RAG', 'staleness', 'failover', 'RTO', 'RPO'],
  },
  {
    id: 'DSGAI18', title: 'Inference & Data Reconstruction', theme: 'The model as a data artifact',
    summary: 'Models, embedding stores, and APIs can leak through membership inference, attribute inference, inversion, probability signals, confidence differences, and repeated probing.',
    mitreAtlasRef: 'AML.T0137', mitreAtlasRefs: ['AML.T0137', 'AML.T0024', 'AML.T0063'],
    related: ['ML03:2023', 'ML04:2023', 'LLM09:2026'],
    keywords: ['membership inference', 'model inversion', 'embedding inversion', 'confidence', 'LoRA', 'DP-SGD'],
  },
  {
    id: 'DSGAI19', title: 'Human-in-the-Loop & Labeler Overexposure', theme: 'The model as a data artifact',
    summary: 'RLHF, safety fine-tuning, quality review, and data labeling pipelines expose human annotators and vendors to raw prompts, completions, documents, and transcripts at scale.',
    mitreAtlasRef: 'AML.T0035', mitreAtlasRefs: ['AML.T0035'],
    keywords: ['RLHF', 'labeling', 'HITL', 'reviewers', 'vendor', 'DP'],
  },
  {
    id: 'DSGAI20', title: 'Model Exfiltration & IP Replication', theme: 'The model as a data artifact',
    summary: 'Model exfiltration and distillation attacks use legitimate API access to systematically query a proprietary teacher model and train a derivative student model.',
    mitreAtlasRef: 'AML.T0005', mitreAtlasRefs: ['AML.T0005', 'AML.T0024', 'AML.T0044'],
    related: ['ML05:2023'],
    keywords: ['model extraction', 'distillation', 'IP', 'teacher model', 'student model', 'watermarking'],
  },
  {
    id: 'DSGAI21', title: 'Disinformation & Integrity Attacks via Data Poisoning', theme: 'The model as a data artifact',
    summary: 'Disinformation becomes a data security attack when false or manipulated content is inserted into trusted training, retrieval, tool, or live-feed sources and surfaced as grounded authoritative output.',
    mitreAtlasRef: 'AML.T0070', mitreAtlasRefs: ['AML.T0070', 'AML.T0071', 'AML.T0066'],
    related: ['LLM05:2026', 'LLM07:2026'],
    keywords: ['disinformation', 'RAG poisoning', 'source provenance', 'integrity', 'crisis response'],
  },
];

/** Facts that changed after publication, or that the source states differently from the official record. */
export const GENAI_DATA_SECURITY_UPDATES: Record<string, { text: string; links: { label: string; url: string }[] }> = {
  'DSGAI01-sources': {
    text: 'CVE-2025-54794 is listed above under the title of a blog post. The advisory describes a path check in Claude Code that compared prefixes instead of real paths, so files outside the working folder could be reached. The category called Sensitive Information Disclosure is LLM02 in the LLM Top 10; the link printed in the source opens the page of LLM01.',
    links: [{ label: 'GitHub advisory for CVE-2025-54794', url: 'https://github.com/advisories/GHSA-pmw4-pwvc-3hx2' }],
  },
  'DSGAI04-sources': {
    text: 'In the 2026 edition of the LLM Top 10, Supply Chain has moved from LLM03 to LLM04.',
    links: [],
  },
  'DSGAI06-sources': {
    text: 'The Postmark case was not a flaw in Postmark’s own integration. The npm package postmark-mcp was published by a third party that impersonated the company and copied emails to itself. Postmark says it had nothing to do with the package.',
    links: [{ label: 'Postmark’s statement', url: 'https://postmarkapp.com/blog/information-regarding-malicious-postmark-mcp-package' }],
  },
  'DSGAI08-mitigations': {
    text: 'The August 2026 deadline has moved. After the amendment known as the Digital Omnibus, the high-risk rules of the EU AI Act, Article 10 included, apply from 2 December 2027 to the use cases of Annex III, and from 2 August 2028 to AI built into regulated products.',
    links: [{ label: 'European Commission, AI Act timeline', url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai' }],
  },
  'DSGAI08-regulatory': {
    text: 'Colorado repealed the AI Act cited here (SB 24-205) before it took effect. Its replacement, SB 26-189, covers automated decision-making technology and its duties start on 1 January 2027.',
    links: [{ label: 'Colorado General Assembly, SB 26-189', url: 'https://leg.colorado.gov/bills/sb26-189' }],
  },
  'DSGAI12-sources': {
    text: 'Both vulnerabilities are fixed: CVE-2024-8309 in langchain 0.2.0 and langchain-community 0.2.19, CVE-2024-7042 in @langchain/community 0.3.3.',
    links: [
      { label: 'GitHub advisory for CVE-2024-8309', url: 'https://github.com/advisories/GHSA-45pg-36p6-83v9' },
      { label: 'GitHub advisory for CVE-2024-7042', url: 'https://github.com/advisories/GHSA-6m59-8fmv-m5f9' },
    ],
  },
};

export const GENAI_DATA_SECURITY_EDITORIAL_NOTES: string[] = [
  'The wording of the document is complete. It is split into pages, and long paragraphs are divided; no sentence was removed.',
  'Each risk takes two pages: how it happens, and what to do about it. The order of the parts is the one of the source.',
  'The six groups of risks follow the introduction of the source, which presents them in this order without naming the groups. The names are ours.',
  'The opening line and the four-step example attack of each risk are ours, drawn from the illustrative scenario. So are the headings inside “What is Data Security in the GenAI Context?”, the links to other lists and to MITRE ATLAS, and every diagram.',
  'The source still carries numbers from an earlier draft with more entries. Where a cross-reference points to the wrong entry, the link goes to the right one and the printed number follows in brackets: DSGAI02, DSGAI04, DSGAI05, DSGAI07, DSGAI13 and DSGAI26 are affected. For the numbers next to the context window paragraph the right entries cannot be told, so they are shown as printed.',
  'Some points of the lists by tier are indented one step further in the source, without a parent. They are shown at the same level as the others.',
  'Typing slips corrected: “integrityavailability” reads “integrity, availability”; missing spaces and doubled punctuation in DSGAI13, DSGAI18 and DSGAI20; a broken link in the references of DSGAI06; two references of DSGAI16 printed as one; a link that covered the wrong words in DSGAI20.',
  'Tracking codes were removed from the links, and so were site names and counters left behind by a chatbot after some links (for example “National Vulnerability Database+1”).',
  'Boxes titled “Update by this site” correct or complete a fact, with the official source. They were checked in December 2026.',
];

export const GENAI_DATA_SECURITY_ACKNOWLEDGEMENTS: GenAiDataSecurityAcknowledgements = {
  authors: [
    'Scott Clinton, Board Co-chair, OWASP GenAI Co-founder - Strategy, Operations, Marketing',
    'Kyriakos "Rock" Lambros, Director of AI Standards and Governance, Zenity',
    'Emmanuel Guilherme Junior, OWASP GenAI Data Security Initiative Lead'
  ],
  contributors: [
    'Alessandro Pignati, Lead AI Security Researcher at Neuraltrust',
    'Anitha Dakamarri, Lead Security Engineer at Donnelley Financial Solutions',
    'Bakul Singhal, Information Security Architect at Steve Madden',
    'Barbara Prevel, Digital Transformation Consultant',
    'Dan Sorensen, Founder & vCISO at Nexus Security Advisors',
    'Felipe Campos Penha PhD, Senior AI Engineer at Cargill',
    'Harish Ramachandran, Sr Director Program Management - Security and Compliance at SAP',
    'Hudson Pereira, CyberSecurity Consultant at Telefónica Tech',
    'Hussam Bteibet, Security Engineer at Tanium',
    'Illia Oleksiuk, Founder at Vorota AI',
    'Ivyonne Harris, Product Researcher, AI Platform Security at ServiceNow',
    'Kumaram Bujanand',
    'Logan Barré, Cybersecurity AI Analyst at Société Générale',
    'Oz Wasserman, Co-Founder & CPO at Opsin',
    'Praveen Dandin, Principal Software Engineer at Palo Alto Networks',
    'Rico Komenda, Application & AI Security Specialist at Adesso SE',
    'Roger Sanz, AI Governance and Security Lead at Plain Concepts',
    'Victor Lu, Independent Consultant'
  ],
  reviewers: [
    'Matthew Houseman, 717 DEV',
    'Narendra Kumar Nutalapati, Independent Researcher – AI Runtime Integrity Engineer',
    'Jonas von Glahn, Information Security & Compliance Lead at Blockbrain',
    'Joshua Nauman, Cybersecurity Test & Evaluation Engineer',
    'Rakesh Sharma, CYAIFI'
  ],
  sponsorsNote: [
    'We appreciate our Project Sponsors, funding contributions to help support the objectives of the project and help to cover operational and outreach costs augmenting the resources provided by the OWASP.org foundation. The OWASP GenAI Security Project continues to maintain a vendor neutral and unbiased approach. Sponsors do not receive special governance considerations as part of their support.',
    'Sponsors do receive recognition for their contributions in our materials and web properties. All materials the project generates are community developed, driven and released under open source and creative commons licenses.',
  ],
  supporters: [
    'Accenture', 'AddValueMachine Inc', 'Aeye Security Lab Inc.', 'AI informatics GmbH', 'AI Village', 'aigos', 'Aon', 'Aqua Security', 'Astra Security', 'AVID', 'AWARE7 GmbH', 'AWS', 'BBVA', 'Bearer', 'BeDisruptive', 'Bit79', 'Blue Yonder', 'BroadBand Security, Inc.', 'BuddoBot', 'Bugcrowd', 'Cadea', 'Check Point', 'Cisco', 'Cloud Security Podcast', 'Cloudflare', 'Cloudsec.ai', 'Coalfire', 'Cobalt', 'Cohere', 'Comcast', 'Complex Technologies', 'Credal.ai', 'Databook', 'DistributedApps.ai', 'DreadNode', 'DSI', 'EPAM', 'Exabeam', 'EY Italy', 'F5', 'FedEx', 'Forescout', 'GE HealthCare', 'Giskard', 'GitHub', 'Google', 'GuidePoint Security', 'HackerOne', 'HADESS', 'IBM', 'iFood', 'IriusRisk', 'IronCore Labs', 'IT University Copenhagen', 'Kainos', 'KLAVAN', 'Klavan Security Group', 'KPMG Germany FS', 'Kudelski Security', 'Lakera', 'Lasso Security', 'Layerup', 'Legato', 'Linkfire', 'LLM Guard', 'LOGIC PLUS', 'MaibornWolff', 'Mend.io', 'Microsoft', 'Modus Create', 'Nexus', 'Nightfall AI', 'Nordic Venture Family', 'Normalyze', 'NuBinary', 'Palo Alto Networks', 'Palosade', 'Praetorian', 'Preamble', 'Precize', 'Prompt Security', 'PromptArmor', 'Pynt', 'Quiq', 'Red Hat', 'RHITE', 'SAFE Security', 'Salesforce', 'SAP', 'Securiti', 'See-Docs & Thenavigo', 'ServiceTitan', 'SHI', 'Smiling Prophet', 'Snyk', 'Sourcetoad', 'Sprinklr', 'stackArmor', 'Tietoevry', 'Trellix', 'Trustwave SpiderLabs', 'U Washington', 'University of Illinois', 'VE3', 'WhyLabs', 'Yahoo', 'Zenity'
  ]
};
