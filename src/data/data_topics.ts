/**
 * The 12 topics group the 86 entries of the framework catalogues by subject.
 * This grouping is editorial: it is made by AI Security Nexus and is not published
 * by OWASP or Google. Every entry belongs to exactly one topic, chosen from its
 * official title and definition (enforced by tests/unit/topics.test.mjs).
 */
export interface Topic {
  id: string;
  title: string;
  summary: string;
  threatIds: string[];
}

export const TOPICS: Topic[] = [
  {
    id: 'prompt-injection',
    title: 'Prompt injection and goal hijacking',
    summary: 'Instructions hidden in user input, documents or tool output make the model follow someone else’s goal.',
    threatIds: ['LLM01:2026', 'ASI01', 'AST05', 'MCP6:2025', 'SAIF-R10'],
  },
  {
    id: 'data-leakage',
    title: 'Data leakage and privacy',
    summary: 'Personal data, secrets or hidden context come out through answers, logs, shared context or inference about the training set.',
    threatIds: ['LLM02:2026', 'LLM08:2026', 'ML03:2023', 'ML04:2023', 'MCP10:2025', 'SAIF-R04', 'SAIF-R12', 'SAIF-R13', 'DSGAI01', 'DSGAI09', 'DSGAI10', 'DSGAI11', 'DSGAI14', 'DSGAI15', 'DSGAI18', 'DSGAI19'],
  },
  {
    id: 'agents-and-tools',
    title: 'Agents, tools and autonomy',
    summary: 'An agent has more reach than its task needs, or uses a legitimate tool in a harmful way.',
    threatIds: ['LLM03:2026', 'ASI02', 'ASI10', 'AST03', 'MCP3:2025', 'SAIF-R15', 'DSGAI06', 'DSGAI16'],
  },
  {
    id: 'identity-and-access',
    title: 'Identity and access',
    summary: 'Agents, tools and servers act with the wrong identity, stolen tokens or permissions that keep growing.',
    threatIds: ['ASI03', 'ASI07', 'MCP1:2025', 'MCP2:2025', 'MCP7:2025', 'DSGAI02'],
  },
  {
    id: 'supply-chain',
    title: 'Supply chain',
    summary: 'A model, dataset, skill, package or serving component is compromised before or after you adopt it.',
    threatIds: ['LLM04:2026', 'ML06:2023', 'ASI04', 'AST01', 'AST02', 'AST04', 'AST07', 'AST10', 'MCP4:2025', 'SAIF-R03', 'SAIF-R06', 'SAIF-R09'],
  },
  {
    id: 'poisoning-and-backdoors',
    title: 'Poisoning and backdoors',
    summary: 'Tampered training, fine-tuning or feedback data changes how the model behaves, sometimes only on a trigger.',
    threatIds: ['LLM05:2026', 'ML02:2023', 'ML07:2023', 'ML08:2023', 'ML10:2023', 'SAIF-R01', 'DSGAI04', 'DSGAI05', 'DSGAI21'],
  },
  {
    id: 'rag-and-memory',
    title: 'RAG, memory and vector stores',
    summary: 'Retrieved passages, embeddings or long-term memory are corrupted or readable by the wrong person.',
    threatIds: ['LLM09:2026', 'ASI06', 'DSGAI13'],
  },
  {
    id: 'output-and-code-execution',
    title: 'Output handling and code execution',
    summary: 'Model output reaches a browser, shell, database or interpreter without being checked or isolated.',
    threatIds: ['LLM10:2026', 'ASI05', 'AST06', 'MCP5:2025', 'SAIF-R14', 'DSGAI12'],
  },
  {
    id: 'evasion-and-model-theft',
    title: 'Evasion, tampering and model theft',
    summary: 'Crafted inputs fool a model, its results are altered, or its weights and behaviour are copied.',
    threatIds: ['ML01:2023', 'ML05:2023', 'ML09:2023', 'SAIF-R05', 'SAIF-R08', 'SAIF-R11', 'DSGAI20'],
  },
  {
    id: 'availability-and-cost',
    title: 'Availability, cost and cascading failure',
    summary: 'Expensive requests, broken pipelines or one bad step that spreads take the system down or run up the bill.',
    threatIds: ['LLM06:2026', 'ASI08', 'SAIF-R07', 'DSGAI17'],
  },
  {
    id: 'governance-and-monitoring',
    title: 'Governance and monitoring',
    summary: 'Unapproved AI, weak review, missing logs or unlawful data use leave nobody able to see or answer for the risk.',
    threatIds: ['AST08', 'AST09', 'MCP8:2025', 'MCP9:2025', 'SAIF-R02', 'DSGAI03', 'DSGAI07', 'DSGAI08'],
  },
  {
    id: 'misinformation-and-trust',
    title: 'Misinformation and misplaced trust',
    summary: 'People act on confident but wrong output, or are persuaded by an agent they trust too much.',
    threatIds: ['LLM07:2026', 'ASI09'],
  },
];
