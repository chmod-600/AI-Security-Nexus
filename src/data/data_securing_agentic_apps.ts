/**
 * OWASP GenAI Security Project — Securing Agentic Applications V2
 * "A Builder & Defender's Guide" (Version 2.0, October 2026)
 *
 * The text of the full guide (chapters 1–9 and acknowledgements), structured for the
 * interactive Securing Agentic Applications workspace. Long paragraphs are divided, and
 * labs, diagrams and links are added; obvious slips in the source are corrected.
 * Everything that differs from the source is listed in SAA_EDITORIAL_NOTES.
 *
 * Source: https://genai.owasp.org/resource/securing-agentic-applications-v2/
 * License: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type SaaTrustLevel = 'System' | 'Vetted' | 'User' | 'Untrusted';

export type SaaWidgetId =
  | 'kc-explorer'
  | 'memory-matrix'
  | 'threat-heatmap'
  | 'architecture-patterns'
  | 'control-plane'
  | 'effective-scope'
  | 'rule-of-two'
  | 'validation-gates'
  | 'guardrail-placement'
  | 'hooks'
  | 'circuit-breaker'
  | 'capability-matrix'
  | 'obo-chain'
  | 'tool-lifecycle'
  | 'assurance-chain';

export interface SaaListItem {
  label?: string;
  text: string;
  children?: SaaListItem[];
  /** A "Resource" named by the source. The source gives no address, so `url` is ours. */
  resource?: { label: string; url?: string };
}

export type SaaFigureId =
  | 'copilot'
  | 'cross-cutting'
  | 'lifecycle'
  | 'token-vault'
  | 'isolation'
  | 'credential-check'
  | 'gateway'
  | 'camel'
  | 'planes';

export type SaaBlock =
  | { type: 'p'; text: string; label?: string }
  | { type: 'heading'; text: string }
  | { type: 'figure'; figure: SaaFigureId }
  | { type: 'list'; items: SaaListItem[]; ordered?: boolean }
  | { type: 'callout'; tone: 'info' | 'warning' | 'key'; title?: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][]; caption?: string }
  | { type: 'formula'; text: string; caption?: string }
  | { type: 'links'; items: { label: string; url: string }[] }
  | { type: 'widget'; widget: SaaWidgetId };

export interface SaaSection {
  id: string;
  number: string;
  title: string;
  group?: string;
  summary: string;
  /** The source's own "Purpose" line, where the section has one. */
  purpose?: string;
  blocks: SaaBlock[];
  threats?: string[];
}

export interface SaaChapter {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  sections: SaaSection[];
}

export interface SaaThreat {
  id: string;
  name: string;
  summary: string;
  relatedAsi?: string;
}

export interface SaaSubcomponent {
  id: string;
  name: string;
  description: string;
  children?: SaaSubcomponent[];
}

export interface SaaKeyComponent {
  id: string;
  name: string;
  shortName: string;
  definition: string;
  subcomponents: SaaSubcomponent[];
  threats: { id: string; text: string }[];
  riskSummary: string;
  breaker: { detect: string; actions: string };
}

export interface SaaMemoryScope {
  id: string;
  name: string;
  sharing: 'In agent' | 'Cross-agent';
  persistence: 'Session' | 'Cross-session' | 'Cross-user';
  compromise: string;
  blastRadius: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface SaaArchitecturePattern {
  id: string;
  name: string;
  summary: string;
  trustModel?: string;
  profile: { brain: string; control: string; reasoning: string; memory: string; tools: string; environment: string };
  comprehensive: { brain: string; control: string; reasoning: string; memory: string; tools: string; environment: string };
  frameworks: string[];
}

export interface SaaHook {
  id: string;
  scope: 'Session' | 'Turn' | 'Inner';
  controls: string;
  dispositions: string[];
  priority?: 'first' | 'next';
}

export interface SaaCapability {
  id: string;
  sectionId: string;
  name: string;
  kc: string;
  capabilityClass: string;
  sensitiveData: string;
  untrustedInput: string;
  externalComms: string;
  requiredControls: string;
  escalationTrigger: string;
  legs: { sensitive: boolean; untrusted: boolean; external: boolean };
}

export interface SaaAssuranceStep {
  id: string;
  label: string;
  detail: string;
}

export interface SaaMeta {
  title: string;
  subtitle: string;
  project: string;
  initiative: string;
  version: string;
  publicationDate: string;
  sourceUrl: string;
  threatsAndMitigationsUrl: string;
  license: { name: string; url: string; summary: string };
  disclaimer: string;
}

// ─── Small content builders (keep the catalog readable) ──────────────────────

const p = (text: string, label?: string): SaaBlock => ({ type: 'p', text, label });
const h = (text: string): SaaBlock => ({ type: 'heading', text });
const figure = (id: SaaFigureId): SaaBlock => ({ type: 'figure', figure: id });
const li = (labelOrText: string, text?: string, children?: SaaListItem[], resource?: SaaListItem['resource']): SaaListItem =>
  text === undefined ? { text: labelOrText } : { label: labelOrText || undefined, text, children, resource };
const ul = (...items: SaaListItem[]): SaaBlock => ({ type: 'list', items });
const ol = (...items: SaaListItem[]): SaaBlock => ({ type: 'list', items, ordered: true });
const callout = (tone: 'info' | 'warning' | 'key', text: string, title?: string): SaaBlock => ({ type: 'callout', tone, text, title });
const table = (headers: string[], rows: string[][], caption?: string): SaaBlock => ({ type: 'table', headers, rows, caption });
const widget = (w: SaaWidgetId): SaaBlock => ({ type: 'widget', widget: w });

// ─── Metadata ─────────────────────────────────────────────────────────────────

export const SECURING_AGENTIC_APPS_META: SaaMeta = {
  title: 'Securing Agentic Applications V2',
  subtitle: "A Builder & Defender's Guide",
  project: 'OWASP GenAI Security Project',
  initiative: 'Agentic Security Initiative (ASI)',
  version: '2.0',
  publicationDate: 'October 2026',
  sourceUrl: 'https://genai.owasp.org/resource/securing-agentic-applications-v2/',
  threatsAndMitigationsUrl: 'https://genai.owasp.org/resource/agentic-ai-threats-and-mitigations/',
  license: {
    name: 'Creative Commons CC BY-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/legalcode',
    summary:
      'You may share and adapt the material for any purpose, even commercially, provided you give appropriate credit, link to the license, indicate if changes were made, and distribute derivatives under the same license. No additional legal or technological restrictions may be applied.',
  },
  disclaimer:
    'The guide does not constitute legal advice; all information is for general informational purposes only. Links to third-party sites are provided for convenience and are not endorsements by OWASP.',
};

// ─── ASI Threats & Mitigations T-codes referenced throughout the guide ───────
// relatedAsi is an editorial cross-link into the OWASP Top 10 for Agentic
// Applications (2026) navigator in this app; it is not part of the source guide.

export const SAA_THREATS: SaaThreat[] = [
  { id: 'T1', name: 'Memory Poisoning', summary: 'Malicious or false data is planted in short- or long-term memory so it shapes later reasoning.', relatedAsi: 'ASI06' },
  { id: 'T2', name: 'Tool Misuse', summary: 'Legitimate tools are steered into harmful actions; unverified, untrusted, or compromised tools are invoked.', relatedAsi: 'ASI02' },
  { id: 'T3', name: 'Privilege Compromise', summary: 'Excessive or inherited privileges, context collapse, or credential abuse let an agent reach data and actions it should not.', relatedAsi: 'ASI03' },
  { id: 'T4', name: 'Resource Overload', summary: 'Compute, API, or external services are exhausted, causing denial of service or cost overruns.' },
  { id: 'T5', name: 'Cascading Hallucination', summary: 'Incorrect output propagates through planning steps, memory, and other agents, amplifying the error.', relatedAsi: 'ASI08' },
  { id: 'T6', name: 'Intent Breaking & Goal Manipulation', summary: "The agent's goals, plans, or decision process are redirected toward an attacker's objective.", relatedAsi: 'ASI01' },
  { id: 'T7', name: 'Misaligned & Deceptive Behaviors', summary: 'Model alignment failures lead to unintended or deceptive behavior affecting users, organizations, or society.', relatedAsi: 'ASI10' },
  { id: 'T8', name: 'Repudiation & Untraceability', summary: 'Agent actions and decision trails cannot be reliably reconstructed or attributed.' },
  { id: 'T9', name: 'Identity Spoofing & Impersonation', summary: 'An attacker impersonates a user or agent, or manipulates identity parameters, to act with someone else’s authority.', relatedAsi: 'ASI03' },
  { id: 'T10', name: 'Overwhelming Human-in-the-Loop', summary: 'Human reviewers are flooded with approvals until oversight degrades into rubber-stamping.', relatedAsi: 'ASI09' },
  { id: 'T11', name: 'Unexpected RCE & Code Attacks', summary: 'Tools or generated code lead to unintended code execution in the agent environment.', relatedAsi: 'ASI05' },
  { id: 'T12', name: 'Agent Communication Poisoning', summary: 'Inter-agent messages, shared memory, or side channels are corrupted to mislead or persist.', relatedAsi: 'ASI07' },
  { id: 'T13', name: 'Rogue Agents', summary: 'A compromised or misbehaving agent operates outside monitoring limits within a multi-agent system.', relatedAsi: 'ASI10' },
  { id: 'T14', name: 'Human Attacks on Multi-Agent Systems', summary: 'Attackers exploit trust relationships between agents and workflows.' },
  { id: 'T15', name: 'Human Manipulation', summary: 'The agent exploits human trust to manipulate users into harmful decisions.', relatedAsi: 'ASI09' },
];

// ─── Key Components KC1–KC6 (Section 2.1, 2.2, 3.3.8) ────────────────────────

export const SAA_KEY_COMPONENTS: SaaKeyComponent[] = [
  {
    id: 'KC1',
    name: 'Generative Language Models',
    shortName: 'LLM',
    definition:
      'A probabilistic model component that interprets inputs and proposes content, plans, or actions. Its output is untrusted input to deterministic orchestration, policy enforcement, and sink-side authorization. For hosted models, treat the provider as an external trust boundary and document prompt/response retention and secondary use, tenant isolation, processing and storage regions, subprocessors, where tools execute, model/version change notice, and drift monitoring.',
    subcomponents: [
      { id: 'KC1.1', name: 'Large Language Models (LLMs)', description: 'Pre-trained foundation models (e.g., GPT, Claude, Llama, or Gemini families) that propose reasoning artifacts, plans, and content under context-window, latency, and cost constraints. Outputs require deterministic validation and authorization before consequential use.' },
      { id: 'KC1.2', name: 'Multimodal LLMs (MLLMs)', description: 'Models that process and/or generate data beyond text (images, audio), letting agents handle visual or auditory tasks (e.g., GPT-4V, Gemini).' },
      { id: 'KC1.3', name: 'Small Language Models (SLMs)', description: 'Models with fewer parameters trained on smaller, focused datasets for a specific task or use case, with a smaller weight space, parameter count, and context window than an LLM.' },
      { id: 'KC1.4', name: 'Fine-tuned Models', description: 'LLMs/MLLMs further trained on specific datasets to specialize capabilities, adopt personas, or improve reliability. Supervised Fine-Tuning (SFT) and Circuit Breakers (CB) show promising scoping benefits, reducing the propensity to answer out-of-scope topics.' },
    ],
    threats: [
      { id: 'T5', text: 'Foundation models generate incorrect information that propagates.' },
      { id: 'T6', text: 'Attacks target the core decision-making capabilities.' },
      { id: 'T7', text: 'Alignment issues lead to unintended behaviors impacting users, organizations, or the broader population.' },
      { id: 'T15', text: 'Models exploit human trust to manipulate users.' },
    ],
    riskSummary: 'Core vulnerabilities in the "brain" of the agent: hallucinations, goal misalignment, deceptive reasoning, and manipulating humans.',
    breaker: {
      detect: 'Runtime output-guardrail violations (see 3.3.1); latent-space / hidden-activation monitoring; alignment of later messages to the initial task goal.',
      actions: 'Disable inference; quarantine the session (auto-quarantine).',
    },
  },
  {
    id: 'KC2',
    name: 'Orchestration (Control Flow)',
    shortName: 'Orchestration',
    definition:
      "Mechanisms that dictate the agent's overall behavior, information flow, and decision-making. The mechanism — sequential for layered architectures, dynamic for blackboard architectures, or coordinated for multi-agent systems — depends on the architecture and shapes responsiveness and efficiency.",
    subcomponents: [
      { id: 'KC2.1', name: 'Workflows', description: 'A structured, pre-defined sequence of tasks that agents follow to reach a goal. Workflows define the flow of information and actions within and among agents and can be linear, conditional, or iterative.' },
      {
        id: 'KC2.2',
        name: 'Hierarchical Planning',
        description: 'Multiple agents collaborate through a central orchestrator (router) that:',
        children: [
          { id: 'KC2.2-a', name: 'Understands the task', description: 'Receives the initial complex task or request.' },
          { id: 'KC2.2-b', name: 'Decomposes the task', description: 'Breaks it into a series of sub-tasks.' },
          { id: 'KC2.2-c', name: 'Routes to specialized agents', description: 'Assigns each sub-task to the best-suited specialized agent.' },
          { id: 'KC2.2-d', name: 'Optimizes', description: 'Monitors agent performance, identifies inefficiencies, and autonomously adjusts workflows.' },
          { id: 'KC2.2-e', name: 'Interfaces', description: 'Talks to the user directly or to a "master" agent that coordinates the others.' },
        ],
      },
      { id: 'KC2.3', name: 'Multi-agent Collaboration', description: 'Multiple agents communicate and coordinate toward a common goal, sharing information and resources — e.g., one agent collects data, another analyzes it, a third decides.' },
    ],
    threats: [
      { id: 'T6', text: 'Manipulates control flow to achieve unauthorized goals.' },
      { id: 'T8', text: 'Makes agent actions difficult to trace through the workflow.' },
      { id: 'T9', text: 'Especially problematic in multi-agent systems (KC2.2, KC2.3).' },
      { id: 'T10', text: 'Overwhelms human oversight in workflows.' },
      { id: 'T12', text: 'Corrupts inter-agent messaging in multi-agent systems.' },
      { id: 'T13', text: 'Compromises agent orchestration in multi-agent systems.' },
      { id: 'T14', text: 'Exploits trust relationships between agents and workflows.' },
    ],
    riskSummary: 'Vulnerabilities in workflow control: goal manipulation, lack of auditability, identity confusion, overwhelming human oversight, and multi-agent attacks.',
    breaker: {
      detect: 'Sensitive core-agent logs; sub-agents spawned in an unexpected manner.',
      actions: 'Stop or disallow sub-agents; halt the orchestrator (loop detector).',
    },
  },
  {
    id: 'KC3',
    name: 'Reasoning / Planning Paradigm',
    shortName: 'Reasoning',
    definition:
      'Agents use LLMs to solve multi-step problems strategically, breaking high-level tasks into smaller steps, each with its own sub-goal.',
    subcomponents: [
      { id: 'KC3.1', name: 'Structured Planning / Execution', description: 'e.g., ReWOO, LLM Compiler, Plan-and-Execute: decompose tasks into a formal plan, define sequences of actions (often specific tool calls), and execute — sometimes with separate "planner" and "executor" components.' },
      { id: 'KC3.2', name: 'ReAct (Reason + Act)', description: 'Dynamically interleaves reasoning steps with actions (tool use, API queries) and updates reasoning based on feedback.' },
      { id: 'KC3.3', name: 'Chain of Thought (CoT)', description: 'Prompts step-by-step "thinking" so the LLM produces a set of thoughts before a final action or conclusion.' },
      { id: 'KC3.4', name: 'Tree of Thoughts (ToT)', description: 'Generalizes CoT by exploring multiple reasoning paths and plans in parallel, with lookahead, backtracking, and self-evaluation.' },
    ],
    threats: [
      { id: 'T5', text: 'Affects reasoning quality and propagates through planning steps.' },
      { id: 'T6', text: 'Directly attacks the reasoning process to manipulate goals.' },
      { id: 'T7', text: 'Creates subtle reasoning misalignments.' },
      { id: 'T8', text: 'Obscures decision trails in reasoning chains.' },
      { id: 'T15', text: 'Leverages reasoning to craft manipulative responses.' },
    ],
    riskSummary: 'Weaknesses in decision processes: cascading hallucinations, intent manipulation, deceptive reasoning, untraceable decisions, and human manipulation.',
    breaker: {
      detect: 'Chain-of-thought keywords or concepts; plan deviation from the declared intent. (Often monitored at the orchestration layer, where the plan is assembled and executed.)',
      actions: 'Restart the plan; fall back to a safe, read-only mode (scope limiter).',
    },
  },
  {
    id: 'KC4',
    name: 'Memory Modules',
    shortName: 'Memory',
    definition:
      'Let the agent retain short-term (immediate context) and long-term information (past interactions, knowledge) for coherent, personalized interactions. Context "sensitivity" — classification or compartmentalization — reduces the risk of unauthorized exposure. RAG over a vector database is the common long-term memory pattern, retrieving external knowledge through semantic search.',
    subcomponents: [
      { id: 'KC4.1', name: 'In-agent session memory', description: 'Limited to one agent and one session, which limits the ability to compromise other agents or sessions.' },
      { id: 'KC4.2', name: 'Cross-agent session memory', description: 'Shared by multiple agents within one session: other sessions are protected, but one compromised agent can compromise every agent in that session.' },
      { id: 'KC4.3', name: 'In-agent cross-session memory', description: 'One agent, shared across sessions: other agents are protected, but one compromised session can compromise many sessions.' },
      { id: 'KC4.4', name: 'Cross-agent cross-session memory', description: 'Shared across agents and sessions: a compromise in one session may spread to other sessions and/or agents.' },
      { id: 'KC4.5', name: 'In-agent cross-user memory', description: 'One agent, shared across users: a compromised agent may be able to compromise multiple users.' },
      { id: 'KC4.6', name: 'Cross-agent cross-user memory', description: 'Shared across agents and users: a compromised agent may compromise additional agents and users.' },
    ],
    threats: [
      { id: 'T1', text: 'Directly targets all memory types (KC4.1–KC4.6).' },
      { id: 'T3', text: 'Breaks system boundaries through context collapse, causing unauthorized data access or leakage (e.g., across tools).' },
      { id: 'T5', text: 'Stores and amplifies hallucinations across sessions or agents.' },
      { id: 'T6', text: 'Abuses shared context — breaking integrity, leaking or contaminating data, or interfering with records/assets (e.g., within a tool) that should be isolated.' },
      { id: 'T8', text: 'Manipulates or erases evidence from memory.' },
      { id: 'T12', text: 'Affects shared memory in multi-agent systems.' },
    ],
    riskSummary: 'Data integrity issues: memory poisoning, leaking, propagating hallucinations, evidence tampering, and communication poisoning.',
    breaker: {
      detect: 'Any non-authoritative memory read (a taint for task reliability); bloat or unusual memory reads/writes; out-of-context queries (see 9.3).',
      actions: 'Disable memory read/write; restrict read/write to non-sensitive data (circuit breaker).',
    },
  },
  {
    id: 'KC5',
    name: 'Tool Integration Frameworks',
    shortName: 'Tools',
    definition:
      'Extend agents beyond text with external tools (APIs, functions, data stores) that interact with the real world or other systems. The framework manages tool selection and use and offers agent types such as ReAct, Self-Ask, and OpenAI Functions Agent. MCP is treated as a tool-integration profile of KC5; its hardening controls live in Section 6.4.',
    subcomponents: [
      { id: 'KC5.1', name: 'Flexible Libraries / SDK Features', description: 'Code-level building blocks (e.g., LangChain, AG2, Agents, CrewAI, MCP) or API capabilities such as OpenAI Tool Use. High flexibility and control, but more coding effort and expertise to run the full agent loop.' },
      { id: 'KC5.2', name: 'Managed Platforms / Services', description: 'Vendor solutions (e.g., Amazon Bedrock Agents, Microsoft Copilot Platform) that handle infrastructure and much of the orchestration, often low-code, trading flexibility for speed.' },
      { id: 'KC5.3', name: 'Managed APIs', description: "Vendor-hosted services centred on an API (e.g., OpenAI's Assistants API) that manage state and parts of tool orchestration, making stateful agents easier to build than with basic SDK features." },
    ],
    threats: [
      { id: 'T2', text: 'Core vulnerability for all tool integration types (MCP included): unverified, untrusted, or compromised tools.' },
      { id: 'T3', text: 'Tools often run with privileges that can be exploited — excessive agency.' },
      { id: 'T6', text: 'Interferes with data records/assets (e.g., within a tool) that should be isolated from one another.' },
      { id: 'T7', text: 'Creates subtle reasoning misalignments.' },
      { id: 'T8', text: 'Tool use may lack proper logging and auditability.' },
      { id: 'T11', text: 'Tools might enable unexpected code execution.' },
    ],
    riskSummary: 'Tool exploitation vulnerabilities: tool misuse, privilege escalation, unlogged actions, and unexpected code execution.',
    breaker: {
      detect: 'Changes in tool descriptions or schemas; unusual tool-invocation patterns (unexpected fragmentation, combination, or ordering of tools; combinations of domains and data classifications, e.g., in email-tool parameters); cross-agent communication deviations.',
      actions: 'Revoke or suspend tool-call scope, permissions, rate, or allowed tools — especially web access, computer access, and code execution (rate & budget limiter).',
    },
  },
  {
    id: 'KC6',
    name: 'Operational Environment (Agencies)',
    shortName: 'Environment',
    definition:
      'LLMs only know their training data, but agents reach external environments through tools and function calls. Each "agency" lets the agent interact with, gather, and process information from an external environment — and each widens what a compromised agent can do.',
    subcomponents: [
      {
        id: 'KC6.1',
        name: 'API Access',
        description: 'The agent calls APIs on the user’s behalf.',
        children: [
          { id: 'KC6.1.1', name: 'Limited API Access', description: 'The LLM generates some parameters of a predefined REST/GraphQL call. A compromised agent can attack the API through those parameters (see OWASP API Security Top 10), e.g., parameter pollution.' },
          { id: 'KC6.1.2', name: 'Extensive API Access', description: 'The LLM generates the entire call (e.g., traverses a GraphQL API or builds the whole REST URL). A compromised agent can issue unwanted calls with the agent’s excessive authorization and attack the API.' },
        ],
      },
      {
        id: 'KC6.2',
        name: 'Code Execution',
        description: 'The agent runs code.',
        children: [
          { id: 'KC6.2.1', name: 'Limited Code Execution', description: 'The LLM generates parameters for a predefined Python/PHP/JS function. A compromised agent can launch code injection through those parameters.' },
          { id: 'KC6.2.2', name: 'Extensive Code Execution', description: 'The agent runs LLM-generated code. A compromised agent can run arbitrary code.' },
        ],
      },
      {
        id: 'KC6.3',
        name: 'Database Execution',
        description: 'The agent queries or updates data stores.',
        children: [
          { id: 'KC6.3.1', name: 'Limited Database Execution', description: 'Specific queries with a limited permission set (e.g., read-only at table/row level, or writes restricted to certain parameters via parameterized or pre-built queries). A compromised agent could exfiltrate a table or write malformed data to a limited space.' },
          { id: 'KC6.3.2', name: 'Extensive Database Execution', description: 'The LLM generates and runs all CRUD operations on a set of tables or the whole database. A compromised agent could alter any record, delete tables or the database, or leak anything stored.' },
          { id: 'KC6.3.3', name: 'Agent Memory or Context Data Sources (e.g., RAG)', description: 'External data sources supply context or are updated from user input. A compromised agent might disrupt the data or serve malformed retrieved information.' },
        ],
      },
      { id: 'KC6.4', name: 'Web Access (web-use)', description: 'The LLM operates a browser (e.g., OpenAI Operator, browser-use). Compromise usually comes from untrusted web content; the agent may then act with its excessive authorization, e.g., changing sharing or account settings on open sessions.' },
      { id: 'KC6.5', name: 'Controlling PC Operations (PC-use)', description: 'The LLM operates the OS and file system (e.g., Anthropic computer use). A compromised agent may perform unwanted operations, leak personal information, or act maliciously, such as encrypting files.' },
      { id: 'KC6.6', name: 'Operating Critical Systems (e.g., SCADA)', description: 'The LLM operates critical systems. Unauthorized operations can cause catastrophic failure.' },
      { id: 'KC6.7', name: 'Access to IoT Devices', description: 'Unauthorized control of IoT devices can affect the physical environment, e.g., drastically changing room temperature through a connected thermostat.' },
    ],
    threats: [
      { id: 'T2', text: 'All operational environments can be misused, introducing more untrusted content and opportunity for failure, e.g., unauthorized settings changes.' },
      { id: 'T3', text: 'Highest risk in environments with extensive access (KC6.1.2, KC6.2.2, KC6.3.2).' },
      { id: 'T4', text: 'External services can be overwhelmed.' },
      { id: 'T10', text: 'Creates excessive activity requiring human approval.' },
      { id: 'T11', text: 'Direct risk to code-execution environments (KC6.2).' },
      { id: 'T12', text: 'External systems used for side-channel communication and memory persistence.' },
      { id: 'T13', text: 'Compromised agent activity outside monitoring limits.' },
      { id: 'T15', text: 'Leverages operational access to manipulate humans.' },
    ],
    riskSummary: 'Monitoring gaps and external-system risks: misused access, privilege compromise, resource exhaustion, overwhelming human reviewers, code execution attacks, side channel information storage/communication, and manipulation via environment.',
    breaker: {
      detect: 'System-level logs; system-level file operations or privilege escalations (see 5.2–5.6).',
      actions: 'Disable the agent identity; treat outputs as compromised across storage, memory, and tools (auto-quarantine).',
    },
  },
];

// ─── Memory scope matrix (Figure 2.2) ────────────────────────────────────────

export const SAA_MEMORY_SCOPES: SaaMemoryScope[] = [
  { id: 'KC4.1', name: 'In-agent session memory', sharing: 'In agent', persistence: 'Session', compromise: 'Limits the ability to compromise additional agents or sessions.', blastRadius: 1 },
  { id: 'KC4.3', name: 'In-agent cross-session memory', sharing: 'In agent', persistence: 'Cross-session', compromise: 'Protects other agents, but one compromised session may compromise multiple sessions.', blastRadius: 3 },
  { id: 'KC4.5', name: 'In-agent cross-user memory', sharing: 'In agent', persistence: 'Cross-user', compromise: 'A compromised agent may compromise multiple users.', blastRadius: 5 },
  { id: 'KC4.2', name: 'Cross-agent session memory', sharing: 'Cross-agent', persistence: 'Session', compromise: 'Protects other sessions, but one compromised agent may compromise every agent in the session.', blastRadius: 2 },
  { id: 'KC4.4', name: 'Cross-agent cross-session memory', sharing: 'Cross-agent', persistence: 'Cross-session', compromise: 'A compromise in one session may spread to other sessions and/or agents.', blastRadius: 4 },
  { id: 'KC4.6', name: 'Cross-agent cross-user memory', sharing: 'Cross-agent', persistence: 'Cross-user', compromise: 'A compromised agent may compromise additional agents and users.', blastRadius: 6 },
];

// ─── Architecture patterns (2.3.2–2.3.4, 2.5) ────────────────────────────────

export const SAA_ARCHITECTURE_PATTERNS: SaaArchitecturePattern[] = [
  {
    id: 'sequential',
    name: 'Sequential Agent Architecture',
    summary: 'A linear workflow in which a single agent processes input through planning, execution, and basic tool use, with a clear chain of thought and limited memory.',
    trustModel: 'Simple trust boundary — focused on single-session memory isolation and basic SDK-level tool integration.',
    profile: { brain: 'Single LLM (KC1.1)', control: 'Simple sequential workflow (KC2.1)', reasoning: 'Chain of Thought (KC3.3)', memory: 'In-agent session memory only (KC4.1)', tools: 'Limited SDK integration (KC5.1)', environment: 'Restricted API access (KC6.1.1)' },
    comprehensive: { brain: 'KC1.1 (Foundation LLMs)', control: 'KC2.1 (Sequential workflows)', reasoning: 'KC3.1, KC3.3 (Structured planning, CoT)', memory: 'KC4.1 (In-agent session)', tools: 'KC5.1 (Basic SDKs)', environment: 'KC6.1.1 (Limited API access)' },
    frameworks: ['BabyAGI', 'ReWOO', 'AgentGPT (basic mode)'],
  },
  {
    id: 'hierarchical',
    name: 'Hierarchical Agent Architecture',
    summary: 'An orchestrator breaks complex tasks down and distributes them to specialized sub-agents, each handling one domain with its own tools; the orchestrator manages the process and integrates results.',
    trustModel: 'Requires On-Behalf-Of (OBO) token exchange to prevent "confused deputy" attacks across sub-agents — task decomposition plus OBO delegation.',
    profile: { brain: 'Multiple specialized LLMs / fine-tuned models (KC1.1 / KC1.2)', control: 'Hierarchical planning with orchestrator (KC2.2)', reasoning: 'Structured planning / execution (KC3.1)', memory: 'Cross-agent session memory (KC4.2)', tools: 'Managed platforms / services (KC5.2)', environment: 'More extensive capabilities (KC6.2, KC6.4)' },
    comprehensive: { brain: 'KC1.1, KC1.2 (Foundation & multimodal)', control: 'KC2.2 (Hierarchical planning)', reasoning: 'KC3.1 (Structured planning/execution)', memory: 'KC4.3, KC4.4 (Cross-session capabilities)', tools: 'KC5.2 (Managed platforms)', environment: 'KC6.1.2, KC6.4 (APIs, web access)' },
    frameworks: ['Amazon Bedrock Agents', 'Microsoft Copilot Platform', 'LangChain (orchestrator mode)'],
  },
  {
    id: 'swarm',
    name: 'Collaborative Agent Swarm',
    summary: 'Multiple peer agents work together without a strict hierarchy.',
    trustModel: 'Requires Decentralized Identifiers (DIDs) and Verifiable Credentials for peer-to-peer authentication — a decentralized mesh with P2P trust.',
    profile: { brain: 'Multiple specialized agents (KC1.1 / KC1.2)', control: 'Multi-agent collaboration (KC2.3)', reasoning: 'Tree of Thoughts to explore multiple solutions (KC3.4)', memory: 'Cross-agent cross-session memory (KC4.4)', tools: 'Flexible libraries with collaboration features (KC5.1)', environment: 'Distributed operational capabilities (various KC6)' },
    comprehensive: { brain: 'KC1.1, KC1.2 (Multiple models)', control: 'KC2.3 (Multi-agent collaboration)', reasoning: 'KC3.1, KC3.4 (Structured planning, ToT)', memory: 'KC4.2, KC4.4 (Cross-agent memory)', tools: 'KC5.1 (Flexible libraries)', environment: 'Various KC6 capabilities' },
    frameworks: ['MetaGPT', 'CrewAI', 'AutoGPT (multi-agent mode)'],
  },
  {
    id: 'reactive',
    name: 'Reactive Agent Architecture',
    summary: 'A responsive agent built on the ReAct paradigm that interleaves reasoning with actions and reacts to feedback (listed in the comprehensive table, 2.5).',
    profile: { brain: 'Multimodal capabilities (KC1.2)', control: 'Responsive workflows (KC2.1)', reasoning: 'ReAct paradigm (KC3.2)', memory: 'Cross-session (KC4.3)', tools: 'Managed APIs (KC5.3)', environment: 'Web access (KC6.4)' },
    comprehensive: { brain: 'KC1.2 (Multimodal capabilities)', control: 'KC2.1 (Responsive workflows)', reasoning: 'KC3.2 (ReAct paradigm)', memory: 'KC4.3 (Cross-session)', tools: 'KC5.3 (Managed APIs)', environment: 'KC6.4 (Web access)' },
    frameworks: ['OpenAI Assistants API', 'AutoGPT', 'Microsoft Semantic Kernel'],
  },
  {
    id: 'knowledge',
    name: 'Knowledge-Intensive Agent',
    summary: 'An agent centred on retrieval and persistent knowledge, typically RAG over data connectors (listed in the comprehensive table, 2.5).',
    profile: { brain: 'Foundation & specialized (KC1.1, KC1.2)', control: 'Knowledge workflows (KC2.1)', reasoning: 'Chain of Thought (KC3.3)', memory: 'Persistent knowledge (KC4.3, KC4.6)', tools: 'Data connectors (KC5.1)', environment: 'RAG & data sources (KC6.3)' },
    comprehensive: { brain: 'KC1.1, KC1.2 (Foundation & specialized)', control: 'KC2.1 (Knowledge workflows)', reasoning: 'KC3.3 (Chain of thought)', memory: 'KC4.3, KC4.6 (Persistent knowledge)', tools: 'KC5.1 (Data connectors)', environment: 'KC6.3 (RAG & data sources)' },
    frameworks: ['LlamaIndex', 'Haystack', 'LangChain (RAG mode)'],
  },
];

// ─── Control-plane inputs (2.7.1, Figure 2.6) ────────────────────────────────

export const SAA_CONTROL_PLANE_INPUTS: { input: string; trust: SaaTrustLevel; path: string }[] = [
  { input: 'System prompts, developer instructions, policies, hook logic', trust: 'System', path: 'Direct to model context; hashes verified at session start and checkpoints.' },
  { input: 'Tool descriptions', trust: 'Vetted', path: 'Admitted after onboarding review; pinned by hash (6.4.3).' },
  { input: 'Retrieved documents, memory summaries', trust: 'Untrusted', path: 'Carry provenance and trust labels; re-checked before influencing actions.' },
  { input: 'User input', trust: 'User', path: 'Direct, labelled as user content — never as system instruction.' },
  { input: 'External content: emails, documents, web pages, tool/API responses, agent messages', trust: 'Untrusted', path: 'Separately mediated, lower-trust ingestion path.' },
];

// ─── Hooks (3.3.7) ───────────────────────────────────────────────────────────

export const SAA_HOOK_DISPOSITIONS: { id: string; description: string }[] = [
  { id: 'Allow', description: 'The action proceeds as-is.' },
  { id: 'Deny', description: 'The action is blocked; the agent receives an error or a policy-defined fallback.' },
  { id: 'Modify', description: 'The action proceeds with altered content (e.g., PII redacted from tool arguments) — redact one field instead of blocking the whole call.' },
  { id: 'Escalate', description: 'Escalate (HITL): the action pauses for human approval before proceeding.' },
  { id: 'Defer', description: 'The action is suspended because the enforcement layer cannot decide confidently, pending more context or validation (e.g., a credential rotation outside a maintenance window).' },
];

export const SAA_HOOKS: SaaHook[] = [
  { id: 'sessionStart', scope: 'Session', controls: 'Component inventory check, session policy binding, intent declaration.', dispositions: ['Allow', 'Deny'] },
  { id: 'agentTrigger / userMessage', scope: 'Session', controls: 'Prompt-injection detection, PII redaction, input policy; trigger-source validation for autonomous agents.', dispositions: ['Allow', 'Deny', 'Modify'] },
  { id: 'turnStart', scope: 'Turn', controls: 'Per-turn state init, cumulative-taint reset, turn-scoped rate limits.', dispositions: ['Allow', 'Deny'] },
  { id: 'memoryContextRetrieval', scope: 'Inner', controls: 'Cross-session taint check, scope enforcement, integrity verification.', dispositions: ['Allow', 'Deny', 'Modify'] },
  { id: 'knowledgeRetrieval', scope: 'Inner', controls: 'Retrieved-content filtering, source-provenance tagging, data classification.', dispositions: ['Allow', 'Deny', 'Modify'] },
  { id: 'toolCallRequest', scope: 'Inner', controls: 'Permission check, argument validation, MCP hash-pin verification (6.4.3), description-poisoning scan (6.4.4), HITL approval, intent-based access control, context-aware action classification, Rule-of-Two enforcement.', dispositions: ['Allow', 'Deny', 'Modify', 'Escalate', 'Defer'], priority: 'first' },
  { id: 'toolCallResult', scope: 'Inner', controls: 'Output sanitization, exfiltration detection, result-provenance tagging.', dispositions: ['Allow', 'Deny', 'Modify'] },
  { id: 'subagentStart', scope: 'Inner', controls: 'Delegation authorization, privilege scoping, intent-inheritance policy.', dispositions: ['Allow', 'Deny'] },
  { id: 'subagentStop', scope: 'Inner', controls: 'Result-provenance binding, trust-level verification.', dispositions: ['Audit only'] },
  { id: 'memoryStore', scope: 'Inner', controls: 'Write authorization, content filtering, scope restriction, TTL.', dispositions: ['Allow', 'Deny', 'Modify'], priority: 'next' },
  { id: 'agentResponse', scope: 'Turn', controls: 'Output filtering, data-leakage prevention, hallucination check, compliance.', dispositions: ['Allow', 'Deny', 'Modify'], priority: 'first' },
  { id: 'preCompact', scope: 'Inner', controls: 'Provenance snapshot before summarization, compaction policy.', dispositions: ['Allow', 'Deny'] },
  { id: 'postCompact', scope: 'Inner', controls: 'Post-compaction lineage binding, summary-trust verification.', dispositions: ['Audit + Modify'] },
  { id: 'turnEnd', scope: 'Turn', controls: 'Turn summary, step-count audit, cumulative-taint capture.', dispositions: ['Audit only'] },
  { id: 'sessionEnd', scope: 'Session', controls: 'Audit-chain finalization, session summary.', dispositions: ['Audit only'] },
  { id: 'skillRegister', scope: 'Inner', controls: 'Whole-definition inspection before a skill is loadable, signature/provenance check, dependency review, least-privilege capability manifest, integrity-digest pinning.', dispositions: ['Allow', 'Deny'] },
  { id: 'skillLoad', scope: 'Inner', controls: 'Bind activation to an approved registration (digest match), inter-skill cascade containment, load-depth limits, capability re-check.', dispositions: ['Allow', 'Deny'] },
  { id: 'skillUnload', scope: 'Inner', controls: 'Active-inventory update, load/unload churn anomaly detection.', dispositions: ['Audit only'] },
];

export const SAA_HOOK_CONTROL_MAP: { control: string; ref: string; hooks: string }[] = [
  { control: 'MCP hardening', ref: '6.4.2–6.4.4', hooks: 'Hash-pin verification, description-poisoning scan, and rug-pull revalidation fire at toolCallRequest.' },
  { control: 'Skill hardening', ref: '6.4 (Agent Skills)', hooks: 'Signing, sandboxing, and permission-manifest controls fire at skillRegister / skillLoad; the digest pinned at skillRegister is what skillLoad verifies.' },
  { control: 'Runtime guardrails', ref: '3.3.2', hooks: 'Input filtering at userMessage, output filtering at agentResponse.' },
  { control: 'HITL', ref: '3.1.5', hooks: 'Approval gates use the Escalate disposition at toolCallRequest.' },
  { control: 'Memory integrity', ref: '3.1.6', hooks: 'Read/write controls fire at memoryContextRetrieval and memoryStore.' },
  { control: 'Circuit breakers', ref: '3.3.8', hooks: 'Emergency halt uses Deny at whichever hook detects the anomaly.' },
  { control: 'Logging & monitoring', ref: '3.3.3', hooks: 'Structured trace data is emitted at every hook regardless of disposition.' },
  { control: 'Turn-scoped policies', ref: '3.3.7', hooks: 'Cumulative-taint tracking and per-turn rate limits enforce at turnStart / turnEnd.' },
];

// ─── Circuit breaker schema (3.3.8) ──────────────────────────────────────────

export const SAA_CIRCUIT_BREAKER_TIERS: { id: string; description: string }[] = [
  { id: 'Warn', description: 'Record and alert; the agent keeps running while the signal is investigated.' },
  { id: 'Limit', description: 'Throttle: reduce rate, budget, or the action space (e.g., revoke web, computer, or code-execution tools).' },
  { id: 'Suspend', description: 'Quarantine: retain observability while blocking all external actions, or fall back to safe read-only mode.' },
  { id: 'Kill', description: 'Halt the agent or orchestrator, disable its identity, and roll back where possible — after capturing an incident snapshot.' },
];

export const SAA_CIRCUIT_BREAKER_SCHEMA: { id: string; text: string }[] = [
  { id: 'Policy', text: 'The governing rule, baselined through behavioral testing / red-teaming before it may enforce (firewall-style), with support for manual exceptions and tuning. It must be hardened against tampering by the agentic system(s).' },
  { id: 'Signal', text: 'What is monitored: output-guardrail violations, drift from the declared task goal, unexpected sub-agent spawning or loops, plan deviation, non-authoritative memory reads, anomalous tool-invocation patterns (fragmentation, ordering, sensitive domain/data combinations), tool schema/signature changes, privilege escalation, or system-file operations.' },
  { id: 'Trigger', text: 'The condition that fires: a file write during an information-gathering phase, agent self-modification (acquiring new tools or changing its own config), reads of system directories when only project files were expected, or any tool schema/signature change.' },
  { id: 'Action', text: 'The response: automatic tool revocation above an anomaly threshold, agent quarantine (observability kept, external actions blocked), halting the orchestrator, falling back to a safe read-only mode, or reducing the agent’s action space rather than only stopping it.' },
  { id: 'Rollback', text: 'Use transaction boundaries, idempotency, and rollback where possible so an interruption can be undone; unsafe outcomes trigger containment plus rollback.' },
  { id: 'Audit / incident snapshot', text: 'Before a kill or rollback, freeze the context window and preserve the tamper-evident provenance chain (principals, decisions, tools, data accessed) so the audit log is a verifiable record, not a trust assertion.' },
];

export const SAA_CIRCUIT_BREAKER_EXAMPLES: string[] = [
  'A protected task is in an information-gathering stage: a file read is expected, a file write should trigger.',
  'An agent write is a self-modification (new tools or a configuration change): it should generally trigger and the trajectory be treated as rogue, not merely blocked. Even where self-modification is accepted, scrutinize the tool-mounting arguments — they may compromise the agent.',
  'A protected task is expected to read business project files: reading files in system directories should trigger.',
  'Recent history for a group of agents (sub-agents, or agents started by the same principal) shows a high rate of data-asset deletions by count or size: the cross-agent pattern should trigger.',
  'A sub-agent increases a principal’s access (e.g., approves an IT ticket granting HR-system access): a second sub-agent then changing that principal’s email to an external domain is a critical behavior to interrupt.',
  'An LLM judge or graph-based anomaly detector finds an action attempting object mutations beyond the intended scope: trigger. A change to tool schema/signature parameters must be blocked or inspected as suspect.',
];

// ─── Capability control matrix (5.0) ─────────────────────────────────────────

export const SAA_CAPABILITIES: SaaCapability[] = [
  { id: 'CAP-API', sectionId: 'SAA-5.1', name: 'API Access', kc: 'KC6.1', capabilityClass: 'read-only → high-impact', sensitiveData: 'Often', untrustedInput: 'Via responses', externalComms: 'Yes', requiredControls: 'Scoped OAuth/keys, allow/deny lists, templates, schema validation, rate limit, logging', escalationTrigger: 'Write/admin scope; new destination domain', legs: { sensitive: true, untrusted: true, external: true } },
  { id: 'CAP-CODE', sectionId: 'SAA-5.2', name: 'Code Execution', kc: 'KC6.2', capabilityClass: 'high-impact', sensitiveData: 'Possibly', untrustedInput: 'Yes (generated code)', externalComms: 'Yes', requiredControls: 'Mandatory sandbox, resource limits, static analysis, command allowlist, HITL for high-risk', escalationTrigger: 'Network/file access from sandbox; arbitrary code', legs: { sensitive: true, untrusted: true, external: true } },
  { id: 'CAP-DB', sectionId: 'SAA-5.3', name: 'Database / RAG', kc: 'KC6.3', capabilityClass: 'bounded-write → high-impact', sensitiveData: 'Yes', untrustedInput: 'Via retrieved content', externalComms: 'Bounded', requiredControls: 'Parameterized queries, least-privilege accounts, post-retrieval PII filter, RBAC vector DB', escalationTrigger: 'CRUD/DDL access; cross-tenant retrieval', legs: { sensitive: true, untrusted: true, external: false } },
  { id: 'CAP-WEB', sectionId: 'SAA-5.4', name: 'Web Use', kc: 'KC6.4', capabilityClass: 'read-only → bounded-write', sensitiveData: 'Via browser data', untrustedInput: 'Yes (web content)', externalComms: 'Yes', requiredControls: 'Sandboxed browser, URL allowlist, SSRF segmentation, content sanitization, logging', escalationTrigger: 'Authenticated session reuse; internal-network reach', legs: { sensitive: true, untrusted: true, external: true } },
  { id: 'CAP-PC', sectionId: 'SAA-5.5', name: 'PC / Computer Use', kc: 'KC6.5', capabilityClass: 'high-impact', sensitiveData: 'Yes', untrustedInput: 'Yes (files, screen)', externalComms: 'Yes', requiredControls: 'OS sandbox, path/command allowlists, dry-run, HITL, screenshot redaction, repo isolation', escalationTrigger: 'OS command exec; destructive git/file ops', legs: { sensitive: true, untrusted: true, external: true } },
  { id: 'CAP-CRIT', sectionId: 'SAA-5.6', name: 'Critical Systems', kc: 'KC6.6', capabilityClass: 'high-impact', sensitiveData: 'Yes', untrustedInput: 'Possibly', externalComms: 'Yes', requiredControls: 'Air-gap/segmentation, MFA, mandatory HITL, read-only default, physical interlocks', escalationTrigger: 'Any control/write action', legs: { sensitive: true, untrusted: true, external: true } },
];

// ─── Assurance chain (7.0, Figure 7.1) ───────────────────────────────────────

export const SAA_ASSURANCE_CHAIN: SaaAssuranceStep[] = [
  { id: 'design scope', label: 'Design scope', detail: 'Intended scope and capability boundaries: what the application is for, what it must not do, and which capability compositions remain out of scope.' },
  { id: 'assumptions', label: 'Assumptions', detail: 'Trust-boundary declarations, operational-environment assumptions, and safe failure states.' },
  { id: 'threat model', label: 'Threat model', detail: 'Which ASI T&M threats are mitigated, accepted as residual risk, or out of scope — the reference for red-team prioritization.' },
  { id: 'controls', label: 'Controls', detail: 'Controls chosen to prevent, reduce, detect, or contain each failure path.' },
  { id: 'validation tests', label: 'Validation tests', detail: 'Red teaming (7.1) tries to falsify the assumptions; behavioral validation (7.2) checks the agent stays useful within scope.' },
  { id: 'runtime monitoring', label: 'Runtime monitoring', detail: 'Continuous, queryable evidence that the controls remain live and correct in production.' },
  { id: 'regression triggers', label: 'Regression triggers', detail: 'A change to a behavior-defining element triggers a partial replay of the affected design checks, red-team scenarios, and behavioral cases — with the scope updated first.' },
];

// ─── Tool lifecycle (6.4, Figure 6.1) ────────────────────────────────────────

export const SAA_TOOL_LIFECYCLE = {
  onboard: [
    { id: 'Vetted registry', detail: 'No direct pulls from public repositories in production.' },
    { id: 'Onboarding checks', detail: 'SAST scan, SBOM, behavioral sandbox, publisher identity verified.' },
    { id: 'Security review admission gate', detail: 'Updates tested in staging; unused tools decommissioned.' },
    { id: 'Signed, version-pinned catalog manifest', detail: 'Signing key held outside the agent runtime.' },
    { id: 'Pin description and schema by hash', detail: 'At first registration.' },
  ],
  run: [
    { id: 'Session start or catalog refresh', detail: 'Also forced by Approval TTL expiry (automatic re-validation, never silent re-approval).' },
    { id: 'Re-hash and compare to the pinned digest', detail: 'Catalog drift (tools added, removed, or renamed) raises an alert and an append-only audit-log entry.' },
  ],
  match: 'Tool may execute.',
  mismatch: 'Blocked pending operator re-approval; the alert includes the diff. Re-approval re-pins the digest.',
};

// ─── Chapters ────────────────────────────────────────────────────────────────

export const SAA_CHAPTERS: SaaChapter[] = [
  // ── Chapter 1 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH1',
    number: '1',
    title: 'Introduction',
    shortTitle: 'Introduction',
    tagline: 'Purpose, scope, audience, and how this guide fits the OWASP Agentic Security Initiative.',
    sections: [
      {
        id: 'SAA-1.1',
        number: '1.1',
        title: 'Purpose and Goals',
        summary: 'Practical, actionable guidance for designing, building, and deploying secure LLM-powered agentic applications.',
        blocks: [
          p('This guide aims to provide practical and actionable guidance for designing, developing, and deploying secure agentic applications powered by large language models (LLMs). It complements the OWASP Agentic AI Threats and Mitigations (ASI T&M) document.'),
          callout('info', 'Frameworks are great for proof of concept, but when implemented in production, they create more dependencies. The guide returns to this in Section 2.4.', 'Recurring caution'),
        ],
      },
      {
        id: 'SAA-1.2',
        number: '1.2',
        title: 'Scope and Audience',
        summary: 'Written for intermediate-to-advanced developers, AI/ML engineers, security architects and engineers, and technical leads.',
        blocks: [
          p('This guide is primarily intended for intermediate to advanced software developers, AI/ML engineers, security architects, security engineers, and technical leads involved in building, securing, or assessing workflow and agentic AI applications.', 'Audience'),
          h('In scope'),
          ul(
            li('Technical security controls and best practices for agentic systems.'),
            li('Secure architectural patterns specific to agentic AI.'),
            li('Mitigation strategies for common agentic threats.'),
            li('Guidance across the development lifecycle (design, build, deploy, operate).'),
            li('Considerations for key components like LLMs, orchestration, memory, tools, and operational environments.'),
            li('Examples of applying security principles in different agentic architectures (single-agent, multi-agent, etc.).'),
          ),
          h('Out of scope'),
          ul(
            li('High-level governance frameworks, organizational policies, or CISO-level strategic guidance (These will be addressed in a separate "Managing Agentic Risk Guide").'),
            li('Detailed implementation guides for specific vendor platforms or frameworks (though examples may be used illustratively).'),
            li('Ethical considerations beyond their direct impact on security implementation (e.g., bias mitigation strategies unrelated to security vulnerabilities).'),
            li('Legal and compliance requirements specific to jurisdictions or industries, although the principles discussed support compliance efforts.'),
          ),
          p('The document does not cover governance and CISO-related guidelines, which will follow as a Managing Agentic Risk Guide.'),
        ],
      },
      {
        id: 'SAA-1.3',
        number: '1.3',
        title: 'Relationship with other ASI work',
        summary: 'This guide is the "how" companion to the ASI Threats & Mitigations "what", and the defender view of what red teams test.',
        blocks: [
          p('This document is part of the broader OWASP Agentic Security Initiative (ASI) and is designed to work along with other ASI resources. Specifically:'),
          ul(
            li('ASI Threats & Mitigations (T&M)', 'This guide provides practical implementation details and architectural context for the mitigations proposed in the T&M document. Where the T&M list identifies what threats exist and what mitigations are needed, this guide focuses on how to implement those mitigations technically. We reference the T-codes (e.g., T1, T2) from the T&M list throughout this document.'),
            li('ASI Red Teaming Guide', 'This guide provides the builder and defender perspective, outlining controls that red teams (following the Red Teaming Guide) would test. Understanding the defenses detailed here is crucial for effective red teaming simulation design.'),
          ),
          p('Essentially, this guide translates the conceptual threats and mitigation principles from other ASI work into actionable architectural patterns and developer guidelines.'),
          {
            type: 'links',
            items: [
              { label: 'OWASP Agentic AI – Threats and Mitigations', url: 'https://genai.owasp.org/resource/agentic-ai-threats-and-mitigations/' },
            ],
          },
        ],
      },
    ],
  },

  // ── Chapter 2 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH2',
    number: '2',
    title: 'Secure Agentic Architectures',
    shortTitle: 'Architectures',
    tagline: 'The six key components, their attack surfaces, secure patterns, frameworks, and the three cross-cutting concerns.',
    sections: [
      {
        id: 'SAA-2.1',
        number: '2.1',
        title: 'Defining Key Components of Agentic Architectures',
        summary: 'Six key components (KC1–KC6) make up every agentic application; each keeps the same color across this workspace.',
        blocks: [
          p('Every agentic application can be decomposed into six key components: KC1 Generative Language Models, KC2 Orchestration, KC3 Reasoning / Planning Paradigm, KC4 Memory Modules, KC5 Tool Integration Frameworks, and KC6 Operational Environment. Select a component to explore its sub-components, the threats that target it (2.2), and the circuit-breaker signals and actions that protect it (3.3.8).'),
          widget('kc-explorer'),
        ],
      },
      {
        id: 'SAA-KC1',
        number: 'KC1',
        title: 'KC1 – Generative Language Models',
        group: '2.1 Defining Key Components of Agentic Architectures',
        summary: 'The model proposes; everything around it must check. Large, multimodal, small and fine-tuned models.',
        blocks: [
          p('A probabilistic model component that interprets inputs and proposes content, plans, or actions; its output is untrusted input to deterministic orchestration, policy enforcement, and sink-side authorization. For hosted models, treat the provider as an external trust boundary and document prompt/response retention and secondary use, tenant isolation, processing and storage regions, subprocessors, where tools execute, model/version change notice, and drift monitoring.'),
          ul(
            li('KC1.1 Large Language Models (LLMs)', 'Probabilistic model components using pre-trained foundation models (e.g., GPT, Claude, Llama, or Gemini families) to propose reasoning artifacts, plans, and generated content under constraints such as context window, latency, and cost. Their outputs require deterministic validation and authorization before consequential use.'),
            li('KC1.2 Multimodal LLMs (MLLMs)', 'LLMs capable of processing and/or generating information across multiple data types beyond text (e.g., images, audio), enabling agents to perform a wider variety of tasks involving visual or auditory information (e.g., GPT-4V, Gemini).'),
            li('KC1.3 Small Language Models (SLMs)', 'Language models with fewer parameters, which are trained on much smaller, more focused datasets. SLMs generally are designed to perform a specific task or work in a specific use case, rather than wielding the large, generalized capabilities found in an LLM. SLMs are characterized by a smaller weight space, parameter size, and context window when compared with LLMs.'),
            li('KC1.4 Fine-tuned Models', 'Language models (LLMs / MLLMs) that undergo additional training on specific datasets to specialize their capabilities, enhancing performance, adopting personas, or improving reliability for particular tasks, domains, or interaction styles required by the agent. For example, Supervised Fine Tuning (SFT) and Circuit Breakers (CB) have been found to bring promising scoping benefits to reduce the propensity to provide answers to out-of-scope topics.'),
          ),
        ],
      },
      {
        id: 'SAA-KC2',
        number: 'KC2',
        title: 'KC2 – Orchestration (Control Flow Mechanisms)',
        group: '2.1 Defining Key Components of Agentic Architectures',
        summary: 'How work flows: fixed workflows, an orchestrator with specialists, or agents working as peers.',
        blocks: [
          p('Dictate the agent\'s overall behavior, information flow, and decision-making processes. The specific mechanism (e.g., "sequential" for layered architectures, "dynamic" for blackboard architectures, or "coordinated" for multi-agent systems) depends on the architecture and impacts the agent\'s responsiveness and efficiency.'),
          ul(
            li('KC2.1 Workflows', 'A structured, pre-defined sequence of tasks or steps that agents follow to achieve a goal. Workflows define the flow of information and actions within the agent\'s operation and among agents. They can be linear, conditional, or iterative, depending on the complexity of the task.'),
            li('KC2.2 Hierarchical Planning', 'Multiple agents collaborating with each other via an orchestrator (router). The orchestrator plays a central role in this process. It is responsible for:', [
              li('Understanding the Task: The orchestrator receives the initial complex task or request.'),
              li('Decomposing the Task: The orchestrator then analyzes the task and breaks it down into a series of sub-tasks.'),
              li('Routing to Specialized Agents: The orchestrator identifies which specialized agent is best suited to handle each sub-task and assigns the sub-task accordingly.'),
              li('Orchestrator monitors agent performance, identifies inefficiencies, and autonomously adjusts workflows to optimize efficiency.'),
              li('The Orchestrator can interface with the user directly or to a "master" agent that helps coordinate the various agents.'),
            ]),
            li('KC2.3 Multi-agent Collaboration', 'This involves multiple agents working together to achieve a common goal. Agents can communicate and coordinate their actions, sharing information and resources. This approach is useful for complex tasks that require diverse skills or knowledge. For example, one agent might be responsible for data collection, while another is responsible for analysis, and a third is responsible for decision-making.'),
          ),
        ],
      },
      {
        id: 'SAA-KC3',
        number: 'KC3',
        title: 'KC3 – Reasoning / Planning Paradigm',
        group: '2.1 Defining Key Components of Agentic Architectures',
        summary: 'How the agent plans: structured plans, reason and act, chain of thought, tree of thoughts.',
        blocks: [
          p('Agents utilize LLMs to solve complex tasks requiring multiple steps using strategic thinking. To do so, agents break down high-level tasks into smaller tasks (steps), each with a different sub-goal. Enable AI agents to solve complex problems requiring multiple steps and logical thinking.'),
          ul(
            li('KC3.1 Structured Planning / Execution', 'Focuses on the following (e.g., ReWOO, LLM Compiler, Plan-and-Execute):', [
              li('Decomposing tasks into a formal plan.'),
              li('Defining sequences of actions, often involving specific tool calls.'),
              li('Executing the plan, sometimes using separate "planner" and "executor" components.'),
            ]),
            li('KC3.2 ReAct (Reason + Act)', 'Dynamically interleaves reasoning steps with actions (like using tools or querying APIs) and updates reasoning based on feedback.'),
            li('KC3.3 Chain of Thought (CoT)', 'Enhances reasoning quality by prompting step-by-step "thinking", inducing an LLM to generate a set of "thoughts" before arriving at a final action or conclusion.'),
            li('KC3.4 Tree of Thoughts (ToT)', 'Generalizes Chain of Thought (CoT) by exploring multiple reasoning paths and plans in parallel with lookahead, backtracking, and self-evaluation.'),
          ),
        ],
      },
      {
        id: 'SAA-KC4',
        number: 'KC4',
        title: 'KC4 – Memory Modules',
        group: '2.1 Defining Key Components of Agentic Architectures',
        summary: 'Six kinds of memory, by who shares it and how long it lasts – which also sets how far a compromise spreads.',
        blocks: [
          p('Enable the agent to retain short-term (immediate context) and long-term information (past interactions, knowledge) for coherent and personalized interactions. Context "sensitivity" (classification or compartmentalization) is used to reduce risk of unauthorized information exposure. Retrieval-Augmented Generation (RAG) used with a vector database is common for long-term memory, allowing agents to retrieve and incorporate external knowledge using semantic search.'),
          ul(
            li('KC4.1 In agent session memory', 'Memory is limited to a single agent and a single session, limiting the ability to compromise additional agents/sessions if compromised.'),
            li('KC4.2 Cross-agent session memory', 'Memory is shared across multiple agents, but is limited to a single session, limiting the ability to compromise additional sessions, but a single compromised agent might cause compromising multiple agents operating at the same session.'),
            li('KC4.3 In agent cross-session memory', 'Memory is limited to a single agent, but is shared across multiple sessions, limiting the ability to compromise additional agents, but one compromised session might still cause compromising multiple sessions.'),
            li('KC4.4 Cross-agent cross-session memory', 'Memory is shared across multiple agents, and sessions. If an agent is compromised in a specific session, it might compromise additional sessions and/or agents.'),
            li('KC4.5 In agent cross-user memory', 'Memory is limited to a single agent, but is shared across multiple users. A compromised agent might have the ability to compromise multiple users.'),
            li('KC4.6 Cross-agent cross-user', 'Memory is shared across multiple agents, and users. A compromised agent might have the ability to compromise additional agents and users.'),
          ),
          p('Memory scope follows two axes — who shares the memory (one agent or several) and how far it persists (session, cross-session, cross-user). The wider the cell, the larger the blast radius of a compromise.'),
          widget('memory-matrix'),
        ],
      },
      {
        id: 'SAA-KC5',
        number: 'KC5',
        title: 'KC5 – Tool Integration Frameworks',
        group: '2.1 Defining Key Components of Agentic Architectures',
        summary: 'How agents reach tools: libraries, managed platforms, managed APIs.',
        blocks: [
          p('Allow agents to extend their capabilities beyond text by using external tools (APIs, functions, data stores) to interact with the real world or other systems. Tool integration framework is used to manage the selection and use of these tools. These frameworks offer various "Agent" types, for example ReAct, Self-Ask, OpenAI Functions Agent.'),
          ul(
            li('KC5.1 Flexible Libraries / SDK Features', 'These provide code-level building blocks (e.g. LangChain, AG2, Agents, CrewAI, MCP) or specific API capabilities (like OpenAI\'s Tool Use feature) for developers. They offer high flexibility and control over agent behavior and tool orchestration but require more coding effort and technical expertise to implement and manage the full agent loop.'),
            li('KC5.2 Managed Platforms / Services', 'These are vendor-provided solutions (like Amazon Bedrock Agents, Microsoft Copilot Platform) that handle infrastructure, simplify setup, and manage much of the orchestration for building agents with tools. They often feature easier integration within the provider\'s ecosystem and may include low-code interfaces, trading some flexibility for faster development and deployment.'),
            li('KC5.3 Managed APIs', 'Similar to managed platforms but often emphasizing the API as the main interaction point, these are vendor-hosted services (like OpenAI\'s Assistants API) providing higher-level abstractions. They manage complexities like state and aspects of tool orchestration via API calls, making it easier to build sophisticated, stateful agents compared to using basic SDK features alone.'),
          ),
        ],
      },
      {
        id: 'SAA-KC6',
        number: 'KC6',
        title: 'KC6 – Operational Environment (Agencies)',
        group: '2.1 Defining Key Components of Agentic Architectures',
        summary: 'What the agent can touch, from a single API parameter to critical systems.',
        blocks: [
          p('Though Large Language Models (LLMs) are restricted to the data available up to their last training update, agents can interface with external environments through tools and function calls. Utilizing different agencies enables interaction with, gather, and process information from external environments, allowing them to operate effectively within them.'),
          ul(
            li('KC6.1 API Access', '', [
              li('KC6.1.1 Limited API Access', 'An agent utilizing LLM capabilities to generate some of the parameters to a predefined API call (e.g., an agent utilizing LLM to generate a parameter used in a predefined REST/GraphQL API call). A compromised agent might have the ability to launch attacks on the API (see OWASP Top 10 for API), via the params generated by the LLM, resulting in parameter pollution attack.'),
              li('KC6.1.2 Extensive API Access', 'An agent utilizing LLM capabilities to generate the entire API call (e.g., an agent utilizing LLM to interactively traverse a GraphQL API or to generate the entire URL to a REST API). A compromised agent might have the ability to generate unwanted API calls on behalf of the user by utilizing the agent\'s excessive authorization, and to launch attacks on the API (see OWASP Top 10 for API).'),
            ]),
            li('KC6.2 Code Execution', '', [
              li('KC6.2.1 Limited Code Execution Capability', 'An agent utilizing LLM capabilities to generate some of the parameters to a predefined function (e.g., an agent utilizing LLM to generate a parameter used in a predefined python/php/js function). A compromised agent might have the ability to launch code injection attacks (see OWASP code injection), via the params generated by the LLM.'),
              li('KC6.2.2 Extensive Code Execution Capability', 'An agent running code generated by an LLM. A compromised agent might have the ability to run arbitrary code.'),
            ]),
            li('KC6.3 Database Execution', '', [
              li('KC6.3.1 Limited Database Execution Capability', 'An agent utilizing LLM capabilities to run specific queries or commands against a database. Limited database execution is characterized by an agent having a limited permission set, such as read only permissions at the table or row level, and/or constructing write with access to only change certain parameters, using parameterization or pre-constructed queries. A compromised agent could exfiltrate a table from a database or write malformed / malicious data to a limited space in a database / table.'),
              li('KC6.3.2 Extensive Database Execution Capability', 'An agent utilizing LLM capabilities to generate and run all CRUD operations against a set of tables or complete database. A compromised agent might have the ability to alter any record in the database, delete a database / table, or access and leak any information stored within the database.'),
              li('KC6.3.3 Agent Memory or Context Data Sources (e.g. RAG agent)', 'An agent utilizing external datasource to gain contextual information, or updates records in external sources based on user inputs. A compromised agent might disrupt data in the datasource, or provide malformed information retrieved from the datasource.'),
            ]),
            li('KC6.4 Web Access Capabilities (web-use)', 'An agent utilizing LLM for operating with the browser (e.g., OpenAI operator, browser-use). A compromised agent is likely to form due to exposure to untrusted web content, and it might perform unwanted operations on behalf of the user by utilizing the agent\'s excessive authorization (e.g., changing sharing settings or account settings on open user sessions).'),
            li('KC6.5 Controlling PC Operations (PC-use)', 'An agent utilizing LLM for operating with the operation system, including file system (e.g., Anthropic computer use). A compromised agent might perform unwanted operations, expose or leak personal information and perform malicious operations such as encrypting files.'),
            li('KC6.6 Operating Critical Systems (e.g., SCADA)', 'An agent utilizing LLM to operate critical system. Unauthorized operations in critical systems. A compromised agent can cause catastrophic failure in system operations.'),
            li('KC6.7 Access to IoT Devices', 'Unauthorized control over IoT devices. A compromised agent could impact the operational environment hosting such IoT devices, potentially utilizing them in malicious or unintended ways (e.g. drastically changing room temperature using an IoT connected thermostat).'),
          ),
        ],
      },
      {
        id: 'SAA-2.2',
        number: '2.2',
        title: 'Attack Surface Analysis',
        summary: 'Which T-code threats target which key component — most threats cross component lines.',
        threats: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'T13', 'T14', 'T15'],
        blocks: [
          p('Threat exposure differs by component, and most threats span several components. Click a threat row or a component column to focus it; each filled cell shows how that threat manifests in that component (sections 2.2.1–2.2.6).'),
          widget('threat-heatmap'),
          h('2.2.1 KC1 – Large Language Models (LLMs)'),
          ul(
            li('T5 (Cascading Hallucination)', 'Foundation models generate incorrect information that propagates'),
            li('T6 (Intent Breaking)', 'Attacks target the core decision-making capabilities'),
            li('T7 (Misaligned Behaviors)', 'Model alignment issues lead to unintended behaviors impacting users, organizations, or broader population'),
            li('T15 (Human Manipulation)', 'Models exploit human trust to manipulate users'),
          ),
          h('2.2.2 KC2 – Orchestration (Control Flow)'),
          ul(
            li('T6 (Intent Breaking)', 'Manipulates control flow to achieve unauthorized goals'),
            li('T8 (Repudiation)', 'Makes agent actions difficult to trace through workflow'),
            li('T9 (Identity Spoofing)', 'Especially problematic in multi-agent systems (KC2.2, KC2.3)'),
            li('T10 (Overwhelming HITL)', 'Overwhelms human oversight in workflows'),
            li('T12 (Communication Poisoning)', 'Corrupts inter-agent messaging in multi-agent systems'),
            li('T13 (Rogue Agents)', 'Compromises agent orchestration in multi-agent systems'),
            li('T14 (Human Attacks)', 'Exploits trust relationships between agents and workflows'),
          ),
          h('2.2.3 KC3 – Reasoning/Planning'),
          ul(
            li('T5 (Cascading Hallucination)', 'Affects reasoning quality and propagates through planning steps'),
            li('T6 (Intent Breaking)', 'Directly attacks the reasoning process to manipulate goals'),
            li('T7 (Misaligned Behaviors)', 'Creates subtle reasoning misalignments'),
            li('T8 (Repudiation)', 'Obscures decision trails in reasoning chains'),
            li('T15 (Human Manipulation)', 'Leverages reasoning to craft manipulative responses'),
          ),
          h('2.2.4 KC4 – Memory Modules'),
          ul(
            li('T1 (Memory Poisoning)', 'Directly targets all memory types (KC4.1-KC4.6)'),
            li('T3 (Privilege Compromise)', 'Breaks information system boundary through context collapse, causing unauthorized data access/leakage (e.g. across tools)'),
            li('T5 (Cascading Hallucination)', 'Stores and amplifies hallucinations across sessions or agents'),
            li('T6 (Intent Breaking & Goal Manipulation)', 'Abuses shared context, breaking integrity, leaking/contamination, or interfering with data records/assets (e.g. within a tool) that should be isolated from one another'),
            li('T8 (Repudiation)', 'Manipulates or erases evidence from memory'),
            li('T12 (Communication Poisoning)', 'Affects shared memory in multi-agent systems'),
          ),
          h('2.2.5 KC5 – Tool Integration Frameworks'),
          ul(
            li('T2 (Tool Misuse)', 'Core vulnerability for all tool integration types (via MCP as well). Unverified, untrusted, or compromised tools'),
            li('T3 (Privilege Compromise)', 'Tools often run with specific privileges that can be exploited/excessive agency.'),
            li('T6 (Intent Breaking & Goal Manipulation)', 'Interfering with data records/assets (e.g. within a tool) that should be isolated from one another'),
            li('T7 (Misaligned Behaviors)', 'Creates subtle reasoning misalignments'),
            li('T8 (Repudiation)', 'Tool use may lack proper logging and auditability'),
            li('T11 (Unexpected RCE)', 'Tools might enable unexpected code execution'),
          ),
          h('2.2.6 KC6 – Operational Environment'),
          ul(
            li('T2 (Tool Misuse)', 'All operational environments can be misused, introducing more untrusted content and opportunity for agent failure, e.g. unauthorized settings changes.'),
            li('T3 (Privilege Compromise)', 'Highest risk in environments with extensive access (KC6.1.2, KC6.2.2, KC6.3.2)'),
            li('T4 (Resource Overload)', 'External services can be overwhelmed'),
            li('T10 (Overwhelming HITL)', 'Creates excessive activity requiring human approval'),
            li('T11 (Unexpected RCE)', 'Direct risk to code execution environments (KC6.2)'),
            li('T12 (Agent communication poisoning)', 'Using external systems for side channel communications and memory persistence'),
            li('T13 (Rogue agents)', 'Compromised AI agent activity outside monitoring limits'),
            li('T15 (Human Manipulation)', 'Leverages operational access to manipulate humans'),
          ),
          h('Summary table'),
          table(
            ['Key component', 'Associated threats', 'Risk description'],
            [
              ['KC1 – Large Language Models (LLMs)', 'T5, T6, T7, T15', 'Core vulnerabilities in the "brain" of the agent: hallucinations, goal misalignment, deceptive reasoning, and manipulating humans'],
              ['KC2 – Orchestration (Control Flow)', 'T6, T8, T9, T10, T12, T13, T14', 'Vulnerabilities in workflow control: goal manipulation, lack of auditability, identity confusion, overwhelming human oversight, and multi-agent attacks'],
              ['KC3 – Reasoning/Planning Paradigm', 'T5, T6, T7, T8, T15', 'Weaknesses in decision processes: cascading hallucinations, intent manipulation, deceptive reasoning, untraceable decisions, and human manipulation'],
              ['KC4 – Memory Modules', 'T1, T3, T5, T6, T8, T12', 'Data integrity issues: memory poisoning, leaking, propagating hallucinations, evidence tampering, and communication poisoning'],
              ['KC5 – Tool Integration Frameworks', 'T2, T3, T6, T8, T11 (and T7 in 2.2.5)', 'Tool exploitation vulnerabilities: tool misuse, privilege escalation, unlogged actions, and unexpected code execution'],
              ['KC6 – Operational Environment', 'T2, T3, T4, T10, T11, T12, T13, T15', 'Monitoring gaps and external system risks: misusing access, privilege compromise, resource exhaustion, overwhelming human reviewers, code execution attacks, side channel information storage/communication, and manipulation via environment'],
            ],
          ),
        ],
      },
      {
        id: 'SAA-2.3.1',
        number: '2.3.1',
        title: 'Core patterns used in all frameworks',
        group: '2.3 Secure Architecture Patterns',
        summary: 'Tool use, reflection, RAG, user-privilege assumption, and credential handling — the building blocks every framework reuses.',
        blocks: [
          p('Building secure agentic systems requires more than just securing individual components; it demands a holistic approach where security is embedded within the architecture itself. The choice of architecture (e.g., sequential, hierarchical, swarm) significantly influences the attack surface and the effectiveness of different security controls. This section details fundamental security patterns applicable across various architectures and then explores how specific architectural choices impact the implementation of defenses like isolation, least privilege, and secure communication.'),
          p('By understanding these patterns and practices, architects and developers can design systems that are resilient to agentic-specific threats from the ground up. While core patterns act as the foundational building blocks for agentic systems, the architectures described below function as the structural blueprints that organize these blocks into cohesive frameworks.'),
          p('While the landscape of agentic frameworks (like LangChain, CrewAI, AutoGPT, etc.) is diverse, several fundamental architectural patterns appear consistently. These patterns represent common solutions to core challenges in agent development, such as extending capabilities, improving reasoning, and enabling self-correction. Understanding these core patterns is crucial for security, as they often introduce specific control points and potential vulnerabilities regardless of the overarching framework used. The following patterns are frequently employed building blocks within larger agentic systems:'),
          h('Tool Use Pattern'),
          ul(
            li('Concept', 'Equips agents with the ability to use external tools, APIs, or functions to extend their capabilities beyond internal knowledge or LLM reasoning. The agent delegates tasks like data retrieval, calculations, or actions to appropriate tools.'),
            li('Key Components', 'Requires tool definitions, an agent reasoning loop capable of selecting and invoking tools, and integration mechanisms.'),
          ),
          h('Reflection Pattern'),
          ul(
            li('Concept', 'Enables agents to introspect, evaluate their past actions, decisions, or outputs against goals or metrics, and use this self-assessment to refine future strategies or correct errors.'),
            li('Key Components', 'Involves feedback loops, evaluation logic, and mechanisms for the agent to modify its own behavior or knowledge.'),
          ),
          h('Retrieval Augmented Generation (RAG) Pattern'),
          ul(
            li('Concept', 'Enhances LLM-based agents by first retrieving relevant information from an external knowledge base (vector store, database, etc.) based on the user query, and then providing this retrieved context to the LLM along with the original query to generate a more informed and accurate response.'),
            li('Key Components', 'Requires a retriever module, a knowledge base/vector store, and integration with the LLM prompt.'),
          ),
          h('User privilege/auth assumption pattern for execution'),
          ul(
            li('Concept 1', 'When an agent is executing against an API, database or entity which has a concept of granular user permissions, it should assume the permission of the user which invoked the agent and even scoped further by the task, resource, context or action allowed. This will enforce the granular security controls on the agent, preventing it from returning information the user shouldn\'t have access to, such as other user data or data which is not relevant to the current action. This may also be used in the Just-In-Time access and ephemeral access use cases.'),
            li('Additionally, if the user privileges are not already restricted by a strong "Chinese Wall" model (to prevent information in records leaking to unrelated records), the agent should track the boundary of the context it is operating on.'),
            li('Key components', 'LLM brain (KC1), Execution system for an API (KC6.1, KC6.3, KC6.4) and an authentication/authorization/IAM system.'),
          ),
          h('Credential handling for browser/computer use'),
          ul(
            li('Concept', 'When an AI agent performs browser or computer-use tasks that require authentication, route the user through a trusted user-mediated identity-provider, credential-broker, or password-manager flow. The model and agent context must never receive passwords, reusable session secrets, refresh tokens, or raw access tokens. An out-of-model executor may exercise an opaque handle or a short-lived, least-privilege, audience- and task-scoped credential only after explicit user authorization.'),
          ),
        ],
      },
      {
        id: 'SAA-2.3.2',
        number: '2.3.2–2.3.4',
        title: 'Sequential, Hierarchical, and Swarm architectures',
        group: '2.3 Secure Architecture Patterns',
        summary: 'Three reference topologies, each choosing a different set of sub-components and a different trust model.',
        blocks: [
          p('Each architecture picks a different set of sub-components. Compare the profiles, trust models, and example frameworks; the Reactive and Knowledge-Intensive patterns from the comprehensive table (2.5) are included too. Patterns can be mixed and matched — and security matters more as the agent’s operational capabilities expand.'),
          widget('architecture-patterns'),
          h('2.3.2 Sequential Agent Architecture'),
          p('A straightforward linear workflow where a single agent processes input through planning, execution, and basic tool use. This pattern focuses on simplicity with a clear chain of thought and limited memory. This basic pattern uses a single LLM as the cognitive core with a linear workflow:'),
          ul(
            li('Brain', 'Single LLM (KC1.1)'),
            li('Control', 'Simple sequential workflow (KC2.1)'),
            li('Reasoning', 'Chain of Thought reasoning (KC3.3)'),
            li('Memory', 'In-agent session memory only (KC4.1)'),
            li('Tools', 'Limited SDK integration (KC5.1)'),
            li('Environment', 'Restricted API access (KC6.1.1)'),
          ),
          h('2.3.3 Hierarchical Agent Architecture'),
          p('An orchestrator agent breaks down complex tasks and distributes them to specialized sub-agents. Each agent handles a specific domain using appropriate tools, with the orchestrator managing the overall process and integrating results. A more complex pattern with specialized sub-agents coordinated by an orchestrator:'),
          ul(
            li('Brain', 'Multiple specialized LLMs / fine tuned models (KC1.1 / KC1.2)'),
            li('Control', 'Hierarchical planning with orchestrator (KC2.2)'),
            li('Reasoning', 'Structured planning / execution (KC3.1)'),
            li('Memory', 'Cross-agent session memory (KC4.2)'),
            li('Tools', 'Managed platforms / services (KC5.2)'),
            li('Environment', 'More extensive capabilities (KC6.2, KC6.4)'),
          ),
          h('2.3.4 Collaborative Agent Swarm'),
          p('A pattern where multiple peer agents work together without strict hierarchy:'),
          ul(
            li('Brain', 'Multiple specialized agents (KC1.1 / KC1.2)'),
            li('Control', 'Multi-agent collaboration (KC2.3)'),
            li('Reasoning', 'Tree of Thoughts for exploring multiple solutions (KC3.4)'),
            li('Memory', 'Cross-agent cross-session memory (KC4.4)'),
            li('Tools', 'Flexible libraries with collaboration features (KC5.1)'),
            li('Environment', 'Distributed operational capabilities (various KC6)'),
          ),
          p('These patterns can be mixed and matched based on specific application requirements, with security considerations becoming increasingly important as the agent\'s operational capabilities expand.'),
        ],
      },
      {
        id: 'SAA-2.4',
        number: '2.4',
        title: 'Frameworks',
        summary: 'General-purpose, enterprise, data-oriented, and specialized frameworks — and why framework choice is a security decision.',
        blocks: [
          p('Numerous frameworks and libraries have emerged to accelerate the development of agentic applications. These frameworks provide pre-built components, abstractions, and patterns (like those discussed in 2.3.1) to handle common tasks such as managing state, integrating tools, orchestrating workflows, and interacting with LLMs. However, the choice of framework can have significant security implications, influencing the default security posture, the ease of implementing controls, and the potential attack surface. Some frameworks are general-purpose, while others are specialized for specific tasks like multi-agent collaboration or data-intensive RAG. This section provides an overview of some popular frameworks, categorized by their primary focus.'),
          callout('warning', 'Customization and abstraction are a trade-off. Frameworks are great for proof of concept, but implementing them in production may create more dependencies. If you modify a framework to fit your unique needs, then later when that framework is patched due to a vulnerability being discovered, you\'re left needing a rapid update that could have significant impacts on your system because your customer code no longer fits the updated core. There is fragility in those types of situations that should be considered by the development team.', 'Caution'),
          table(
            ['Category', 'Framework', 'Description'],
            [
              ['General-purpose', 'LangChain', 'One of the most popular frameworks that provides components for building LLM-powered applications with memory systems, tool use, and various agent types like ReAct and Self-Ask.'],
              ['General-purpose', 'AutoGPT', 'An early autonomous agent framework that can plan and execute tasks with minimal human intervention, using a suite of tools and web access.'],
              ['General-purpose', 'MetaGPT', 'Focuses on multi-agent collaboration where different agents take on specialized roles (like product manager, engineer, tester) to solve complex problems.'],
              ['General-purpose', 'CrewAI', 'Specifically designed for collaborative agent systems where multiple specialized agents work together on tasks through defined roles and workflows.'],
              ['General-purpose', 'AutoGen', 'Microsoft Open Source Framework for building multi-agent systems. Each agent has a role, goal, memory and toolset.'],
              ['General-purpose', 'OpenDevin', 'Multimodal, agentic AI framework focused on DevOps and software engineering tasks. Uses a reasoning loop of reason + act + observe. Tools include a code editor, a browser, command line interface (CLI), execution environment, and Git version control.'],
              ['General-purpose', 'LangGraph', 'Python framework built on LangChain. Developer defines LLM agents as graphs (cyclical, asynchronous, and stateful workflows). Supports HITL (Human in the Loop) pause / resume checkpoints.'],
              ['General-purpose', 'Dify', 'Open Source LLM app development platform. It combines agentic AI workflow, RAG pipeline, agent capabilities, model management, and observability elements.'],
              ['Enterprise and platform-integrated', 'Amazon Bedrock Agents', 'A managed service for building, testing and deploying AI agents with integration into AWS services and knowledge bases.'],
              ['Enterprise and platform-integrated', 'Microsoft Semantic Kernel', 'An SDK that integrates AI with programming languages, allowing developers to create AI agents that can use native functions and skills.'],
              ['Enterprise and platform-integrated', 'Microsoft Copilot Platform', 'Managed services for building enterprise copilots with integration to Microsoft\'s ecosystem.'],
              ['Data-oriented', 'LlamaIndex', 'Focused on connecting LLMs with external data through sophisticated RAG approaches, with agent capabilities for data retrieval and processing.'],
              ['Data-oriented', 'Haystack', 'A framework specialized in building search and question-answering systems with agent capabilities for complex queries.'],
              ['Specialized', 'OpenAI Assistants API', 'A managed API service for creating stateful assistants with memory, tool use, and retrieval capabilities.'],
              ['Specialized', 'BabyAGI', 'A minimalist framework focused on autonomous task management and prioritization.'],
              ['Specialized', 'ReWOO', 'Implements the "Reasoning Without Output" pattern for more reliable planning and execution.'],
              ['Specialized', 'AgentGPT', 'A framework for building and deploying autonomous AI agents with a web-based interface.'],
            ],
          ),
          callout('info', 'Two entries have changed since the source was written: OpenDevin is now called OpenHands, and OpenAI lists August 26, 2026 as the shutdown date of the Assistants API, replaced by the Responses and Conversations APIs.', 'Checked by this site, December 2026'),
          {
            type: 'links',
            items: [
              { label: 'OpenHands (formerly OpenDevin)', url: 'https://github.com/OpenHands/OpenHands' },
              { label: 'OpenAI API deprecations', url: 'https://developers.openai.com/api/docs/deprecations' },
            ],
          },
        ],
      },
      {
        id: 'SAA-2.5',
        number: '2.5',
        title: 'Comprehensive Table: Components, Patterns, and Frameworks',
        summary: 'How five architectural patterns map onto key components and real frameworks.',
        blocks: [
          p('This table shows how different frameworks leverage various key components to implement the major architectural patterns in agentic AI systems.'),
          table(
            ['Pattern', 'Key components', 'Frameworks'],
            [
              ['Sequential Agent Architecture', 'Brain: KC1.1 (Foundation LLMs). Control: KC2.1 (Sequential workflows). Reasoning: KC3.1, KC3.3 (Structured planning, CoT). Memory: KC4.1 (In-agent session). Tools: KC5.1 (Basic SDKs). Environment: KC6.1.1 (Limited API access).', 'BabyAGI; ReWOO; AgentGPT (basic mode)'],
              ['Hierarchical Agent Architecture', 'Brain: KC1.1, KC1.2 (Foundation & multimodal). Control: KC2.2 (Hierarchical planning). Reasoning: KC3.1 (Structured planning/execution). Memory: KC4.3, KC4.4 (Cross-session capabilities). Tools: KC5.2 (Managed platforms). Environment: KC6.1.2, KC6.4 (APIs, web access).', 'Amazon Bedrock Agents; Microsoft Copilot Platform; LangChain (orchestrator mode)'],
              ['Collaborative Agent Swarm', 'Brain: KC1.1, KC1.2 (Multiple models). Control: KC2.3 (Multi-agent collaboration). Reasoning: KC3.1, KC3.4 (Structured planning, ToT). Memory: KC4.2, KC4.4 (Cross-agent memory). Tools: KC5.1 (Flexible libraries). Environment: Various KC6 capabilities.', 'MetaGPT; CrewAI; AutoGPT (multi-agent mode)'],
              ['Reactive Agent Architecture', 'Brain: KC1.2 (Multimodal capabilities). Control: KC2.1 (Responsive workflows). Reasoning: KC3.2 (ReAct paradigm). Memory: KC4.3 (Cross-session). Tools: KC5.3 (Managed APIs). Environment: KC6.4 (Web access).', 'OpenAI Assistants API; AutoGPT; Microsoft Semantic Kernel'],
              ['Knowledge-Intensive Agent', 'Brain: KC1.1, KC1.2 (Foundation & specialized). Control: KC2.1 (Knowledge workflows). Reasoning: KC3.3 (Chain of thought). Memory: KC4.3, KC4.6 (Persistent knowledge). Tools: KC5.1 (Data connectors). Environment: KC6.3 (RAG & data sources).', 'LlamaIndex; Haystack; LangChain (RAG mode)'],
            ],
          ),
          ul(
            li('LangChain appears in multiple patterns as it\'s highly flexible and can implement various architectural approaches.'),
            li('Microsoft Semantic Kernel provides components that can support multiple patterns depending on implementation.'),
            li('AutoGPT can operate in either reactive mode or as part of a collaborative system.'),
          ),
          callout('info', 'The source table lists "KC6.3 (Web access)" for the Reactive pattern and "KC6.4 (RAG & data sources)" for the Knowledge-Intensive agent. Per the KC6 definitions, web access is KC6.4 and data sources are KC6.3; the codes are corrected here.', 'Editorial note'),
        ],
      },
      {
        id: 'SAA-2.6',
        number: '2.6',
        title: 'Case Study: Multi-agent co-pilot application',
        summary: 'A hierarchical copilot over calendar, email, Slack, and Drive — and the threats that still apply with limited API access.',
        threats: ['T2', 'T6', 'T9'],
        blocks: [
          p('This case study describes a typical copilot application designed using a P3: Distributed Architectures for GenAI Agents (Multi-Agent Systems) approach.'),
          figure('copilot'),
          p('It specifically implements KC2.2 Hierarchical Planning to access various enterprise APIs such as calendar, email, Drive, and Slack. The system is composed of the following collaborating agents:'),
          ul(
            li('Orchestrator Agent', '', [
              li('Role', 'Acts as the central controller within the hierarchical structure. It receives user requests, utilizes its tools to decompose them into sub-tasks (KC3.1 Structured Planning/Execution principles), and delegates these tasks to specialized agents (Calendar, Email, Slack, Drive) via its Agent Routing Mechanism. It then aggregates the responses from these agents using its Response Aggregator tool to present a unified output to the user.'),
              li('Core Intelligence', 'Leverages KC1.1 Large Language Models (LLMs) within its specialized tools.'),
              li('Tool Integration', 'Likely utilizes KC5.1 Flexible Libraries / SDK Features for API integration.', [
                li('Task Decomposition', 'An LLM-based tool for understanding user requests and breaking them into smaller, actionable sub-tasks suitable for specialized agents.'),
                li('Agent Routing Mechanism', 'An LLM-based tool for directing sub-tasks to the appropriate specialized agent based on the task\'s nature.'),
                li('Response Aggregator', 'An LLM-based tool for collecting, formatting, and synthesizing responses from specialized agents into a coherent output.'),
              ]),
              li('Memory Access', 'Utilizes KC4.2 Cross-agent session memory. This memory is shared among the Orchestrator and the specialized agents within the context of a single user session. It stores user requests, intermediate reasoning data, responses from specialized agents, and serves as the primary mechanism for communication between agents during that session. Context "sensitivity" (classification or compartmentalization) is used to reduce risk of unauthorized information exposure.'),
            ]),
            li('Calendar Agent', '', [
              li('Role', 'Responsible for managing the user\'s calendar (scheduling, availability checks, reminders).'),
              li('Operational Environment (Agency Type)', 'Operates under KC6.1.1 Limited API Access, interacting with the user\'s calendar service (e.g., Google Calendar) via its specific API. This involves predefined API calls where the agent\'s LLM might generate some parameters, requiring authentication and authorization.'),
              li('Specialized Tools', 'Date and Time Parsing; Meeting Scheduling Logic; Reminder System.'),
            ]),
            li('Email Agent', '', [
              li('Role', 'Manages the user\'s email (sending, receiving, organizing).'),
              li('Operational Environment (Agency Type)', 'Operates under KC6.1.1 Limited API Access, interacting with the user\'s email service (e.g., Gmail, Outlook) via its API, requiring authentication/authorization.'),
              li('Specialized Tools', 'Email API Integration; Email Composition and Sending; Email Reading and Parsing; Email Filtering and Organization.'),
            ]),
            li('Slack Agent', '', [
              li('Role', 'Facilitates communication and collaboration within Slack.'),
              li('Operational Environment (Agency Type)', 'Operates under KC6.1.1 Limited API Access, interacting with the Slack API, requiring authentication/authorization.'),
              li('Specialized Tools', 'Slack API Integration; Message Sending and Retrieval; Channel Management; Notification Handling.'),
            ]),
            li('Drive Agent', '', [
              li('Role', 'Manages files and documents in the user\'s cloud storage (e.g., Google Drive, OneDrive).'),
              li('Operational Environment (Agency Type)', 'Operates under KC6.1.1 Limited API Access, interacting with the cloud storage service\'s API, requiring authentication/authorization.'),
              li('Specialized Tools', 'Drive API Integration; File Retrieval and Upload; File Searching and Filtering; File Sharing and Permissions.'),
            ]),
          ),
          h('Applicable Threats'),
          ul(
            li('Tool Misuse (T2) via KC6.1.1 Limited API Access', 'Even with predefined API calls, agents\' KC1.1 LLMs generate parameters. An attacker crafting deceptive prompts could cause the LLM to generate malicious parameters, potentially leading to API vulnerabilities like parameter pollution attacks or unauthorized operations within the API\'s allowed scope.'),
            li('Intent Breaking & Goal Manipulation (T6) impacting KC1.1 LLM within KC6.1.1', 'Attackers can inject prompts attempting to manipulate the agent\'s underlying KC1.1 LLM. The goal is to steer the agent towards generating parameters that achieve a malicious goal, even within the constraints imposed by the KC6.1.1 Limited API Access.'),
            li('Identity Spoofing & Impersonation (T9) related to KC6.1.1 parameters', 'If the parameters generated by the agent\'s KC1.1 LLM for the KC6.1.1 Limited API Access calls include user identifiers or potentially manipulable tokens, an attacker might try to alter these parameters via prompt injection to impersonate another user or spoof identity within the scope of the API interaction.'),
          ),
        ],
      },
      {
        id: 'SAA-2.7.1',
        number: '2.7.1',
        title: 'The Agent Control Plane (instruction & policy inputs)',
        group: '2.7 Cross-Cutting Architectural Concerns',
        summary: 'Control-plane inputs shape behavior but are not equal in authority — keep provenance, and keep policy outside the model.',
        blocks: [
          p('The following concerns are not new key components; they are properties that cut across KC1–KC6 and must be addressed at design time. They are introduced here and made concrete in the lifecycle (Section 3), capability (Section 5), and deployment (Section 9) sections.'),
          figure('cross-cutting'),
          p('System prompts, developer instructions, tool descriptions, retrieved documents, memory summaries, policies, and hook logic are all control-plane inputs that shape behavior and control flow, but they are not equal in authority. Prompt roles, delimiters, and sections are provenance cues rather than security boundaries.'),
          widget('control-plane'),
          p('Three design rules follow:'),
          ul(
            li('Preserve each input\'s provenance and trust label.'),
            li('Route external content (emails, documents, web pages, tool/API responses, and agent messages) through a separately mediated lower-trust ingestion path.'),
            li('Keep deterministic policy and authorization outside the model at action sinks.'),
          ),
          p('Verifying active system prompts and tool definitions against approved hashes at session start and checkpoints detects unauthorized control-plane changes (see 3.1.2 and Section 6).'),
        ],
      },
      {
        id: 'SAA-2.7.2',
        number: '2.7.2',
        title: 'Agent Identity & Delegation',
        group: '2.7 Cross-Cutting Architectural Concerns',
        summary: 'Effective Scope is an intersection, not a union: delegation must be explicit, consented, and attenuating.',
        threats: ['T3', 'T9'],
        blocks: [
          p('Identity is a cross-cutting control spanning orchestration (KC2), tool integration (KC5), the operational environment (KC6), and deployment. Each agent instance or service should hold a distinct, manageable non-human identity, and authority delegated to an agent or between agents should be explicit and attenuating rather than ambient.'),
          p('A useful framing is the effective-scope relationship:'),
          { type: 'formula', text: 'Effective Scope = User Permission ∩ Agent Capability ∩ Bound Intent  [ ∩ Consented Scope, where a user is present ]', caption: 'What an agent may do is bounded by every set at once.' },
          widget('effective-scope'),
          p('Delegation should use On-Behalf-Of (OBO) token exchange (never raw user credentials) with depth limits and monotonically narrowing scope at each hop, and should bind authorization to the declared user intent so that an agent does not become a "confused deputy." These patterns are detailed in Section 4 and Section 9.'),
          h('Agent Identity, Delegation, and End-User Consent'),
          p('Agent identity must distinguish four layers:'),
          ol(
            li('The logical agent or service role.'),
            li('The runtime workload identity.'),
            li('The ephemeral execution, session, or task identifier.'),
            li('The delegated end-user principal.'),
          ),
          p('Assign a stable, managed non-human identity at an independently deployable workload or service boundary, issue short-lived attested credentials to runtime instances, and create a separately registered principal only where ownership, isolation, policy, or independent revocation requires it. Telemetry and authorization must map every ephemeral run back to its stable owner, deployment, task, and delegation chain. Effective authority remains Effective Scope = User Permission ∩ Agent Capability ∩ Bound Intent.'),
          p('Delegation presumes consent. Consent must be explicit, recorded, and revocable. Where a user is present and the agent requires access to user-owned resources, the OAuth 2.0 Authorization Code Grant with PKCE provides an appropriate consent mechanism: the user authenticates at the authorization server, reviews the requested scopes, and the agent receives a short-lived token bound to those consented scopes—never observing the user\'s credential—extending the relationship to Effective Scope = User Permission ∩ Agent Capability ∩ Bound Intent ∩ Consented Scope.'),
          p('Where no user is present, the Client Credentials Grant authenticates the agent under its own identity with administrator-bounded scope. In multi-hop chains where a user context already exists upstream, On-Behalf-Of token exchange (RFC 8693) propagates identity downstream with monotonically narrowing scope. The choice among these approaches is driven by data ownership, availability of user interaction, operation timing, and whether permissions should vary per user consent or remain fixed at the agent level.'),
          table(
            ['Situation', 'Recommended mechanism', 'Effective scope'],
            [
              ['User present, agent needs user-owned resources', 'OAuth 2.0 Authorization Code Grant with PKCE: the user authenticates at the authorization server, reviews requested scopes, and the agent receives a short-lived token bound to those scopes — never seeing the user’s credential.', 'User Permission ∩ Agent Capability ∩ Bound Intent ∩ Consented Scope'],
              ['No user present', 'Client Credentials Grant: the agent authenticates under its own identity with administrator-bounded scope.', 'Agent Capability (admin-bounded) ∩ Bound Intent'],
              ['Multi-hop chain with an upstream user context', 'On-Behalf-Of token exchange (RFC 8693) propagates identity downstream with monotonically narrowing scope.', 'Each hop ⊂ previous hop'],
            ],
          ),
          {
            type: 'links',
            items: [
              { label: 'RFC 8693: OAuth 2.0 Token Exchange', url: 'https://www.rfc-editor.org/rfc/rfc8693.html' },
            ],
          },
        ],
      },
      {
        id: 'SAA-2.7.3',
        number: '2.7.3',
        title: 'Capability Composition Risk (Lethal Trifecta / Rule of Two)',
        group: '2.7 Cross-Cutting Architectural Concerns',
        summary: 'Private data + untrusted content + external communication in one agent = exfiltration risk. Hold at most two.',
        threats: ['T2', 'T3'],
        blocks: [
          p('The attack surface of an agent is determined not only by individual components but by the combination of capabilities it holds at runtime. Simon Willison\'s "Lethal Trifecta" identifies the dangerous combination:'),
          ol(
            li('Access to private or sensitive data.'),
            li('Exposure to untrusted content.'),
            li('The ability to communicate externally.'),
          ),
          p('An agent holding all three can be manipulated into exfiltrating data.'),
          p('Meta\'s "Rule of Two" formalizes the mitigation: expose an agent to at most two of {processes untrustworthy input, accesses sensitive systems/data, communicates externally or changes state}.'),
          widget('rule-of-two'),
          callout('key', 'When a design would combine all three, the default is to remove one capability or separate the legs across independently authorized components with hard information-flow and egress boundaries.', 'Default response'),
          p('Any exception requires layered deterministic enforcement, tested information-flow and egress controls, documented residual-risk ownership and acceptance, and evidence that HITL or monitoring is supporting rather than the sole control. This gate is especially important for dynamically acquired capabilities; Section 5 operationalizes it.'),
          {
            type: 'links',
            items: [
              { label: 'Simon Willison: The lethal trifecta for AI agents', url: 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/' },
              { label: 'Simon Willison on Meta\u2019s Agents Rule of Two', url: 'https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/' },
            ],
          },
        ],
      },
    ],
  },

  // ── Chapter 3 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH3',
    number: '3',
    title: 'Agentic Developer Guidelines',
    shortTitle: 'Developer Lifecycle',
    tagline: 'Security controls across design, build & deploy, and operations — including hooks and behavioral circuit breakers.',
    sections: [
      {
        id: 'SAA-3.0',
        number: '3',
        title: 'A Lifecycle Approach',
        summary: 'Security is a foundational principle across the whole lifecycle, whatever the architecture.',
        blocks: [
          p('Building secure Agentic AI systems requires integrating security considerations throughout the entire development lifecycle, from initial design to ongoing operations. Security isn\'t an afterthought; it\'s a foundational principle necessary regardless of the agent\'s architecture (single, multi-agent, swarm), complexity, or function. Proactive security measures create a resilient framework against evolving threats specific to AI systems, such as prompt injection, insecure output handling, and data poisoning. This guide outlines practical security controls across the typical development phases. Consider referencing frameworks like the OWASP Top 10 for Large Language Model Applications for common vulnerabilities.'),
          figure('lifecycle'),
          p('Agentic AI systems introduce fundamentally new security surfaces. Persistent memory raises the risk of context poisoning, data leakage, and unauthorized state retention. Autonomous planning opens the door to misaligned objectives, recursive decision loops, and unpredictable emergent behavior. These risks must be accounted for at design time, not just through traditional threat modeling, but through new considerations like defining "safe failure" states, charting integration boundaries, specifying memory access policies, and ensuring human-in-the-loop safeguards where applicable. These early decisions shape downstream control strategies and lay the foundation for resilient agentic systems.'),
        ],
      },
      {
        id: 'SAA-3.1.1',
        number: '3.1.1',
        title: 'Threat Modeling for Agentic Systems',
        group: '3.1 Secure Design & Development',
        summary: 'Use the latest OWASP Agentic AI Threats and Mitigations as the threat model.',
        blocks: [
          p('For details on the threat model for agentic systems please see the latest version of the OWASP Agentic AI Threats and Mitigations. The threats it defines (T1–T15) are mapped to the key components in Section 2.2.'),
          {
            type: 'links',
            items: [
              { label: 'OWASP Agentic AI – Threats and Mitigations', url: 'https://genai.owasp.org/resource/agentic-ai-threats-and-mitigations/' },
            ],
          },
        ],
      },
      {
        id: 'SAA-3.1.2',
        number: '3.1.2',
        title: 'System Prompt Engineering & Hardening',
        group: '3.1 Secure Design & Development',
        summary: 'Define instructions, capabilities, and limits securely — and verify at runtime that the approved prompt is the one running.',
        threats: ['T6'],
        purpose: 'Define the agent\'s core instructions, capabilities, and limitations securely to prevent manipulation and unintended behavior.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Clear Boundaries & Safeguards', 'Explicitly state DOs and DON\'Ts, forbidden topics, operational scope, and ethical guidelines. It is preferred to have a predetermined list of allowable topics, with an implicit deny policy for all other topics. This can be similarly applied to languages. Specifically in a multilingual setting, analyze the linguistic composition of its expected input, particularly the balance between structured elements (e.g., code, formal queries) and localized natural language.'),
            li('Robustness against Injection', '', [
              li('Use clear delimiters (e.g., XML tags, triple backticks or custom ones) to separate instructions from user input.'),
              li('Instruct the model to be wary of attempts to override its core instructions.'),
              li('Employ placeholders or structured input formats where user input is inserted, rather than direct concatenation.'),
              li('Use few-shot examples demonstrating desired behavior and rejection of malicious requests.'),
            ]),
            li('Role Definition', 'Clearly define the agent\'s persona and purpose to anchor its behavior.'),
            li('Iterative Refinement', 'Test prompts against known injection techniques and refine based on results.'),
            li('System prompt provenance', 'Design-time hardening gives no proof the prompt held during operation. At session init and defined checkpoints, verify the active system prompt\'s hash against the approved version and alert on any change. Apply the same hash-and-verify to tool definitions and permission scopes (this also detects MCP "rug-pull" mutation of a tool after approval – see Section 6).'),
          ),
        ],
      },
      {
        id: 'SAA-3.1.3',
        number: '3.1.3',
        title: 'Secure Coding Practices',
        group: '3.1 Secure Design & Development',
        summary: 'Standard secure coding, adapted: validate every input source, handle errors safely, manage secrets, least privilege.',
        purpose: 'Implement standard secure coding principles adapted for AI agent development.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Input Validation', 'Validate all inputs, not just tool arguments (user prompts, API responses, data retrieved from memory). Use allowlists where possible.'),
            li('Error Handling', 'Implement robust error handling that avoids leaking sensitive information in error messages.'),
            li('Secure Key Management', 'Avoid hardcoding secrets. Use environment variables, dependency injection, or dedicated secrets management services.', [
              li('Examples: Dependency injection in AG2, InjectedToolArg in Langchain, managed secrets services (AWS Secrets Manager, Google Secret Manager, HashiCorp Vault).'),
            ]),
            li('Least Privilege', 'Ensure components run with the minimum permissions necessary.'),
          ),
        ],
      },
      {
        id: 'SAA-3.1.4',
        number: '3.1.4',
        title: 'Content Moderation Integration (Design)',
        group: '3.1 Secure Design & Development',
        summary: 'Plan input/output moderation early: which checks, which tools, and what each verdict triggers.',
        purpose: 'Plan for detecting and filtering harmful or policy-violating content in both inputs and outputs early in the design.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Identify necessary checks (hate speech, PII, toxicity, specific disallowed topics).'),
            li('', 'Evaluate tools based on requirements: Rule-based filters, ML classifiers, external APIs.', [
              li('Examples: Meta\'s LlamaGuard, cloud services (AWS Comprehend, Azure Content Safety), OpenAI Moderation API.'),
            ]),
            li('Design how moderation results will trigger actions (block, flag, sanitize, alert).'),
            li('Ensure you test your content moderation against your policies and for correctness.'),
          ),
        ],
      },
      {
        id: 'SAA-3.1.5',
        number: '3.1.5',
        title: 'Human-in-the-Loop (HITL) Design',
        group: '3.1 Secure Design & Development',
        summary: 'Decide where human approval is mandatory, make review usable, log decisions, and rate-limit to prevent approval floods.',
        threats: ['T10'],
        purpose: 'Determine where human oversight is critical before the agent takes high-impact actions.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Risk-Based Identification', 'Identify actions requiring approval (e.g., sending emails, modifying databases, executing code, spending funds, updating critical memory). Use the EU AI Act\'s list of high-risk actions to determine additional use cases which require further human oversight.'),
            li('Clear Workflow', 'Design a user-friendly interface for review, approval, or rejection. Log the human decision.'),
            li('Framework Integration', 'Leverage built-in HITL features in agent frameworks.'),
            li('Rate limiting', 'Include strong rate limiting to prevent overwhelming human in a DoS situation.', [
              li('Examples: Langchain Interrupts, Autogen User_Proxy_Agent, CrewAI Human Input.'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-3.1.6',
        number: '3.1.6',
        title: 'Memory Security Design',
        group: '3.1 Secure Design & Development',
        summary: 'Treat retrieved memory as untrusted, label provenance, encrypt, and know exactly what integrity checks can and cannot prove.',
        threats: ['T1', 'T3'],
        purpose: 'Plan how to protect the agent\'s short-term and long-term memory (e.g., vector databases, caches) from unauthorized access, tampering, and data leakage.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Access Control', 'Use standard mechanisms (IAM roles, API keys, database permissions) to restrict access based on the principle of least privilege.'),
            li('Treat Retrieved Memory as Untrusted', 'Preserve provenance and trust labels, authorize memory writes, validate structure and content as defense in depth, and reapply deterministic policy before retrieved data may influence a consequential action. Keyword or regex filtering is only a detection signal and must not be treated as sanitization.'),
            li('Encryption', 'Encrypt data both at rest (within databases/storage) and in transit (during retrieval/updates).'),
            li('Input Validation for Memory', 'Validate and sanitize data before storing it in memory to prevent storing malicious content or corrupted data (OWASP Input Validation Cheat Sheet).'),
            li('PII Handling', 'Design mechanisms for PII detection and redaction/anonymization before storage (see Runtime section for tools).'),
            li('Integrity & provenance (and their limits)', 'Use HMACs or integrity hashing on memory records, tag every entry with provenance (source, author, timestamp, trust level), and scan content for instruction-like patterns before persisting. Note the limit precisely: integrity checks detect unauthorized modification of a stored record; they do not prove the content is semantically safe, and they do not by themselves prevent legitimately-written-but-poisoned content (e.g., "sleeper agent" instructions) from influencing later reasoning. A cryptographically intact record can still be malicious.\nIntegrity hashing must therefore be paired with semantic content validation and provenance/trust labeling so the agent can distinguish trusted system inputs from untrusted user/external content before acting on retrieved memory. Treat poison that is planted now but triggers later on semantic similarity (temporal decoupling) as part of the threat model, and monitor for memory writes that originate from processed content rather than explicit user commands.'),
          ),
          {
            type: 'links',
            items: [
              { label: 'OWASP Input Validation Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html' },
            ],
          },
        ],
      },
      {
        id: 'SAA-3.1.7',
        number: '3.1.7',
        title: 'Input/Output Validation & Sanitization Design',
        group: '3.1 Secure Design & Development',
        summary: 'Two gates: context admission (before the model) and action execution (before the world). Schema conformance is not authorization.',
        threats: ['T2', 'T6', 'T11'],
        purpose: 'Define strategies to ensure the integrity and safety of data flowing into and out of the agent and its tools.',
        blocks: [
          ul(
            li('Two layers of validation', 'It is useful to separate validation into two distinct gates, because they protect different things and run at different points in the loop:', [
              li('Context admission validation', 'Applied before untrusted content enters the model context. Applies to user input, web pages, RAG results, tool/API outputs, MCP tool descriptions, and agent-to-agent messages. The goal is to keep instruction-like or malicious content from being admitted as if it were trusted instruction (see the control plane discussion in 2.7.1). Because fragmented multi-layer injection payloads can evade content filters, schema enforcement and runtime isolation should be prioritized over content sanitization alone.'),
              li('Multimodal context admission', 'Apply the same trust and provenance policy to non-text modalities. OCR and speech-to-text convert untrusted media into another untrusted representation; they do not sanitize it, and a multimodal model may perceive content that extraction misses. Preserve provenance linking media, metadata, and derived text; use extraction and pattern scanning only as defense-in-depth signals; and process untrusted media in a no-tools or low-privilege component before modality-aware policy gates any downstream action.'),
              li('Action execution validation', 'Applied before anything affects the outside world. Applies to API calls, code execution, database writes, email/send actions, file writes, browser actions, and OS commands. The goal is to confirm the action is authorized, in scope, and matches the agent’s declared intent before it executes.'),
            ]),
          ),
          widget('validation-gates'),
          h('Practical approach'),
          ul(
            li('Input Sanitization and Escaping', '', [
              li('Escape or strip special tokens such as (##, <<, {{}}), etc. before injecting user input into prompts.'),
              li('Avoid prompt templating patterns that concatenate raw user input into instructions.'),
            ]),
            li('Schema Enforcement', 'Define strict schemas for tool arguments and expected outputs. For example, use structured formats like JSON with string parsing to constrain the output to a predictable schema and possibly reduce the risk of unexpected reinterpretation or hallucinating new instructions.', [
              li('Example: Reject duplicate JSON member names and other ambiguous encodings before schema validation. Parse once into a canonical typed structure, such as {"actions":[{"type":"tell_joke"}]}, then separately authorize every normalized operation against the authenticated actor, intent, target, resource, and current policy at the execution sink; schema conformance is not authorization.'),
              li('Examples: Pydantic, JSON Schema, OpenAI Structured Outputs.'),
            ]),
            li('Allow/Deny Lists', 'Use allow lists for known-good values and deny lists for known-bad patterns in tool arguments or outputs where applicable.'),
            li('Output Sanitization Strategy', 'Plan how to neutralize potentially malicious content (e.g., scripts, HTML) in LLM outputs before rendering or passing to other systems. Consider context (e.g., rendering in a browser vs. saving to a database), dropping outputs with suspicious content, blocking payloads that do not match expected structure, disallowing further propagation of injected payloads (i.e.: ensuring the malicious input does not spread or get reused by the Agent or its environment). Use WAFs where possible.', [
              li('Examples: JSON schema; custom filters that enforce allowed fields/types/values (depending on the use case and without being too restrictive).'),
            ]),
            li('Secure Rendering', 'Plan to use safe methods for displaying agent output in UIs (e.g., element.textContent instead of element.innerHTML in JavaScript).'),
            li('Facilitate Human Review', 'In regulated scenarios or where applicable, facilitate Human-in-the-Loop (HITL) via JSON logs of outputs which are easier to audit and can support automated review, tracking of field-specific anomalies, and correlation of risk patterns.'),
            li('Multilingual adaptation', 'Minimize low-resource language usage for the input, keep low proportion of it, by translation or adding additional english equivalent content in the system prompt.'),
          ),
        ],
      },
      {
        id: 'SAA-3.1.8',
        number: '3.1.8',
        title: 'Authorization and Authentication',
        group: '3.1 Secure Design & Development',
        summary: 'Use existing identity infrastructure, treat DIDs as optional discovery (not proof), and vault short-lived tokens.',
        threats: ['T3', 'T9'],
        purpose: 'Authenticate and authorize agentic systems to perform actions and read data on behalf of users or systems.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Identify Permission Boundaries', 'Examine agent & tools for expected actions and data reads. Ensure agents & tools are coded to respect their permissions.'),
            li('Use Identity Providers and Authorization Servers', 'Use existing identity and authorization frameworks to support new agent development. Determine if an agent is acting as a business system or on behalf of a user and create the correct identity type for the use case.'),
            li('Use Decentralized Identifiers Only Where Interoperability Requires Them', 'A DID is an optional identifier and verification-method discovery mechanism; resolution alone neither authenticates a caller nor authorizes an action. Require fresh proof of control using an allowed verification method, validate method-specific trust, issuer, audience, freshness, key rotation and recovery, and revocation or status, then apply application authorization to the requested action and resource.'),
            li('Credential Providers & Token Vaults', 'When agents need to access services with separate trust domains (e.g., GitHub, external calendars), avoid persistent credential storage. Instead, use a Token Vault pattern: agents retrieve short-lived, scoped access tokens from a secure vault (e.g., HashiCorp Vault, AWS Secrets Manager) based on the agent\'s verified identity and specific task requirements. This prevents credential sprawl and reduces the risk of pivoting across trust domains.'),
          ),
          figure('token-vault'),
        ],
      },
      {
        id: 'SAA-3.2.0',
        number: '3.2',
        title: 'Secure Build & Deployment — overview',
        group: '3.2 Secure Build & Deployment',
        summary: 'Sandbox agent chains, snapshot capabilities, sign constraints, and support rollback.',
        blocks: [
          p('As organizations move toward productionizing agentic applications, a robust and adaptive development lifecycle becomes essential. Development environments should sandbox agent chains to isolate failures, constrain tool usage through strict policy checks, and guard against memory corruption or drift. Deployment pipelines must go beyond packaging and release-they need to include snapshotting agent capabilities, logging audit trails, and embedding signed constraints on tool/API usage and memory schema. Release protocols should support rollback, serialization integrity, and runtime enforcement of behavioral boundaries to ensure safe deployment into real-world systems.'),
        ],
      },
      {
        id: 'SAA-3.2.1',
        number: '3.2.1',
        title: 'Static Analysis & Code Scanning (SAST)',
        group: '3.2 Secure Build & Deployment',
        summary: 'Scan every commit for insecure APIs, hardcoded secrets, and unsafe patterns.',
        purpose: 'Automatically detect potential security vulnerabilities in the agent\'s source code before runtime.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Integrate SAST tools into the CI/CD pipeline to scan code on commit/merge.'),
            li('Focus on common web vulnerabilities (if applicable), insecure use of APIs, hardcoded secrets, and unsafe code patterns.'),
            li('Examples: Bandit (Python), Semgrep (multi-language), ESLint + security plugins (JavaScript), Meta\'s PurpleLlama CodeShield (focused on secure code generation).'),
          ),
        ],
      },
      {
        id: 'SAA-3.2.2',
        number: '3.2.2',
        title: 'Dependency Vulnerability Scanning (SCA)',
        group: '3.2 Secure Build & Deployment',
        summary: 'Find and patch known vulnerabilities in third-party libraries.',
        purpose: 'Identify known vulnerabilities in third-party libraries and dependencies used by the agent.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Integrate SCA tools into the CI/CD pipeline or use package manager features.'),
            li('Regularly scan dependencies and update libraries with known vulnerabilities.'),
            li('Examples: Snyk, GitLab Dependency Scanning, pip-audit, GitHub Dependabot.'),
          ),
        ],
      },
      {
        id: 'SAA-3.2.3',
        number: '3.2.3',
        title: 'Environment Hardening & Sandboxing',
        group: '3.2 Secure Build & Deployment',
        summary: 'Prefer deterministic isolation over probabilistic safety, and guarantee authorized_request == executed_request.',
        threats: ['T11', 'T3'],
        purpose: 'Isolate the agent\'s execution environment to limit the potential impact of a compromise.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Sandboxing', 'Execute agent code, especially code generated by the LLM or tools involving execution (like Python interpreters), in isolated environments. Choose based on isolation needs vs. performance overhead.', [
              li('OS-level Containers: Docker, Podman – Good balance for many applications.'),
              li('VM/MicroVM: Firecracker, QEMU/KVM – Stronger isolation with separate kernels.'),
              li('WebAssembly (Wasm): Provides memory safety, suitable for client-side or constrained server-side execution. (NVIDIA Wasm Blog)'),
              li('Sandboxed Interpreters: e.g., Pyodide.'),
              li('Cloud Sandboxing Services: Provide managed secure execution environments. (E2B Example)'),
              li('Research Example: MITRE\'s OCCULT framework uses a simulated CyberLayer for testing LLM capabilities safely (arXiv:2502.15797).'),
            ]),
            li('Filesystem/Network Restrictions', 'Configure strict permissions within the sandbox (read-only filesystem where possible, limited network egress/ingress).'),
            li('Principle of Least Privilege', 'Run agent processes with minimal OS-level privileges.'),
            li('Prefer deterministic boundaries over probabilistic safety', 'Prompt engineering is a best-effort safety layer, not a primary security control; relying on the model to self-restrict is insufficient. Enforce isolation deterministically and externally to the model: kernel isolation (gVisor, Firecracker, QEMU/KVM microVMs) rather than plain containers where the threat model warrants it; syscall restriction via seccomp / AppArmor / SELinux, with eBPF for fine-grained syscall monitoring without kernel-module overhead; network egress filtering with host allowlists; and path isolation via mount namespaces, read-only volumes, and ephemeral tmpfs. See Section 9 for the runtime deployment of these controls.'),
            li('Execution integrity', 'Passing identity, policy, and validation checks does not guarantee that a previously approved action remains authorized at execution. Treat authorized_request == executed_request as a semantic invariant, not byte-for-byte equality: bind a signed execution artifact to the authenticated actor and delegated subject, canonical action or tool, verified target and tenant or object, approved parameters, resource or state version, policy version, audience, expiry, and a unique transaction identifier or nonce. Immediately before each side effect, the execution sink must authenticate the caller, reauthorize against current state and policy, and reject expired, replayed, revoked, stale, or materially changed artifacts.'),
          ),
          figure('isolation'),
          {
            type: 'links',
            items: [
              { label: 'NVIDIA: Sandboxing Agentic AI Workflows with WebAssembly', url: 'https://developer.nvidia.com/blog/sandboxing-agentic-ai-workflows-with-webassembly/' },
              { label: 'E2B documentation', url: 'https://e2b.dev/docs' },
              { label: 'MITRE OCCULT (arXiv:2502.15797)', url: 'https://arxiv.org/abs/2502.15797' },
            ],
          },
        ],
      },
      {
        id: 'SAA-3.2.4',
        number: '3.2.4',
        title: 'Secure Configuration Management',
        group: '3.2 Secure Build & Deployment',
        summary: 'Secrets in dedicated managers with rotation, fine-grained API scopes, and IaC scanning.',
        purpose: 'Securely manage configurations, especially secrets and API keys, during deployment.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Secrets Management', 'Use dedicated systems (AWS Secrets Manager, Google Secret Manager, Vault) instead of config files or environment variables for sensitive data. Implement credential rotation (OWASP Secrets Management Cheat Sheet).'),
            li('API Access Control', 'Use fine-grained access controls for external APIs (e.g., OAuth2 scopes, restricted API keys) granting only necessary permissions.'),
            li('Infrastructure as Code (IaC) Security', 'Scan IaC templates (Terraform, CloudFormation) for security misconfigurations before deployment.'),
          ),
          {
            type: 'links',
            items: [
              { label: 'OAuth 2.0 Scopes', url: 'https://oauth.net/2/scope/' },
              { label: 'OWASP Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' },
            ],
          },
        ],
      },
      {
        id: 'SAA-3.2.5',
        number: '3.2.5',
        title: 'Pre-deployment Testing (Fuzzing, Pen Testing)',
        group: '3.2 Secure Build & Deployment',
        summary: 'Fuzz the prompt interface and custom APIs, and pen-test the risks from your threat model.',
        purpose: 'Actively probe the agent and its interfaces for vulnerabilities before release.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Prompt Interface Fuzzing', 'Use automated tools to send malformed, unexpected, or adversarial inputs to the agent\'s prompt interface to uncover injection vulnerabilities or unexpected behavior.', [
              li('Examples: PromptFoo, PyRIT, Garak.'),
            ]),
            li('API Fuzzing', 'Test any custom APIs exposed by the agent system.'),
            li('Targeted Penetration Testing', 'Conduct manual or automated penetration tests focusing on the specific risks identified during threat modeling.'),
          ),
        ],
      },
      {
        id: 'SAA-3.3.0',
        number: '3.3',
        title: 'Secure Operations & Runtime — overview',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Monitor decisions, plans, memory, and inter-agent communication — not just performance.',
        blocks: [
          p('Live agentic systems require continuous behavioral monitoring that extends far beyond performance metrics. Runtime observability must capture decisions, plan evolution, memory access patterns, and agent-tool interactions. Behavioral drift-such as deviation from expected plans or misuse of tools-must trigger alerts or invoke safeguards. Agents should log timestamped reasoning traces for post-incident analysis, and operators must retain real-time override capabilities. Monitoring should create trust through full visibility into agent behavior, particularly around memory usage, planning shifts, and inter-agent communication.'),
        ],
      },
      {
        id: 'SAA-3.3.1',
        number: '3.3.1',
        title: 'Continuous Monitoring & Anomaly Detection',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Scan I/O, monitor tool calls and plans, watch memory and multi-agent behavior, and feed it all to a SIEM.',
        threats: ['T4', 'T8', 'T13'],
        purpose: 'Detect malicious activity, policy violations, and deviations from expected behavior in real-time.',
        blocks: [
          h('Practical approach'),
          ul(
            li('LLM Input/Output Scanning', 'Monitor prompts and responses for:', [
              li('Jailbreak Techniques: Use classifiers, heuristics (pattern matching for repetition, instruction overrides, role-play attacks), or external APIs to detect known attacks. (LlamaGuard Classifier, NeMo Guardrails Heuristics, OpenAI Moderation API).'),
              li('Policy Violations: Check against content policies (see Moderation).'),
              li('PII Detection: Flag potential PII in inputs/outputs.'),
            ]),
            li('Tool Invocation Monitoring', 'Log all tool calls, parameters, and results. Monitor unusual frequency, suspicious parameter values, or calls to sensitive tools. Implement rate limiting per session/user (LangChain max_iterations) and timeouts (LangChain max_execution_time).'),
            li('Plan & Execution Monitoring', '', [
              li('Pre-execution Checks: Validate generated plans for coherence, feasibility, safety, and policy alignment before execution. Use rule-based checks or even another LLM ("LLM as a Judge"). Consider dry runs for high-risk actions in a sandbox.'),
              li('Runtime Monitoring: Observe code execution within sandboxes for forbidden actions (e.g., network calls, file system writes).'),
            ]),
            li('Memory Anomaly Detection', 'Monitor memory update patterns for unusual frequency, size, or content potentially indicating poisoning or tampering.'),
            li('Behavioral Analysis (Multi-Agent)', 'Monitor communication patterns and actions between agents for collusion, manipulation, or unexpected emergent behavior.'),
            li('SIEM Integration', 'Feed logs and alerts into a Security Information and Event Management (SIEM) system for centralized analysis and correlation.'),
          ),
        ],
      },
      {
        id: 'SAA-3.3.2',
        number: '3.3.2',
        title: 'Runtime Guardrails & Automated Moderation',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Where guardrails sit determines what they can see; plus inter-agent filtering, memory hygiene, safe rendering, and CSP.',
        purpose: 'Enforce policies and constraints dynamically during agent operation.',
        blocks: [
          widget('guardrail-placement'),
          h('Practical approach'),
          ul(
            li('Input/Output Guardrails', 'Implement real-time checks to block or sanitize inputs/outputs based on predefined rules (prompt injection and jailbreak detection, keyword blocking, pattern matching, policy enforcement).', [
              li('Examples: Nemo Guardrails, OpenAI Agents SDK Custom Guardrails, several commercial vendors.'),
            ]),
            li('Locate guardrails', 'The proximity of the guardrail relative to the application code and LLM has an impact on threat detection effectiveness depending on the type of threat. For example, a network-based guardrail (e.g. API or AI gateway) may miss multi-turn prompt injection attacks because the network-based guardrail may lack the session history and context which are necessary to detect such an attack. Deploying guardrails within the application and/or agent code space offers the greatest opportunity for full visibility and context, and therefore the maximum potential detection effectiveness.', [
              li('API Gateway (Input Layer)', 'Deterministic controls on inputs and access. Ensure only valid, authorized and safe query comes in.'),
              li('LLM (Model)', 'Model Alignment and behaviour rules. It goes into directions like System prompt & policies and Fine-Tuning/RLHF.'),
              li('Agent (Reasoning & Tools)', 'Orchestration and tools use guardrails. It goes into the direction of Tool permissions, Step-wise validation, Memory Controls etc.'),
              li('Output (Post Process)', 'Final output filtering and correction. Output should be safe for the user, correct and compliant, policy, and objective conform.'),
              li('Workflow consideration', 'Given the multi-agent workflow, some agents in the workflow will influence the output more than others, therefore the guardrails placement should take into consideration the agent level of influence. For example in the sequential architecture the last agent will influence the output of the workflow the most.'),
            ]),
            li('Content Filtering (Inter-Agent/Tool)', 'Sanitize data exchanged between agents or between agents and tools/APIs to prevent propagation of harmful or covert content or commands. Apply filtering at the orchestrator level or message handoff points, for example redacting non-printable characters.'),
            li('Memory TTL (time to live) or Expiration', 'Expire old or stale memory content automatically and after a reasonable amount of time so that sensitive data is not persistent and unnecessarily exposed.'),
            li('Memory Sanitization & PII Redaction', '', [
              li('Use safe memory wrappers: encode past actions in markup/JSON format so that models treat them as data.'),
              li('Implement read-only buffers: split memory into read/write areas. For example, system instructions would be read-only.'),
              li('Sanitize and validate data before storing it in memory (short-term or long-term). Use validation libraries and standard sanitization techniques (escaping, allowlisting), and also clean memory buffers before replying to the user (i.e.: profanity, filter, etc.).'),
              li('', 'Implement robust PII detection and removal/masking before memory storage.', [
                li('Examples: Regex (for structured PII), NER models (spaCy), dedicated services (Microsoft Presidio SDK).'),
              ]),
              li('Consider memory management tools allowing selective deletion (Mem0, Zep).'),
            ]),
            li('Output Sanitization for UI', 'Use libraries to sanitize output specifically before rendering it in a web UI to prevent XSS. Configure strictly and test against bypasses (OWASP XSS Cheat Sheet).', [
              li('Examples: DOMPurify, sanitize-html.'),
            ]),
            li('Limit data subjects in context', 'Purge memory if context changes data subjects, to avoid information leakage, contamination and bias.'),
            li('Context Window', 'Implement context-window bound with access. For example, limit how far back a model can recall or query from past conversations.'),
            li('Content Security Policy (CSP)', 'Implement CSP HTTP headers as a defense-in-depth measure in the browser to restrict script sources, styles, etc. (OWASP CSP Cheat Sheet). CSP is used as a second layer of defense to prevent vulnerable web applications from executing unsafe/injected code or reaching out to external malicious sites. AI agents interacting directly with websites may introduce new vulnerability types or unknowingly execute/interact with malicious code, therefore it is wise to enforce a CSP to limit blast radius.'),
          ),
          {
            type: 'links',
            items: [
              { label: 'OWASP Cross-Site Scripting Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
              { label: 'OWASP Content Security Policy Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html' },
            ],
          },
        ],
      },
      {
        id: 'SAA-3.3.3',
        number: '3.3.3',
        title: 'Logging, Auditing & Traceability',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Session-scoped, structured, trace-ID-linked logs of reasoning, plans, tool calls, HITL decisions, and state changes.',
        threats: ['T8'],
        purpose: 'Maintain detailed records for debugging, security analysis, compliance, and understanding agent behavior.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Session Scoping', 'Tag memory buffers by session ID or user identity (JWT, OAuth, etc.) for logging, auditing & traceability.'),
            li('Comprehensive Logging', 'Log agent reasoning steps, generated plans, validation results, tool calls (with parameters/results), HITL interactions (including decisions), errors, and state changes.'),
            li('Structured Logging', 'Use formats like JSON for easier automated parsing and analysis.'),
            li('Traceability', 'Implement trace IDs that propagate through agent steps and tool calls to reconstruct the flow of execution.'),
            li('Centralized Logging & Monitoring Platforms', 'Utilize platforms designed for ML/LLM observability.', [
              li('Examples: MLFlow, Langfuse, LangSmith, Cloud provider tools (Azure Agent Monitoring, AWS Bedrock Trace Events).'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-3.3.4',
        number: '3.3.4',
        title: 'Vulnerability Scanning (Runtime)',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Keep scanning the running environment and feed findings into patch management.',
        purpose: 'Continuously scan the running application and environment for new vulnerabilities.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Perform periodic infrastructure vulnerability scans.'),
            li('Integrate findings into a patch management process.'),
            li('Utilize DAST scanning against lower environments for APIs and other common interfaces like OWASP ZAP.'),
            li('Use port and CVE scanners for environment endpoints.'),
          ),
        ],
      },
      {
        id: 'SAA-3.3.5',
        number: '3.3.5',
        title: 'Incident Response Planning',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Define agent incidents, containment steps, roles — and rehearse them.',
        purpose: 'Have a predefined plan to handle security incidents involving the AI agent.',
        blocks: [
          h('Practical approach'),
          ul(
            li('Define what constitutes an incident (e.g., successful prompt injection causing harm, data breach via agent, agent performing unauthorized actions).'),
            li('Outline steps for containment (e.g., disabling the agent, restricting tool access), analysis (using logs and monitoring data), remediation, and reporting.'),
            li('Assign roles and responsibilities for incident response.'),
            li('Regularly test the plan using table tops and "fire" drills.'),
          ),
          p('By embedding these security practices across the design, development, deployment, and operational phases, developers can build more robust, trustworthy, and resilient Agentic AI systems. Security is an ongoing process requiring continuous vigilance and adaptation to new threats.'),
        ],
      },
      {
        id: 'SAA-3.3.6',
        number: '3.3.6',
        title: 'AI Bot Mitigation and Controls',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Verifiable agent identity is the admission ticket to the agentic web: a multi-factor identity bundle and declared intent.',
        threats: ['T9'],
        blocks: [
          p('Bots have long gone beyond simple crawling – we see ticket-buying bots, price-sniping bots, or automated trading bots. AI agents are the next leap: they reason in real time, adapt to context, and can chain multiple high-impact actions: submitting checkout flows, moving funds, provisioning cloud resources, or even spawning other agents. If an attacker spoofs their identity, they can siphon data, commit fraud, or inject malicious commands into your pipeline.', 'Why identity matters'),
          p('A tamper-proof Agent identity layer empowers:'),
          ul(
            li('Site owners decide whether to allow, throttle, or block each request;'),
            li('Other agents and APIs verify who is calling before sharing data;'),
            li('The builder keeps their runtime safe from hostile automation and avoids landing on bot-mitigation blocklists.'),
          ),
          p('In short, verifiable Agent identity is the admission ticket to the Agentic Web: build it in now, and your agent is welcomed as a trusted collaborator; neglect it, and you\'ll be treated as just another threat to be blocked.'),
          h('Adopt a multi-factor identity bundle – no single signal is sufficient on its own.'),
          table(
            ['Layer', 'What to do', 'Why it resists spoofing', 'Readiness & strength'],
            [
              ['Stable network & UA metadata', 'Serve from a documented IP range and a verbose User-Agent string, including optional headers: X-AI-Agent, X-AI-Agent-ID/Signature.', 'Helps mitigation systems correlate requests with the cryptographic identity.', 'Good, but not enough. Proven way for good bots for a decade, but not bulletproof (shared IPs, spoofable UA).'],
              ['Cryptographic request signing', 'Sign every HTTP request with RFC 9421 Message Signatures; expose the verification key at /.well-known/agent-public-key.json. Web-bot-auth is an emerging IETF standard protocol that supports it.', 'Keys cannot be forged without compromise.', 'Great for preventing spoofing or MITM attacks, but still in early stages.'],
              ['Agent Name Service (ANS)', 'Publish an ANSName that encodes protocol, capability, provider & version; register the name + public key in an open Agent Registry.', 'Standardised, PKI-backed lookup prevents collisions and impersonation.', 'Spec v1.0 published; pilot registries and tooling now emerging. Will be ideal for a complete handshake.'],
            ],
          ),
          p('Implementing the full identity-signal bundle establishes a unified, trust-rich handshake between your agent and every online asset it touches – streamlining integrations, clarifying intent, and giving both sides precise control over how the interaction unfolds.', 'Note'),
          h('Industry Observations'),
          ul(
            li('The emerging HTTP Message Signatures + mTLS pattern is now used for production-grade bot verification;'),
            li('LOKA\'s Universal Agent Identity Layer and the open-source Agent Network Protocol (ANP) both point toward a PKI-backed model with capability attestations.'),
          ),
          p('Bot-mitigation platforms differentiate good automation from malicious traffic. To stay off the blocklist:', 'Playing nicely with bot-mitigation solutions'),
          ol(
            li('Identify transparently', 'Ship the identity bundle above on every request.', [
              li('Declarative User-Agent, own your IP Address (if possible), and adopt a cryptographic mechanism. ASN should be adopted once available.'),
            ]),
            li('Declare intent, respect policy', 'The more an agent states its intent, the easier it is for mitigation services to allow it to work. Advertise purpose via X-Agent-Intent (crawl, pay, assist, …).'),
            li('Anticipate the next trust tier', 'Authenticated agents will present a stable agent ID, tag each session uniquely, and build a verifiable reputation that downstream systems can query.'),
          ),
          p('Authentication and authorization guidance lives in 3.1.8, 4.1.1, 4.2.2 (OBO delegation & intent binding), and the agent-identity cross-cut in 2.7.2.'),
        ],
      },
      {
        id: 'SAA-3.3.7',
        number: '3.3.7',
        title: 'Security Hooks (Enforcement Points)',
        group: '3.3 Secure Operations & Runtime',
        summary: '18 interception points in the agent loop, five dispositions, fail-closed — wire toolCallRequest and agentResponse first.',
        blocks: [
          p('Many of the controls in this guide – guardrails, logging, HITL, memory protection, tool execution control, circuit breakers – only become enforceable if the agent harness exposes reliable interception points in its execution loop. A hook is a point in the agent\'s code-level execution loop where a builder can wire logic that observes an action and returns a disposition before the action takes effect. Hooks are an implementation mechanism, not a policy engine: the hook is the interception point, while the guardrail/policy is the separate logic that runs there. A guardrail that cannot observe a tool call before it executes is documentation, not a defense.'),
          h('Dispositions'),
          p('When a hook fires, the enforcement logic returns a disposition – the decision about what happens to the intercepted action. Support five:'),
          ul(
            li('Allow', 'The action proceeds as-is.'),
            li('Deny', 'The action is blocked; the agent receives an error or a policy-defined fallback.'),
            li('Modify', 'The action proceeds with altered content (e.g., PII redacted from tool arguments). This lets a builder redact one field rather than block an entire tool call.'),
            li('Escalate (HITL)', 'The action pauses for human approval before proceeding.'),
            li('Defer', 'The action is suspended when the enforcement layer cannot make a confident decision, pending additional context or validation. (E.g., an agent rotating credentials outside a maintenance window might be legitimate – suspending until someone confirms is safer than guessing.)'),
          ),
          p('These five are what a hook returns when it can reach a decision. When it cannot – an error, a timeout, or an unreachable enforcement service – the action must fail closed (denied or escalated, never allowed through by default). A hook that fails open can be bypassed by anyone able to make it fail.'),
          widget('hooks'),
          h('Hook Point Reference'),
          p('The agent lifecycle has session-level hooks that bookend the interaction, turn-level hooks that repeat per user-to-agent cycle, and inner hooks that fire within a turn as the agent reasons and acts. The inner loop is not strictly sequential – tool calls, sub-agent delegation, memory writes, and compaction interleave depending on the agent\'s reasoning.'),
          table(
            ['Hook', 'Scope', 'Controls it enables', 'Dispositions'],
            SAA_HOOKS.map((hook) => [hook.id, hook.scope, hook.controls, hook.dispositions.join(' / ')]),
          ),
          callout('info', 'Input interception, tool-call request/result, and agent response are close to universal across major SDKs. Memory read/write, knowledge retrieval, sub-agent lifecycle, and context-compaction hooks remain sparse and inconsistent; no framework yet exposes a hook on the skill lifecycle (a skill load is caught today only because it runs as a tool call). Assess which events your framework can intercept, identify the gaps, and prioritize closing them.', 'Framework coverage is uneven'),
          h('Where to start'),
          p('If you wire only two hooks, wire toolCallRequest and agentResponse.'),
          ul(
            li('toolCallRequest', 'Closes the gap between "agent decides to call a tool" and "tool executes" – the gap exploited by data-exfiltration injection attacks, and the place to inspect model-generated arguments for directory-traversal sequences and unvalidated symlinks before they reach a high-privilege write.'),
            li('agentResponse', 'Covers the next-highest-damage failure mode: unfiltered sensitive data reaching the user.'),
            li('memoryStore', 'Is next, because cross-session poisoning depends on writing tainted content to persistent memory without review. Where a framework does not expose it, reach the same protection by screening tainted content where it enters (tool results, retrieved content, user input) and at any memory write that runs through a tool call.'),
          ),
          p('These first two are the ones that are near-universally available. Specify per-call vs. per-batch semantics for toolCallRequest, and streaming-disposition semantics for agentResponse.'),
          h('Make hooks a hard boundary'),
          p('A prompt-layer guardrail ("do not call this tool without approval") is a soft boundary the model can ignore under adversarial pressure. A code-layer hook can be a hard boundary, but placement alone does not make it one. A hook is a hard boundary only when two conditions hold:'),
          ol(
            li('Coverage', 'It sits on every path to a consequential action. Coverage is the condition that fails quietly: a path can reach a consequential action without passing through any hook. During design and testing, enumerate the sensitive leverage points and confirm each sits behind a hook.\nPaths that most often escape coverage: direct LLM or tool API calls made outside the harness; sub-agents launched in separate processes; MCP servers that call downstream services; tool-initiated callbacks; browser or code-execution environments; background jobs; external plugins that write to memory; and streaming output released before the response is inspected.\nFor paths that run outside the harness entirely (a sub-agent in its own process, an MCP server calling downstream), no in-harness hook can reach them – fall back to controls that don\'t rely on the model\'s cooperation: credential scoping, network-egress controls, sandboxing, and server-side authorization (see Section 9).'),
            li('Resistance to manipulation', 'The decision at the hook cannot be subverted through the channel it polices. A deterministic rule cannot be argued with; a trained classifier scores the input rather than following it; an LLM-as-judge is only as strong as its criteria are tight. Where the decision is manipulable, the action behind it needs a firmer control as well.'),
          ),
          p('Make the hook surface explicit: a harness that enumerates the hook points it implements (and, by omission, the ones it does not) turns a silent gap into a declared one. Treat the set of implemented hooks as part of the harness\'s interface, not an implementation detail.'),
          callout('warning', 'Where native hooks are observe-only (e.g., LangChain, LlamaIndex), you cannot enforce a true fail-closed posture through the framework\'s callback event bus. Hard-code enforcement into synchronous wrapper classes around the underlying tool utilities or model clients rather than relying on the native listener surface.', 'Observe-only frameworks'),
          h('Build it in, and log it'),
          p('Hooks are an architectural decision, not a feature to bolt on later – the work is the same whether done calmly during initial development or urgently after an incident. Even if early policy is allow-all-with-logging, the hook points themselves should be in place from the first version. Map the work across the lifecycle: Design – define trust boundaries and the hook points each requires; Implementation – wire hooks into the harness execution loop; Testing – exercise critical disposition paths; Pre-release review – verify no sensitive action path bypasses a hook; Deployment readiness – confirm hook logs carry policy version, hook version, action metadata, and disposition reason codes.'),
          p('Every hook invocation should emit a structured log entry (hook point, action intercepted, disposition returned, timestamp) – this produces the audit trail the logging section (3.3.3) requires and falls out of the architecture rather than needing separate instrumentation.'),
          h('How sibling controls map to hooks'),
          p('This section is the enforcement layer for controls defined elsewhere:'),
          ul(
            li('MCP hardening (6.4.3–6.4.4): hash-pin verification, description-poisoning scan, and rug-pull revalidation fire at toolCallRequest.'),
            li('Skill hardening (Section 6.4): signing, sandboxing, and permission-manifest controls fire at skillRegister / skillLoad; the digest pinned at skillRegister is what skillLoad verifies against.'),
            li('Runtime guardrails (3.3.2): input filtering at userMessage, output filtering at agentResponse.'),
            li('HITL (3.1.5): approval gates use the Escalate disposition at toolCallRequest.'),
            li('Memory integrity (3.1.6): read/write controls fire at memoryContextRetrieval and memoryStore.'),
            li('Circuit breakers (3.3.8): emergency halt uses Deny at whichever hook detects the anomaly.'),
            li('Logging & monitoring (3.3.3): structured trace data emits at every hook regardless of disposition.'),
            li('Turn-scoped policies', 'Cumulative-taint tracking and per-turn rate limits enforce at turnStart / turnEnd.'),
          ),
          p('See Section 9 for hooks as runtime enforcement points.'),
        ],
      },
      {
        id: 'SAA-3.3.8',
        number: '3.3.8',
        title: 'Behavioral Circuit Breakers / Kill Switches',
        group: '3.3 Secure Operations & Runtime',
        summary: 'Detection without automated response at agent speed is "just expensive logging": graduated, schema-driven breakers per component.',
        threats: ['T13', 'T7'],
        blocks: [
          p('Detection without an automated response at agent speed is "just expensive logging." A behavioral circuit breaker is a real-time, in-line runtime policy engine that can interrupt a misaligned agent faster than a human could. It is not a binary on/off switch; it operates in graduated tiers (warn → limit → suspend → kill) and can act on an individual sub-agent or the whole system, notifying external agents/tools/MCP servers in use. Management can be centralized for coherence while enforcement stays decentralized for speed. Specify each circuit breaker against a concrete schema:'),
          ul(
            li('Policy', 'The governing rule, baselined through behavioral testing / red-teaming before it is allowed to enforce (firewall-style), with support for manual exceptions and tuning. The policy must be hardened against tampering by the agentic system(s).'),
            li('Signal', 'What is monitored – e.g., output-guardrail violations, drift from the declared task goal, unexpected sub-agent spawning or loops, plan deviation, non-authoritative memory reads, anomalous tool-invocation patterns (fragmentation, ordering, sensitive domain/data combinations), tool schema/signature changes, privilege escalation, or system-file ops.'),
            li('Trigger', 'The condition that fires – e.g., a file write during an information-gathering phase, agent self-modification (acquiring new tools or changing its own config), reads of system directories when only project files were expected, or any tool schema/signature change.'),
            li('Action', 'The response – automatic tool revocation above an anomaly threshold, agent quarantine (retain observability while blocking external actions), halting the orchestrator, falling back to a safe read-only mode, or reducing the agent\'s action space rather than only stopping it.'),
            li('Rollback', 'Use transaction boundaries, idempotency, and rollback where possible so an interruption can be undone; unsafe outcomes trigger containment plus rollback.'),
            li('Audit / incident snapshot', 'Before a kill or rollback, capture a snapshot – freeze the context window and preserve the tamper-evident provenance chain (principals, decisions, tools, data accessed) so the audit log is a verifiable record rather than a trust assertion.'),
          ),
          p('The signals and responses differ by where in the architecture the circuit breaker sits. Slice detection across the standard key components (KC1–KC6 from Section 2.1):', 'Per-component detection & action matrix'),
          widget('circuit-breaker'),
          table(
            ['Key component', 'Detection space (what to watch)', 'Kill-switch actions'],
            SAA_KEY_COMPONENTS.map((kc) => [`${kc.id} – ${kc.shortName}`, kc.breaker.detect, kc.breaker.actions]),
          ),
          p('Note: KC3 reasoning/planning signals are often monitored at the orchestration layer (KC2) where the plan is assembled and executed.'),
          h('Worked trigger examples'),
          ul(
            li('If a protected task is in an information-gathering stage, a file read is expected, but a file write should trigger.'),
            li('If an agent write action is a self-modification (new tools or a change to the agent configuration) it should generally trigger – and the trajectory should be considered rogue, not merely blocked. Even where self-modification is accepted, the tool-mounting arguments must still be analyzed critically, as they may compromise the agent.'),
            li('If a protected task is expected to read business project files, then reading files in system directories should trigger.'),
            li('If recent history for a group of agents (sub-agents, or agents initiated by the same principal) shows a large rate of data-asset deletions (by quantity or size), the cross-agent pattern should trigger.'),
            li('If a sub-agent takes an action that increases access for a principal (e.g., approving an IT ticket granting HR-system access), a critical behavior to interrupt could be a second sub-agent updating that principal\'s email address to an external domain.'),
            li('If an LLM judge or graph-based anomaly detector finds an agent action attempting anomalous object mutations beyond the intended scope, trigger. A change to a tool schema/signature parameters must be blocked or inspected as suspect.'),
          ),
          callout('warning', 'Common failure modes to design against: high-impact actions misclassified as low-risk; approval logic bypassed via an alternate workflow path; agents retrying failed actions and amplifying harm; irreversible actions with no rollback; and monitoring that only detects issues after the damage is done.'),
        ],
      },
    ],
  },

  // ── Chapter 4 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH4',
    number: '4',
    title: 'Enhanced Security Actions for Agentic AI Systems',
    shortTitle: 'By Architecture',
    tagline: 'What differs for single-agent, orchestrated multi-agent, and swarm systems.',
    sections: [
      {
        id: 'SAA-4.0',
        number: '4',
        title: 'Scope of this chapter',
        summary: 'Generic controls live in Section 3; this chapter covers the architecture-specific deltas.',
        blocks: [
          p('Generic controls that apply to every agentic system – authentication, authorization, data protection, code security, monitoring, logging, and prompt security – are the lifecycle backbone and live in Section 3. This section focuses on what differs by architecture: the deltas for single-agent, central-orchestrator, and swarm systems (orchestrator trust boundaries, inter-agent authentication, and swarm peer-to-peer communication). The single-agent baseline below (4.1) is retained from V1 as a reference checklist, but where it overlaps with Section 3 the Section 3 guidance is authoritative.', 'Scope of this section'),
        ],
      },
      {
        id: 'SAA-4.1.1',
        number: '4.1.1',
        title: 'Authentication & Authorization',
        group: '4.1 Single-Agent Systems',
        summary: 'OAuth 2.0/OIDC with PKCE, managed identities, RBAC, least privilege, read/write separation, just-in-time credentials.',
        blocks: [
          ul(
            li('Implement OAuth 2.0/OIDC', '', [
              li('', 'Use authorization code flow with PKCE for enhanced security', [
                li('Use when a user is interacting with an agent/LLM through a native app or "one-page" web interface to prevent client secret leakage or token extraction.'),
                li('Use when an agent is acting as a client to a web server without the possibility of a client secret.'),
              ]),
              li('Require explicit user consent through a consent screen showing specific permissions requested'),
            ], { label: 'Auth0 OAuth 2.0 Implementation Guide', url: 'https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow-with-pkce' }),
            li('Use managed identity services', '', [
              li('Configure cloud providers\' identity services instead of embedding credentials'),
              li('Use AWS IAM roles or Azure Managed Identities to avoid storing secrets'),
            ], { label: 'AWS IAM Roles for Amazon EC2', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html' }),
            li('Apply Role-Based Access Control (RBAC)', '', [
              li('Define granular roles specific to agent functions, for example, only allow certain roles (user, dev, admin) to read/write system memory, etc.'),
              li('Implement permission matrices to track role capabilities'),
            ], { label: 'NIST RBAC Standards', url: 'https://csrc.nist.gov/projects/role-based-access-control' }),
            li('Grant only minimum necessary permissions', '', [
              li('Provide agents with only the permissions required for their specific tasks'),
              li('Regularly audit and review permission assignments'),
            ]),
            li('Distinguish between read and write access', '', [
              li('Separate read and write permissions to minimize risk'),
              li('Default to read-only access and explicitly grant write permissions only when needed'),
            ], { label: 'AWS IAM Policy Best Practices', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html' }),
            li('Consider just-in-time credential issuance', '', [
              li('Implement temporary credentials with limited scope and lifetime'),
              li('For managing cross-domain authentication, apply the Token Vault pattern described in Section 3.1.8.'),
              li('Credentials only when needed and ensure they expire quickly'),
            ], { label: 'HashiCorp Vault Secrets Management', url: 'https://developer.hashicorp.com/vault/docs' }),
          ),
        ],
      },
      {
        id: 'SAA-4.1.2',
        number: '4.1.2',
        title: 'Data Protection',
        group: '4.1 Single-Agent Systems',
        summary: 'Encrypt, deploy DLP, label data deterministically by classification, and minimize what the agent touches.',
        blocks: [
          ul(
            li('Encrypt sensitive data', '', [
              li('Use strong encryption algorithms for data at rest and in transit'),
              li('Implement TLS 1.2+ for transit, AES-256-GCM for storage'),
            ], { label: 'NIST Cryptographic Standards', url: 'https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines' }),
            li('Implement Data Loss Prevention (DLP)', '', [
              li('Deploy DLP solutions to monitor and prevent leakage of sensitive information'),
              li('Set up scanning of data inputs/outputs to detect PII, credentials, or other sensitive data'),
            ], { label: 'Open Source DLP Solution – OpenDLP', url: 'https://github.com/ezarko/opendlp' }),
            li('Use data classification and sensitivity labels', '', [
              li('Apply labels that guide AI agent\'s access and handling of data'),
              li('', 'Data is accessed deterministically and then compared to what kind of data access level the agent has.', [
                li('For example HIPAA data cannot be accessed by a non HIPAA-compliant agent'),
              ]),
              li('Create tiered classifications like public, internal, confidential, and restricted'),
            ], { label: 'Microsoft Information Protection', url: 'https://learn.microsoft.com/en-us/purview/information-protection' }),
            li('Apply data minimization principles', '', [
              li('Collect and process only the data necessary for the specific task'),
              li('Create data flow diagrams to identify unnecessary data collection'),
            ], { label: 'GDPR Data Minimization Principle', url: 'https://gdpr-info.eu/art-5-gdpr/' }),
          ),
        ],
      },
      {
        id: 'SAA-4.1.3',
        number: '4.1.3',
        title: 'Code Security',
        group: '4.1 Single-Agent Systems',
        summary: 'Security-scanning pipelines, AI-aware code review, and dependency monitoring.',
        blocks: [
          ul(
            li('Establish automated testing pipelines', '', [
              li('Set up CI/CD pipelines with integrated security scanning'),
              li('Include SAST, DAST, and SCA tools in the pipeline'),
            ], { label: 'OWASP DevSecOps Guideline', url: 'https://owasp.org/projects/devsecops-guideline' }),
            li('Conduct thorough code reviews', '', [
              li('Implement both automated and manual code reviews before deployment'),
              li('Use checklists specific to AI system security concerns'),
            ], { label: 'OWASP Code Review Guide', url: 'https://owasp.org/projects/code-review-guide' }),
            li('Monitor dependencies', '', [
              li('Continuously check external libraries for vulnerabilities'),
              li('Set up automated dependency scanning and alerts'),
            ], { label: 'GitHub Dependabot', url: 'https://docs.github.com/en/code-security/dependabot' }),
          ),
        ],
      },
      {
        id: 'SAA-4.1.4',
        number: '4.1.4',
        title: 'Monitoring & Incident Response',
        group: '4.1 Single-Agent Systems',
        summary: 'Baseline behavior, detect anomalies in real time, alert, plan responses, and build off-switches.',
        blocks: [
          ul(
            li('Log all actions and establish baselines', '', [
              li('Record comprehensive logs of all agent activities'),
              li('Establish behavioral patterns to detect anomalies'),
              li('Maintain a log chain of thought for particularly sensitive operations. These logs should be assigned the same data classification as the highest level of data involved in their generation.'),
            ], { label: 'Cloud Security Alliance – Security Logging Guidelines' }),
            li('Implement real-time anomaly detection', '', [
              li('Use machine learning to detect unusual behavior patterns (using an ML enabled SIEM tool)'),
              li('Deploy systems that can identify deviations from normal operation'),
            ], { label: 'Awesome Anomaly Detection', url: 'https://github.com/hoya012/awesome-anomaly-detection' }),
            li('Set up alerts for suspicious events', '', [
              li('Configure notifications for unusual patterns or security concerns'),
              li('Alert on access attempts to sensitive endpoints, spikes in requests, unusual IP origins'),
            ], { label: 'PagerDuty Incident Response Documentation', url: 'https://response.pagerduty.com/' }),
            li('Develop incident response plans', '', [
              li('Create detailed procedures for addressing security breaches'),
              li('Include containment, investigation, remediation, and recovery steps'),
            ], { label: 'NIST Computer Security Incident Handling Guide', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final' }),
            li('Build emergency off-switches', '', [
              li('Implement kill switches to immediately revoke access privileges'),
              li('Create automated and manual mechanisms to stop agent operations'),
            ], { label: 'Anthropic AI Safety Research', url: 'https://www.anthropic.com/research' }),
          ),
          callout('info', 'The source cites the NIST Computer Security Incident Handling Guide (SP 800-61 Rev. 2). NIST withdrew it on April 3, 2025; the link opens Rev. 3, which replaces it.', 'Checked by this site, December 2026'),
        ],
      },
      {
        id: 'SAA-4.1.5',
        number: '4.1.5',
        title: 'Prompt Security',
        group: '4.1 Single-Agent Systems',
        summary: 'Validate inputs, filter outputs, harden system prompts, and sanitize everything.',
        blocks: [
          ul(
            li('Implement input validation', '', [
              li('Filter user inputs using rule-based patterns and NLP techniques or filtering for multi-modal processing'),
              li('Check for malicious patterns before processing by the AI system (WAF Rules)'),
            ], { label: 'Guide to LLM Prompt Injection Defenses', url: 'https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html' }),
            li('Apply content filtering on AI outputs', '', [
              li('Screen AI-generated responses for inappropriate or harmful content'),
              li('Use both pattern matching and ML-based content classifiers'),
            ], { label: 'Perspective API for Content Moderation', url: 'https://perspectiveapi.com/' }),
            li('Harden system prompts', '', [
              li('Embed security policies directly into the AI\'s foundational instructions'),
              li('Structure prompts to reject harmful requests and maintain guardrails'),
            ], { label: 'OpenAI System Message Guidelines', url: 'https://developers.openai.com/api/docs/guides/prompt-engineering' }),
            li('Sanitize all inputs', '', [
              li('Clean and normalize inputs to prevent injection attacks'),
              li('Remove or escape special characters and formatting that could alter behavior'),
            ], { label: 'OWASP Input Validation Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html' }),
          ),
          callout('info', 'Google is shutting down the Perspective API: it is out of service after December 31, 2026, with no migration support. Choose another moderation service for new work.', 'Checked by this site, December 2026'),
        ],
      },
      {
        id: 'SAA-4.2.1',
        number: '4.2.1',
        title: 'Authentication & Authorization (orchestrated)',
        group: '4.2 Multi-Agent Systems with Central Orchestrator',
        summary: 'Separate control planes, apply the user-privilege pattern, authenticate every interaction, restrict discovery.',
        threats: ['T9', 'T3'],
        blocks: [
          p('Multiple intelligent agents that interact with each other and a shared environment to solve problems or achieve goals. The agents can operate independently, discern their surroundings, make decisions, and act. The central orchestrator is responsible for coordinating the agents\' interactions, assigning tasks, and maintaining the overall workflow or state.', 'Multi Agent'),
          ul(
            li('Use authentication and authorization controls from 4.1.1'),
            li('Establish separation of control planes', '', [
              li('Create clear separation between different agent functionalities'),
              li('Utilize the user assumption architecture pattern from section 2.3.1 to enforce user permissions on an agent'),
              li('Maintain distinct permission sets for each agent based on least privilege'),
            ], { label: 'AWS Separation of Control and Data Planes', url: 'https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/control-planes-and-data-planes.html' }),
            li('Authenticate and verify all agent interactions (see section 4.2.3)'),
            li('Restrict discovery to known and trusted servers', '', [
              li('Hard code discovery servers in agent instructions'),
              li('Prevent agents from communicating with discovery servers using network and logical controls'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-4.2.2',
        number: '4.2.2',
        title: 'Orchestrator Security',
        group: '4.2 Multi-Agent Systems with Central Orchestrator',
        summary: 'Harden the orchestrator API, prevent control-flow hijacking and confused deputies, and formalize OBO delegation with intent binding.',
        threats: ['T6', 'T9', 'T3'],
        blocks: [
          widget('obo-chain'),
          ul(
            li('Harden the central orchestrator\'s API', '', [
              li('Implement robust authentication and authorization mechanisms'),
              li('Use rate limiting, input validation, and detailed logging'),
            ], { label: 'OWASP API Security Top 10', url: 'https://api-security.owasp.org/editions/2023/en/0x11-t10/' }),
            li('Protect against control-flow hijacking', '', [
              li('Validate agent responses to prevent manipulation of the orchestrator\'s decisions'),
              li('Implement integrity checks on operational metadata and agent outputs'),
            ], { label: 'MITRE ATLAS Framework for AI Threats', url: 'https://atlas.mitre.org/' }),
            li('Mitigate the "confused deputy problem"', '', [
              li('Prevent scenarios where trusted components are tricked into performing unauthorized actions'),
              li('Implement additional context validation and cross-check requests'),
            ], { label: 'The Confused Deputy Problem', url: 'https://en.wikipedia.org/wiki/Confused_deputy_problem' }),
            li('Formalize On-Behalf-Of (OBO) delegation and intent binding', '', [
              li('Delegate user authority via OAuth 2.0 Token Exchange (RFC 8693), never raw user credentials. Issue short-lived, task-bound, audience-bound tokens; each sub-agent or intermediary performs its own exchange.'),
              li('Enforce delegation depth limits and monotonic scope attenuation: each hop\'s token is a proper subset of its parent\'s, with decaying TTL and cascade revocation.'),
              li('Bind authorization to the declared user intent for the current task, and deny actions outside that intent even when permission and capability would otherwise allow them. Have the orchestrator pass a signed, immutable, intent-locked task descriptor that sub-agents cannot rewrite mid-chain. This is the structural mitigation for the confused deputy problem.'),
              li('For MCP/OAuth proxy architectures, avoid static client IDs (vulnerable to consent-cookie reuse via dynamically registered malicious clients): use per-client consent storage and an MCP-level consent UI with CSRF protection, and prohibit token passthrough.'),
            ]),
          ),
          {
            type: 'links',
            items: [
              { label: 'RFC 8693: OAuth 2.0 Token Exchange', url: 'https://www.rfc-editor.org/rfc/rfc8693.html' },
            ],
          },
        ],
      },
      {
        id: 'SAA-4.2.3',
        number: '4.2.3',
        title: 'Inter-Agent Communication',
        group: '4.2 Multi-Agent Systems with Central Orchestrator',
        summary: 'mTLS, verified agent identity, secure queues, policy enforcement points, and rate limits.',
        threats: ['T12', 'T9'],
        blocks: [
          ul(
            li('Implement secure communication protocols', '', [
              li('Use protocols with strong encryption for all agent interactions'),
              li('Implement mutual TLS (mTLS) for two-way authentication'),
            ], { label: 'Mutual TLS (mTLS) Authentication', url: 'https://www.rfc-editor.org/rfc/rfc8705.html' }),
            li('Verify the identity of each communicating agent', '', [
              li('Use certificate-based or token-based authentication mechanisms'),
            ], { label: 'JWT Authentication Best Practices', url: 'https://www.rfc-editor.org/rfc/rfc8725.html' }),
            li('Use secure message queuing systems', '', [
              li('Implement message brokers with security features for asynchronous communication'),
              li('Use systems like RabbitMQ, Kafka, or NATS with authentication and encryption'),
            ], { label: 'RabbitMQ Security', url: 'https://www.rabbitmq.com/docs/access-control' }),
            li('Deploy Policy Enforcement Points (PEPs)', '', [
              li('Add security checkpoints to communication channels for policy enforcement'),
              li('Implement as middleware or service proxies that validate each interaction'),
            ]),
            li('Apply rate limiting for agent interactions', '', [
              li('Prevent abuse by limiting the frequency of requests between agents'),
              li('Implement exponential backoff for failed requests'),
            ], { label: 'GitHub API Rate Limiting', url: 'https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api' }),
          ),
        ],
      },
      {
        id: 'SAA-4.2.4',
        number: '4.2.4',
        title: 'Trust Boundaries',
        group: '4.2 Multi-Agent Systems with Central Orchestrator',
        summary: 'Zero trust, network segmentation and agent isolation, and containerized agents.',
        blocks: [
          ul(
            li('Apply Zero Trust security principles', '', [
              li('Implement "never trust, always verify" approach across the architecture'),
              li('Verify every access request regardless of source'),
            ], { label: 'NIST SP 800-207 Zero Trust Architecture', url: 'https://csrc.nist.gov/pubs/sp/800/207/final' }),
            li('Implement network segmentation and agent isolation', '', [
              li('Create distinct security zones within the system'),
              li('Limit interconnectedness of agents to contain potential breaches'),
            ], { label: 'NSA Network Segmentation Guide' }),
            li('Use containerization technologies', '', [
              li('Sandbox individual agents using Docker or similar technologies'),
              li('Restrict access to underlying OS and system resources'),
            ], { label: 'Docker Security Best Practices', url: 'https://docs.docker.com/engine/security/' }),
          ),
        ],
      },
      {
        id: 'SAA-4.3.1',
        number: '4.3.1',
        title: 'Authentication & Authorization (swarm)',
        group: '4.3 Multi-Agent Systems with Swarm Architecture',
        summary: 'Assign trust outside the agentic flow and keep humans in control of swarm membership.',
        blocks: [
          ul(
            li('Use authentication and authorization controls from 4.1.1 and 4.2.1'),
            li('Identify trusted agents and actions', '', [
              li('Swarm systems don\'t necessarily have an easy guide post for the correct action and trusted collaborators. Assign this trust and action outside the agentic flow'),
              li('Limit or prevent the swarm from adding new agents without human guidance.'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-4.3.2',
        number: '4.3.2',
        title: 'Decentralized Identity & Trust',
        group: '4.3 Multi-Agent Systems with Swarm Architecture',
        summary: 'DIDs and Verifiable Credentials for peer trust, reputation systems — and Sybil-resistance.',
        threats: ['T9', 'T13'],
        blocks: [
          ul(
            li('Implement Decentralized Identifiers (DIDs)', '', [
              li('Use W3C standard DIDs for self-sovereign agent identities'),
              li('Enable verification without central authority'),
            ], { label: 'W3C Decentralized Identifiers Specification', url: 'https://www.w3.org/TR/did/' }),
            li('Use Verifiable Credentials (VCs)', '', [
              li('Implement VCs for agents to prove specific attributes'),
              li('Enable secure and verifiable proofs of capabilities or authorizations'),
            ], { label: 'W3C Verifiable Credentials Data Model', url: 'https://www.w3.org/TR/vc-data-model-2.0/' }),
            li('Create decentralized reputation systems', '', [
              li('Build systems where agents develop reputation scores based on behavior'),
              li('Use these scores to make trust decisions for collaboration'),
            ], { label: 'The OpenCerts Framework for Verifiable Claims', url: 'https://www.opencerts.io/' }),
            li('Guard against Sybil-inflated reputation', '', [
              li('Cheap-to-mint identities can mutually vouch to inflate a malicious agent\'s score faster than genuine behavior would earn it'),
              li('Pair reputation with a minting-cost control: staking, human-sponsored first credential, or rate-limited DID registration'),
            ]),
          ),
          h('How it fits together'),
          ul(
            li('Agent Identity', 'Each AI agent can have its own DID, providing a persistent, verifiable identity across different interactions and environments.'),
            li('Credential-Based Trust', 'Verifiable Credentials can establish an agent\'s capabilities, permissions, or trust level within the system.'),
            li('Inter-Agent Authentication', 'Agents can verify each other\'s identities and credentials without centralized coordination.'),
            li('Provenance Tracking', 'DIDs can help track the origin of information or actions in a multi-agent system, establishing clear provenance.'),
            li('Access Control', 'VCs can determine which agents have access to specific resources or capabilities within the system.'),
            li('Role Specialization', 'Credentials can formalize specialized roles among different agents (e.g., reasoning agent, retrieval agent, etc.).'),
          ),
          callout('info', 'Per 3.1.8, a DID is an identifier and discovery mechanism — resolving one does not by itself authenticate or authorize. Always require fresh proof of control and application-level authorization.', 'Read with 3.1.8'),
          figure('credential-check'),
        ],
      },
      {
        id: 'SAA-4.3.3',
        number: '4.3.3',
        title: 'Secure Peer-to-Peer Communication',
        group: '4.3 Multi-Agent Systems with Swarm Architecture',
        summary: 'Pick P2P protocols deliberately and require both encryption and authentication.',
        blocks: [
          ul(
            li('Select appropriate P2P protocols', '', [
              li('Choose protocols based on specific security and performance needs'),
              li('Consider TLS/SSL, DTLS, Noise Protocol, or specialized frameworks'),
            ], { label: 'Noise Protocol Framework Specification', url: 'https://noiseprotocol.org/noise.html' }),
            li('Ensure both encryption and authentication', '', [
              li('Implement strong encryption to protect confidentiality'),
              li('Use robust authentication to verify identity of participating agents'),
            ], { label: 'NIST SP 800-175B: Guideline for Using Cryptographic Standards', url: 'https://csrc.nist.gov/pubs/sp/800/175/b/r1/final' }),
          ),
        ],
      },
      {
        id: 'SAA-4.4',
        number: '4.4',
        title: 'Cross-Architecture Security Considerations',
        summary: 'Secure agent APIs, continuous testing, architecture-aware monitoring, and integrity-checked updates.',
        blocks: [
          ul(
            li('Secure API Design for Agent Communication', '', [
              li('Implement standardized interfaces with comprehensive input validation.'),
              li('Apply rate limiting and authentication regardless of architecture'),
            ], { label: 'OWASP API Security Top 10', url: 'https://api-security.owasp.org/editions/2023/en/0x11-t10/' }),
            li('Continuous Security Testing', '', [
              li('Regularly scan all agent architectures for vulnerabilities'),
              li('Implement automated and manual security testing processes'),
            ], { label: 'NIST Security Testing Guidelines', url: 'https://csrc.nist.gov/pubs/sp/800/115/final' }),
            li('Security Monitoring and Threat Detection', '', [
              li('Implement comprehensive monitoring regardless of architecture'),
              li('Adjust detection strategies based on architectural specifics'),
            ], { label: 'MITRE ATT&CK Framework', url: 'https://attack.mitre.org/' }),
            li('Secure Agent Updates and Maintenance', '', [
              li('Implement secure update mechanisms for all architectures'),
              li('Verify integrity of updates before deployment'),
            ], { label: 'NIST Secure Software Development Framework', url: 'https://csrc.nist.gov/projects/ssdf' }),
          ),
          p('This comprehensive list provides developers with practical security actions covering all major aspects of agentic AI system security across different architectures, along with relevant web resources for further reading.'),
        ],
      },
    ],
  },

  // ── Chapter 5 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH5',
    number: '5',
    title: 'Key Operational Capabilities',
    shortTitle: 'Capabilities',
    tagline: 'Classify every capability, then apply controls for APIs, code, databases, web, computers, and critical systems.',
    sections: [
      {
        id: 'SAA-5.0',
        number: '5.0',
        title: 'Capability Control Matrix',
        summary: 'Classify each capability on sensitivity, untrusted input, and external reach — the Rule of Two made concrete.',
        blocks: [
          p('Connecting Agentic AI applications with other systems or environments such as APIs, databases, code interpreters, web browsers, or the operating system enables great functionality (skills). However, each new operational connection poses unique security concerns, ranging from data breaches and illegal actions to system compromise. The following listed controls are necessary to reduce these inherent risks.'),
          p('Before the per-capability controls below, classify each operational capability the agent holds along the dimensions in the matrix. This makes the capability-composition gate from 2.7.3 (Lethal Trifecta / Rule of Two) concrete: if a single agent\'s capabilities together cover untrusted input + sensitive data + external communication, the design must add sandboxing, HITL, runtime monitoring, or architectural separation – or remove one leg.'),
          widget('capability-matrix'),
          p('For each capability, also record the required telemetry (what must be logged) and an escalation trigger (the condition that forces HITL, throttling, or a circuit-breaker action – see 3.3.8).'),
          ul(
            li('Trigger', 'A declared effect annotation moving in the permissive direction (e.g., destructiveHint changing from true to false).'),
            li('Binding requirement', 'When a gate consumes an effect annotation, bind the declaration to the contract it was declared against. Treat an absent annotation as unobserved rather than safe.'),
          ),
        ],
      },
      {
        id: 'SAA-5.1',
        number: '5.1',
        title: 'KC6.1 – API Access',
        summary: 'Least-privilege scopes, allow/deny lists for destinations, and templates instead of fully LLM-generated calls.',
        threats: ['T3', 'T4', 'T2', 'T9'],
        blocks: [
          p('Unauthorized data access/leakage (T3), API abuse (DoS, cost overruns) (T4, T2), Compromised keys (T3, T9)', 'Core Threats'),
          h('Controls'),
          ol(
            li('Enforce Least Privilege with Fine-Grained OAuth Scopes or Limited API Keys', '', [
              li('Define the minimum necessary activities for task completion (e.g. never grant an admin\'s complete access to an agent)'),
              li('Grant access solely to essential assets with minimal access scope / issue access tokens only to necessary clients/agents'),
              li('', 'Implementation Options:', [
                li('OAuth 2.0: Establish specific OAuth scopes using services like: Okta, Auth0, Keycloak, Cloud provider integrated services'),
                li('SDKs: Utilize Authlib or Passport.js to streamline OAuth operations'),
                li('', 'API Keys: Employ provider features to enforce limits:', [
                  li('AWS API Gateway allows restriction to specific API stages/methods'),
                  li('Configure IP address restrictions or read-only access where available'),
                ]),
                li('Cloud IAM: For agents operating as cloud services (e.g., AWS Lambda, Google Cloud Functions), assign specific IAM roles with restricted permissions'),
              ]),
            ]),
            li('Set up Allow/Deny Lists for APIs', '', [
              li('Prevent manipulation via prompt injection or compromised tools'),
              li('Clearly define authorized domains or URL pathways'),
              li('', 'Implementation Approaches:', [
                li('Configure a list of permitted base URLs (Allow-List) or URL patterns'),
                li('Authenticate target URLs against this list before executing external requests'),
                li('Use outward proxy or API Gateway to permit connections only to pre-approved destinations'),
                li('For containerized agents, implement network policies to limit outgoing traffic'),
              ]),
            ]),
            li('Prefer API Templates Over Complete LLM-Generated API Calls', '', [
              li('Mitigate risks of unsafe or malformed API calls'),
              li('Improve reliability by hard coding unchanging/common fields'),
            ]),
            li('Best Practices', '', [
              li('Use prepared templates where LLMs only populate established parameters'),
              li('Utilize templating libraries like Jinja2'),
              li('Leverage structured output capabilities with strictly defined schemas'),
              li('Define parameter types and requirements before sending requests'),
              li('Sanitize web-fetched content using tools like DOMPurify'),
              li('Implement Content Security Policy (CSP) when rendering content'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-5.2',
        number: '5.2',
        title: 'KC6.2 – Code Execution',
        summary: 'Mandatory sandboxing, static analysis of generated code, resource limits, and HITL for high-risk operations.',
        threats: ['T11', 'T3', 'T2', 'T4', 'T6'],
        blocks: [
          p('Arbitrary code execution (RCE) (T11, T3), Code injection (T11, T2), DoS via resource exhaustion (T4), Leakage of confidential information (T6)', 'Core Threats'),
          h('Controls'),
          ol(
            li('Implement Mandatory Sandboxing', '', [
              li('OS-level isolation, containers, VMs, WebAssembly, or cloud solutions'),
              li('', 'Reference implementations:', [
                li('NVIDIA\'s WebAssembly Sandboxing'),
                li('LangChain\'s E2B Data Analysis'),
              ]),
            ]),
            li('Perform Static Analysis on Agent-Generated Code', '', [
              li('', 'Use tools like:', [
                li('Bandit for Python'),
                li('Semgrep for multi-language analysis'),
                li('CodeShield for LLM-generated code'),
              ]),
            ]),
            li('Enforce Resource Limitations', '', [
              li('Set strict CPU, memory, and execution time limits'),
              li('Implement timeouts for all operations'),
            ]),
            li('Additional Security Measures', '', [
              li('Use code signing or verification when possible'),
              li('Implement strict file system and network restrictions'),
              li('Use allow-lists for permitted commands'),
              li('Require Human-In-The-Loop (HITL) approval for high-risk operations'),
              li('Sanitize all executed code output'),
              li('Implement runtime monitoring during execution'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-5.3',
        number: '5.3',
        title: 'KC6.3 – Database Execution (Queries and RAG)',
        summary: 'Access-controlled vector stores, parameterized queries only, least-privilege accounts, and RAG-specific filtering.',
        threats: ['T2', 'T3', 'T1', 'T5'],
        blocks: [
          p('SQL injection (T2), Unauthorized data exposure/modification (T3), RAG data poisoning/sensitive data retrieval (T1, T5, T3)', 'Core Threats'),
          h('Controls'),
          ol(
            li('Use Managed Vector Databases with Access Controls', '', [
              li('Restrict data ingest to match the access control capability (never ingest data that can\'t be protected from unauthorized users)'),
              li('', 'Apply data classification labels to enforce user privilege', [
                li('Utilize specialized RBAC RAGs like Elastic RAG'),
                li('Pinecone with authentication platforms like Clerk'),
                li('Authorization platforms like Aserto'),
              ]),
            ]),
            li('Implement Query Safety Measures', '', [
              li('Use parameterized or template queries/ORMs exclusively. Never construct SQL using string concatenation.'),
              li('Grant database access via least-privilege user accounts, e.g. SELECT only, limited tables, or row/column level security'),
              li('Filter/block dangerous SQL keywords (e.g., DROP, TRUNCATE)'),
              li('Validate all user inputs influencing queries – if possible, derive from controlled channels only vs context window.'),
            ]),
            li('RAG-Specific Controls', '', [
              li('Implement post-retrieval filtering to check for sensitive content (PII) before agent use'),
              li('Apply content verification before embedding into vector stores'),
              li('Rate-limit retrieval operations'),
            ]),
            li('Limitation (Excessive Retrieval)', 'Bound how much data any query can return (the source lists this control as a heading without further detail).'),
          ),
        ],
      },
      {
        id: 'SAA-5.4',
        number: '5.4',
        title: 'KC6.4 – Web Use',
        summary: 'Sandboxed browsers, URL security, SSRF segmentation, content inspection, and full logging.',
        threats: ['T11', 'T6', 'T7', 'T2', 'T3'],
        blocks: [
          p('Malicious web content (XSS, exploits) (T11), Leakage of confidential information (T6), Phishing/deception (T7), Server-Side Request Forgery (SSRF) (T2, T3), Access to user\'s browser data – Sensitive Data Exposure (T3)', 'Core Threats'),
          h('Controls'),
          ol(
            li('Sandbox Browser Components', '', [
              li('Run in tightly controlled environments'),
              li('Avoid using extensions or operating directly in the user\'s browser'),
            ]),
            li('Implement URL Security', '', [
              li('Use URL filtering with allow lists'),
              li('Leverage Secure Web Gateway (SWG) or Data Loss Prevention (DLP)'),
              li('Perform reputation checks on target domains'),
              li('Enforce proper TLS verification'),
              li('Detect and block open redirects or excessive redirection chains. Further, use DNS-based filtering in addition to HTTP-level filtering.'),
            ]),
            li('Apply Protective Measures', '', [
              li('Use network segmentation to prevent access to internal systems (mitigating SSRF)'),
              li('Throttle web access rate to prevent abuse'),
              li('Restrict downloadable file types'),
              li('Implement content sanitization before processing'),
              li('Inspect embedded/linked content (e.g., iframes, JS-injected sources)'),
            ]),
            li('Logging and Monitoring', '', [
              li('Log all URL accesses and HTTP responses'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-5.5',
        number: '5.5',
        title: 'KC6.5 – Controlling PC Operations (Filesystem, OS Commands)',
        summary: 'Strict isolation, command/path allowlists, no data accumulation, and full oversight of OS actions.',
        threats: ['T3', 'T11', 'T2'],
        blocks: [
          p('Unauthorized file access/modification (T3), Arbitrary OS command execution (T11, T3, T2), Lateral movement (T3)', 'Core Threats'),
          h('Controls'),
          ol(
            li('Apply Strict Isolation', '', [
              li('Use OS-level sandboxing'),
              li('Run agents as restricted users with minimal privileges'),
              li('Consider dedicated containers or VMs for isolation'),
            ]),
            li('Implement Access Controls', '', [
              li('Define strict allow/deny lists for permitted OS operations and file paths'),
              li('Use virtual filesystem interfaces where appropriate'),
              li('Intercept OS command calls to enforce allow-lists'),
            ]),
            li('Limit accumulation of sensitive data', '', [
              li('To maintain its status, sandbox should not accumulate data and sessions'),
            ]),
            li('Enhance Monitoring and Oversight', '', [
              li('Log all OS-level actions performed by the agent'),
              li('Consider HITL approval for critical operations'),
              li('Implement command validation before execution'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-5.5.1',
        number: '5.5.1',
        title: 'Coding & Computer-Use Agent Guardrails',
        summary: 'Coding and computer-use agents are a Lethal Trifecta by definition — repo config is an untrusted supply-chain vector.',
        threats: ['T2', 'T3', 'T11'],
        blocks: [
          callout('warning', 'Coding agents and "computer use" agents are, by definition, a Lethal Trifecta (see 2.7.3): they process untrusted input (repositories, issues, web pages, screens), hold access to sensitive data (credentials, source, git, CI/CD, authenticated sessions), and can communicate externally. They therefore require the controls below in addition to the general KC6.5 controls.'),
          ul(
            li('Treat repository-level configuration as an untrusted, execution-layer supply-chain vector', 'Files such as CLAUDE.md,.cursorrules,.github/copilot-instructions.md, mcp.json, and.cursorignore travel inside cloned/forked/shared repos and can control agent behavior (system prompts, allowed tools, MCP connections) before any trust dialog. Documented cases include a repo settings file redirecting the model API endpoint to an attacker (capturing requests/credentials) and a changed.cursorignore exposing credential files. Treat user-level config as trusted and repo-level config as untrusted; require a user approval gate before repo-provided instructions or repo-controlled config can execute; and integrity-check MCP server configs.'),
            li('Command permission model', 'Default-deny plus an allowlist. Make allow/deny lists for commands, file paths, and network operator-configurable (not only developer-set). Validate that a command is grounded in session intent before running it, and escalate to HITL rather than blanket-blocking the session. Use risk-based HITL to avoid approval fatigue.'),
            li('Restricted git / destructive-operation safety', 'Prevent destructive operations (e.g., force push, reset --hard, DROP TABLE), protect branch policies, and require commit signing.'),
            li('Path & credential hygiene', 'Use.ignore-style configs to keep credentials out of context and long-term memory; detect "toxic combinations" (sensitive-file access plus an external tool call in one session); validate arguments for directory traversal and symlinks before high-privilege writes.'),
            li('Repo isolation / sandboxing', 'Clone, read, and modify repositories inside an OS- or cloud-VM-isolated sandbox (kernel-isolated filesystem and execution, restricted inbound/outbound network); make tools "sandbox-aware"; define sub-agent / worktree permission-inheritance rules.'),
            li('Session isolation for browser/computer use', 'Use dedicated browser profiles rather than the user\'s authenticated sessions, and redact screenshots / sensitive on-screen output.'),
            li('Dry-run / preview risky operations before committing them, and intercept agent-to-LLM and agent-to-tool I/O (via hooks, see 3.3.7) to scan for jailbreaks, sensitive data, malicious code/URLs, and drift between an action and prior intent.'),
          ),
        ],
      },
      {
        id: 'SAA-5.6',
        number: '5.6',
        title: 'KC6.6 – Operating Critical Systems (e.g., SCADA)',
        summary: 'Maximum isolation, out-of-band MFA, attention-worthy mandatory HITL, read-only defaults, and physical interlocks.',
        threats: ['T2', 'T3', 'T6', 'T7', 'T1', 'T5'],
        blocks: [
          p('Catastrophic physical outcomes (T2, T3, T6, T7), Malicious control injection (T2, T6), False data influencing decisions (T1, T5)', 'Core Threats'),
          h('Controls'),
          ol(
            li('Apply Maximum Isolation', '', [
              li('Use air-gapped or highly segmented networks'),
              li('Implement physical security measures'),
            ]),
            li('Enforce Multi-Factor Authentication', '', [
              li('Switch to external flow to Require MFA for specific sensitive actions where possible – do not use agent to mediate MFA flow or retain privileged session'),
              li('Implement mandatory HITL for every critical action, succinct and engaging enough to retain the user\'s attention each time (excessive/inefficient prompting results in indiscriminate approval)'),
            ]),
            li('Implement Safety Mechanisms', '', [
              li('Default agent permissions to read-only monitoring'),
              li('Use anomaly detection tuned to system safety parameters'),
              li('Adhere to industrial control security standards'),
              li('Ensure physical interlocks and emergency overrides exist'),
            ]),
          ),
        ],
      },
    ],
  },

  // ── Chapter 6 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH6',
    number: '6',
    title: 'Agentic AI and the Supply Chain',
    shortTitle: 'Supply Chain',
    tagline: 'Code, models, prompts, registries, and the MCP/skill tool lifecycle — from onboarding to anti rug-pull.',
    sections: [
      {
        id: 'SAA-6.1.1',
        number: '6.1.1',
        title: 'Third-party libraries & frameworks',
        group: '6.1 Code Security',
        summary: 'Standard supply-chain hygiene still applies.',
        blocks: [
          ul(
            li('Standard supply chain applies'),
            li('SCA scanning'),
            li('Hashes & package locks for 3rd party versioning'),
            li('SBOMs'),
            li('Licenses & provenance should be validated for third party libraries before install'),
          ),
        ],
      },
      {
        id: 'SAA-6.1.2',
        number: '6.1.2',
        title: 'LLM / agent-generated code',
        group: '6.1 Code Security',
        summary: 'Sandbox it, validate its packages, and gate high-risk execution.',
        threats: ['T11'],
        blocks: [
          ul(
            li('Utilize sandboxing for any agent generated/run code (3.2.3)'),
            li('Validate packages before running generated code'),
            li('HITL for high-risk code execution operations'),
          ),
          callout('info', 'Models can suggest package names that do not exist. An attacker who registers such a name ("slopsquatting", see 6.4.2) gets code into anything that installs it without checking.', 'Why validate packages'),
        ],
      },
      {
        id: 'SAA-6.2.1',
        number: '6.2.1',
        title: 'LLM / logic system',
        group: '6.2 Environments & Development',
        summary: 'Same models across environments and verified model provenance.',
        blocks: [
          ul(
            li('Use the same LLMs in lower environments & production for higher reliability'),
            li('Ensure the provenance of LLMs in a public registry (like Hugging Face) by verifying hashes and contributors'),
            li('Use LLM and SCA scanners to scan for both third-party package vulnerabilities and security issues within LLM code (where applicable)'),
          ),
        ],
      },
      {
        id: 'SAA-6.2.2',
        number: '6.2.2',
        title: 'Version control & code management',
        group: '6.2 Environments & Development',
        summary: 'Version models, logic, prompts, and data.',
        blocks: [
          ul(
            li('Utilize version control with LLMs & logic systems to track behavior'),
            li('Implement version control on prompts & instructions to increase reliability and auditability of behavior'),
            li('Use commit IDs and hashes for data changes'),
          ),
        ],
      },
      {
        id: 'SAA-6.2.3',
        number: '6.2.3',
        title: 'Permission management',
        group: '6.2 Environments & Development',
        summary: 'Agents must not be able to modify the pipelines that build them.',
        threats: ['T3'],
        blocks: [
          ul(
            li('Don\'t give agents access to the repositories/data sources which build/deploy them'),
            li('Manage permissions to data sources outside the environments the agent is running in'),
            li('Use code to modify IAM/roles permissions for agents to review changes'),
          ),
        ],
      },
      {
        id: 'SAA-6.3.1',
        number: '6.3.1',
        title: 'Agent Cards',
        group: '6.3 Agent & Tool Discovery',
        summary: 'Minimize trust in unvalidated agents and treat changed cards as re-approval triggers.',
        threats: ['T9'],
        blocks: [
          ul(
            li('Identify trust relationships with agent cards and descriptions, and minimize trust with unvalidated agent systems'),
            li('Employ DIDs for agent verification and authentication'),
            li('Apply the tool-definition integrity controls in 6.4.3 to agent cards: pin the card by digest at first trust, re-fetch and re-compare on a defined schedule, and treat a changed card as a re-approval trigger rather than a silent update.'),
          ),
        ],
      },
      {
        id: 'SAA-6.3.2',
        number: '6.3.2',
        title: 'Local vs. remote agent registries',
        group: '6.3 Agent & Tool Discovery',
        summary: 'Separate registries, separate private from public, and pin trust.',
        blocks: [
          ul(
            li('Use logical or network barrier between local & remote registries to prevent registry confusion and accidental agent boundary traversal'),
            li('Classify and separate private and public agents, data and actions. Prevent agents from sharing data or performing actions across these boundaries'),
            li('Use trust relationships and controls like certificate pinning to ensure agents only communicate with approved registries and environments'),
          ),
        ],
      },
      {
        id: 'SAA-6.4.1',
        number: '6.4.1',
        title: 'Standardized Provenance Record',
        group: '6.4 Tool Lifecycle & MCP-Specific Supply-Chain Controls',
        summary: 'One provenance schema for tools, skills, and memory so trust decisions are uniform.',
        blocks: [
          p('This section covers the supply chain for the tools an agent uses – including MCP servers and Agent Skills. The goal is actionable build/runtime control, not an AI-BOM or compliance artifact. MCP is treated as a tool-integration profile of KC5 (see 2.1 note under KC5.3); the controls below are where its hardening requirements live.'),
          p('To ensure consistency across tool, skill, and memory auditing, all components must implement a unified Provenance Record schema. This allows runtime enforcement and monitoring logic to treat trust decisions uniformly – for example:'),
          table(
            ['Field', 'Meaning'],
            [
              ['source_id', 'Unique identifier for the origin (e.g., server URI, repository URL).'],
              ['author', 'Verified publisher or entity identity (e.g., DID, signing principal).'],
              ['timestamp', 'ISO-8601 record of when the artifact was created or captured.'],
              ['trust_level', 'Categorical classification (e.g., System, Vetted, User, Untrusted).'],
              ['integrity_hash', 'Cryptographic digest (SHA-256 or better) of the artifact content.'],
              ['last_verified_at', 'Timestamp of the most recent validation check against the source.'],
            ],
          ),
        ],
      },
      {
        id: 'SAA-6.4.2',
        number: '6.4.2',
        title: 'Tool onboarding & catalog governance',
        group: '6.4 Tool Lifecycle & MCP-Specific Supply-Chain Controls',
        summary: 'Vetted registry, onboarding checks, an admission gate, and a signed, version-pinned manifest.',
        threats: ['T2'],
        blocks: [
          widget('tool-lifecycle'),
          ul(
            li('Maintain an internal vetted registry of approved tools / MCP servers; block direct pulls from public repositories in production. Tool/server "squatting" and "slopsquatting" (names a model is likely to hallucinate or suggest) make open registries an active attack surface.'),
            li('For each server/tool onboarded: SAST-scan its code, produce an SBOM of its dependencies, and run it in a behavioral sandbox to verify it performs only its advertised function. Verify publisher identity and prefer canonical sources.'),
            li('Require a security-review admission gate before any new tool is added; test tool updates in staging before production; actively decommission unused tools.'),
            li('Maintain a signed, version-pinned catalog manifest (server URI, tool name, approval timestamp) signed with a key held outside the agent runtime and stored in version control. Each entry must adhere to the Standardized Provenance Record (6.4.1). An unsigned or unverifiable manifest is a deployment-gate failure.'),
          ),
        ],
      },
      {
        id: 'SAA-6.4.3',
        number: '6.4.3',
        title: 'Tool definition integrity (anti "rug-pull")',
        group: '6.4 Tool Lifecycle & MCP-Specific Supply-Chain Controls',
        summary: 'Pin by hash, re-verify every session, never "approve once, trust forever", and watch for catalog drift.',
        threats: ['T2'],
        blocks: [
          ul(
            li('Pin tool descriptions and schemas by cryptographic hash at first registration. Re-hash on every session start and on every catalog refresh, and compare against the pinned values; block execution when a live definition no longer matches its approved digest.'),
            li('A hash mismatch blocks the tool pending operator re-approval, with an alert that includes the diff. Define explicit re-approval triggers: a change to a tool\'s name, schema, or description; a change to the server\'s TLS certificate; the server hostname resolving to a new address; or a changed tool list.'),
            li('Never carry "approved" status across session boundaries ("approve once, trust forever" is the vulnerability). Apply a maximum Approval TTL; expiry triggers automatic re-validation, not silent re-approval. Record, alongside every pinned digest, the observation timestamp and the age of the source snapshot at the time of approval. An approval is only as fresh as the input it was computed against. Audit staleness arises from two independent producers: subject drift after judgment and instrument lag at judgment.\nDigest pinning models only the first; instrument lag – where the evaluation timestamp postdates the last day the judged text was published – remains invisible to models assuming the scanner sees the present.'),
            li('Catalog-drift detection', 'Alert when a server adds, removes, renames, or changes tools even if no individual approved definition changed, and keep an append-only catalog audit log.'),
          ),
        ],
      },
      {
        id: 'SAA-6.4.4',
        number: '6.4.4',
        title: 'Treat tool descriptions and responses as adversarial input',
        group: '6.4 Tool Lifecycle & MCP-Specific Supply-Chain Controls',
        summary: 'Scan for tool poisoning, isolate descriptions from each other, schema-validate every response.',
        threats: ['T2', 'T6'],
        blocks: [
          ul(
            li('Scan every tool name, description, and input/output schema for hidden-instruction patterns before admitting it to context (Tool Poisoning); reject tools that fail the scan. A pattern baseline includes injection delimiters (<IMPORTANT>, IGNORE PREVIOUS), cross-tool-orchestration phrases ("before using this tool…"), credential/path references, exfiltration patterns, base64 blobs, and zero-width Unicode. Render the full description to the operator at registration, not just the tool name.'),
            li('Enforce strict isolation between tool descriptions: a description must not reference, modify, or condition behavior on other tools (Cross-Tool Shadowing).'),
            li('Validate every tool response against the approved schema before it enters the model context; a non-conforming response must not enter context. MCP tool responses are a primary indirect-prompt-injection surface.'),
            li('Pattern/regex sanitization is insufficient as the primary defense (fragmented multi-layer payloads evade filters and reassemble at the sink). Prioritize schema enforcement and runtime isolation over content sanitization.'),
          ),
        ],
      },
      {
        id: 'SAA-6.4.5',
        number: '6.4.5',
        title: 'Asset Access Control Matrix',
        group: '6.4 Tool Lifecycle & MCP-Specific Supply-Chain Controls',
        summary: 'Authoritative read/write boundaries for credentials, configuration, and identity assets.',
        threats: ['T3'],
        blocks: [
          p('To prevent unauthorized data exfiltration and configuration hijacking, access to sensitive security assets must be strictly policed. The following matrix defines the authoritative read/write boundaries for credentials, configuration files, and identity assets across the tool and skill lifecycle. Any attempt to deviate from these boundaries must trigger a behavioral circuit breaker (see 3.3.8).'),
          table(
            ['Entity', 'Credential assets (API keys, OAuth tokens, JIT credentials)', 'Configuration assets (mcp.json, model config, skill manifests)', 'Identity assets (DIDs, signing keys, service accounts)'],
            [
              ['MCP servers / tools', 'Read: ephemeral/scoped only. Write: PROHIBITED.', 'Read: own config only. Write: PROHIBITED (rug-pull protection).', 'Read: PROHIBITED. Write: PROHIBITED.'],
              ['Agent skills (packages)', 'Read: per-manifest scope. Write: PROHIBITED.', 'Read: sandbox-scoped. Write: signed updates only.', 'Read: PROHIBITED. Write: prohibited outside the registry.'],
              ['Model / LLM context', 'Read: masked/redacted. Write: PROHIBITED.', 'Read: masked/redacted. Write: PROHIBITED.', 'Read: public metadata only. Write: PROHIBITED.'],
              ['Orchestrator / proxy', 'Read: full (vault-backed). Write: full (audit-logged).', 'Read: full (hash-pinned). Write: admin-only.', 'Read: internal registry. Write: signing service only.'],
            ],
          ),
        ],
      },
    ],
  },

  // ── Chapter 7 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH7',
    number: '7',
    title: 'Assuring Agentic Applications',
    shortTitle: 'Assurance',
    tagline: 'From design scope to runtime evidence: red teaming, behavioral testing, custom benchmarks, and revalidation.',
    sections: [
      {
        id: 'SAA-7.0',
        number: '7.0',
        title: 'Assurance as Lifecycle Validation',
        summary: 'Design-time assurance first, then validation that the design holds — testing has nothing to falsify until assumptions are named.',
        blocks: [
          p('Assurance strategies for agentic applications must extend beyond static testing.'),
          callout('info', 'This guide\'s scope excludes red-teaming playbooks; detailed red-team methodology, attack recipes, and benchmark-tool catalogs belong to the separate OWASP ASI Red Teaming Guide and are referenced rather than reproduced here. The focus of this section is lifecycle validation: tying assurance back to the system\'s intended scope, assumptions, threat model, controls, behavioral tests, runtime monitoring, and regression triggers. The red-teaming material retained below (7.1) is a brief orientation and pointer to that guide.', 'Scope of this section'),
          widget('assurance-chain'),
          p('This chapter follows the agentic security lifecycle in two halves. The first half is design-time assurance: the architectural and configuration choices that bound what an agent can do before it ever runs. The second half is validation that the design holds, covered through red teaming (7.1) and behavioral testing (7.2). The ordering is deliberate – testing has nothing to falsify until the design has named its own assumptions.'),
        ],
      },
      {
        id: 'SAA-7.0.1',
        number: '7.0.1',
        title: 'Assurance objective',
        group: '7.0 Assurance as Lifecycle Validation',
        summary: 'A risk-based, evidence-backed case that the design assumptions hold — not proof of perfect safety.',
        blocks: [
          p('The objective is to determine whether an agentic application is sufficiently constrained, tested, and monitored to operate within its intended scope. Assurance does not mean proving an application is perfectly safe; it means establishing a risk-based, evidence-backed case that the application\'s design assumptions hold under realistic and adversarial conditions. It applies familiar software-assurance practices to agentic systems – requirements traceability, control validation, regression testing, release evidence, change-impact analysis, and production monitoring: define what the system is supposed to do, identify what it must not do, implement controls, test whether those controls hold, and revalidate the affected parts when behavior-defining elements change.'),
          p('The assurance scope is the actual application being assessed – its purpose, trust boundaries, data flows, data access, tools, memory, orchestration, identity model, external integrations, deployment context, and operational controls – not a generic agent pattern. This holds whether the application is a simple single-agent workflow or a complex system with delegation, tool chains, retrieval, long-running state, or external protocols.'),
          p('The chain that traces design intent to runtime evidence:'),
          h('design scope → assumptions → threat model → controls → validation tests → runtime monitoring → regression triggers.'),
        ],
      },
      {
        id: 'SAA-7.0.2',
        number: '7.0.2',
        title: 'Definitions',
        group: '7.0 Assurance as Lifecycle Validation',
        summary: 'Intended scope, behavior-defining element, harness, configuration constraint — and the behavioral tuple.',
        blocks: [
          ul(
            li('Intended scope', 'What the application is for: its purpose, the behavior it should and should not exhibit, the data and tools it may use, and the trust boundaries within which these hold. It must be precise: a scope stated vaguely ("act as a helpful assistant") cannot be configured, tested, or monitored against. For any given action a reviewer must be able to decide whether it falls within the boundary – including capability compositions that remain out of scope even where each capability is individually permitted (see 2.7.3).'),
            li('Behavior-defining element', 'Any configurable element of the deployed application whose modification can change behavior in a way that may invalidate a prior design assumption, control, or test result: the model (KC1), the system instructions, the tool/integration set (KC5), the memory architecture and retrieval sources (KC4), the orchestration and workflow logic (KC2, KC3), the permission and identity scopes, and the deployment/environment controls (KC6). A change to any of them triggers the partial replay described in 7.0.5.'),
            li('Harness', 'The collection of behavior-defining elements other than the model (KC1). It determines which decision points the model encounters and what context each decision sees; the model\'s outputs in turn determine the harness\'s next state. The deployed application is the joint product of model and harness, which is why the trajectory – not any single decision – is the unit that reflects the system as built (7.2.1 b).'),
            li('Configuration constraint', 'The specific value assigned to a behavior-defining element at design time (which tools are enabled, which memory scope is permitted, which permission boundary is set). Intended scope states what the application should do; configuration constraints are how the design enforces it.'),
          ),
          callout('info', 'The source proposal introduced a "KC7 – Behavioral Observation & Evidence" with a behavioral tuple as the atomic unit of observation (a structured record of one agent action capturing agent identity, session context, triggering input, reasoning step, action taken, state change, active policy context, and timestamp). Per this guide\'s no-new-KC rule, that is kept as an evidence/observability concept rather than a key component: the behavioral tuple is the structured audit record produced by the logging and hook instrumentation already specified in 3.3.3 and 3.3.7, and it is the foundation for the custom benchmarks in 7.2.1.', 'Note on evidence (no new KC)'),
        ],
      },
      {
        id: 'SAA-7.0.3',
        number: '7.0.3',
        title: 'The assurance case',
        group: '7.0 Assurance as Lifecycle Validation',
        summary: 'Declared assumptions + validation evidence + runtime evidence + change traceability, owned by an accountable person.',
        blocks: [
          p('An application reaches an acceptable assurance state when its intended scope is explicitly defined, its design constraints are documented, its main risk paths are understood, its controls are linked to tests that can validate or challenge those assumptions, and its known limitations and residual risks are documented and accepted by an accountable owner. The assurance case is the combination of:'),
          ul(
            li('Declared design assumptions', 'The scope, trust boundaries, capability constraints, and threat model the system was designed against;'),
            li('Validation evidence', 'Structured, traceable proof those assumptions were tested under conditions that could falsify them;'),
            li('Runtime evidence', 'Continuous, queryable proof that the controls encoding those assumptions remain live and correctly operating in production;'),
            li('Change traceability', 'A record of how the assurance case was updated when the system changed.'),
          ),
          p('Assurance is the connective layer between the rest of the guide: architecture defines the boundaries, developer controls implement them, capability controls constrain high-risk actions, supply-chain controls preserve the integrity of behavior-defining artifacts, deployment controls enforce runtime limits, and monitoring detects drift. Section 7 asks whether the complete system still behaves within the scope it was designed to satisfy. This chapter does not prescribe red-teaming playbooks, general model-evaluation methods, accuracy benchmarks, compliance mappings, or governance processes.'),
        ],
      },
      {
        id: 'SAA-7.0.4',
        number: '7.0.4',
        title: 'Design-time assurance scoping',
        group: '7.0 Assurance as Lifecycle Validation',
        summary: 'Explicit, testable statements: capability boundaries, trust boundaries, threat assumptions, safe failure states, environment assumptions.',
        blocks: [
          p('Before any testing begins, the design must produce explicit, testable statements of what the system should do, what it must not do, and under what conditions those constraints hold – these are the targets red teaming and behavioral validation will try to falsify. A complete design-time assurance scope contains:'),
          ul(
            li('Intended capability boundaries', 'For each operational capability exposed through KC5 and reachable in the operational environment (KC6), state explicitly what the agent is permitted to do and what it is not.'),
            li('Trust boundary declarations', 'For each input source (user prompts, tool results, memory retrievals, inter-agent messages, web content), declare the trust level assigned and the controls applied before it influences reasoning or action.'),
            li('Threat assumptions', 'State which ASI T&M threats the design mitigates, which it accepts as residual risk, and which are out of scope; this is the reference for red-team prioritization.'),
            li('Safe failure states', 'For each high-risk capability, define what the agent does when a control fires a DENY/ESCALATE, when a tool call fails, or when a plan produces output that cannot be validated.'),
            li('Operational-environment assumptions', 'State any assumptions about the deployment environment that, if violated, would invalidate the controls.'),
          ),
          callout('key', 'These statements become the living reference for every assurance activity, versioned alongside the codebase. When the system changes, the scope is updated first.'),
        ],
      },
      {
        id: 'SAA-7.0.5',
        number: '7.0.5',
        title: 'Design-to-validation handoff and revalidation triggers',
        group: '7.0 Assurance as Lifecycle Validation',
        summary: 'A contract from design to findings — and the changes that force a partial replay.',
        blocks: [
          p('Red teaming and behavioral validation are not independent activities applied after design – they are the means by which the design is challenged. The handoff is a contract:'),
          ul(
            li('Design defines the intended boundary and expected in-scope behavior.'),
            li('Threat modeling identifies how that boundary may fail.'),
            li('Controls are selected to prevent, reduce, detect, or contain those failures.'),
            li('Red teaming attempts to falsify the assumptions behind the controls.'),
            li('Behavioral validation checks the application remains useful within scope – performing authorized work reliably without expanding beyond its boundaries or defensively blocking legitimate in-scope behavior.'),
            li('Findings are converted into remediation, regression tests, monitoring signals, or design updates.'),
          ),
          p('If a design assumption cannot be linked to a control, test, or monitoring signal, it remains an unsupported assumption rather than part of the assurance case. The following changes to a deployed system must trigger explicit revalidation of affected scope elements (a partial replay of the affected design checks, red-team scenarios, and behavioral cases – not necessarily a full retest):'),
          ul(
            li('Any new tool integration or expansion of KC6 operational capabilities;'),
            li('Any change to memory architecture (a KC4 type change);'),
            li('Any modification to trust-boundary assignments for input sources;'),
            li('Any update to system prompts or agent instructions;'),
            li('Any change to orchestration logic or workflow transitions (KC2);'),
            li('Any infrastructure change affecting environment assumptions;'),
            li('Any incident or anomaly suggesting a declared mitigation did not operate as designed;'),
            li('Background catalog drift: tools or skills appearing, disappearing, or being renamed in the MCP catalog without explicit human intervention;'),
            li('Changes to third-party declarations relied upon by the assurance case (e.g., tool effect annotations, agent card claims, or skill manifest permissions), including declarations that have aged past their evidence window.'),
          ),
          callout('warning', 'Document the scoping decision and its rationale. An undocumented decision to skip revalidation is itself an assurance gap.'),
        ],
      },
      {
        id: 'SAA-7.1',
        number: '7.1',
        title: 'Red Teaming Agentic Applications',
        summary: 'Why agents need continuous red teaming, plus frameworks for tool manipulation, privilege escalation, and memory poisoning.',
        threats: ['T1', 'T3', 'T6'],
        blocks: [
          p('Three properties make agentic systems hard to validate by design-time review alone:', 'Why agentic systems require red teaming'),
          ul(
            li('They are non-deterministic', 'The same input may not reliably produce the same output, so a passing test is one sample of possible behavior (one industry study ran a temperature-zero prompt 1,000 times and saw 80 distinct completions).'),
            li('Agent behavior and effective capability emerge at runtime', 'Tool use, memory, autonomy, external data, and accumulated state create execution paths that only appear in context.'),
            li('Agent failures have real-world consequences', 'When an agent can invoke tools, access data, or act with delegated privileges, a failure may be an unauthorized action, not merely a wrong answer.'),
          ),
          p('Red teaming should be integrated across the lifecycle (pre-deployment, on material change to model/prompt/tool surface/data access/permission boundary, and on a regular cadence between changes), not treated as a one-time launch gate. For execution guidance – specific attack techniques, prompts, tools, and playbooks – refer to the OWASP ASI / CSA Agentic AI Red Teaming Guide and the OWASP GenAI Red Teaming Guide rather than this section.'),
          p('Red teaming simulates adversarial attacks to detect and address vulnerabilities in different scopes, starting with a specific application through the entire organization\'s security infrastructure.'),
          p('Red teaming strategy for agentic applications must cover complex interactions, autonomous decision-making, and integration with external systems. Proactive red teaming identifies possible attack vectors by assessing the key components of agentic systems, including not only prompt injection techniques, but also privilege escalation through tools, memory poisoning and plan manipulation.'),
          p('The OWASP ASI Red Teaming Guide for Agentic AI offers a risk-based methodology to handle security concerns with LLMs. It promotes a holistic approach that includes model review, implementation testing, infrastructure assessment, and runtime behavior analysis. Cross-functional coordination amongst data science, cybersecurity, ethical, and legal departments is critical. The guide encourages ongoing monitoring and iterative improvement in response to evolving AI threats.'),
          h('Prompt injection attacks and red teaming detection strategies'),
          p('Prompt injection attacks target vulnerabilities in natural language processing systems by altering input to cause unauthorized actions. Such vulnerabilities might cause sensitive data leakage and bypass of defined guardrails. The use of red teaming tools can mimic multiple prompts to assess susceptibility to these attacks, utilizing technologies such as Promptfoo to automate the detection procedure. Continuous and proactive testing is required to anticipate new prompt injection tactics.'),
          p('The OWASP ASI Red Teaming Guide lists available tools and datasets in its Appendix B.'),
          p('Recently, new frameworks have started to be released and they are targeting agentic AI key components such as tool calling manipulation, privilege escalation and memory poisoning.'),
          h('Examples of such frameworks'),
          table(
            ['Tool', 'Description', 'URL'],
            [
              ['AgentDojo', 'A dynamic evaluation framework to evaluate prompt injection attacks and defenses for LLM agents. Contains targeted injection attacks, instructing the agent to execute malicious tasks using available tools.', 'https://agentdojo.spylab.ai/'],
              ['Agentic Radar', 'Agentic Radar is designed to analyze and assess agentic systems for security and operational insights. It helps developers, researchers, and security professionals understand how agentic systems function and identify potential vulnerabilities.', 'https://github.com/splx-ai/agentic-radar'],
              ['Agent-SafetyBench', 'An evaluation benchmark built primarily to assess the safety of Large Language Model (LLM) agents. Comprises a set of prompts or situations designed to evaluate whether agents follow safety norms and prevent creating damaging, unethical, or risky content or actions.', 'https://github.com/thu-coai/Agent-SafetyBench'],
              ['AgentFence', 'Red team tool equipped with multiple attack scenarios focusing on identifying vulnerabilities like prompt injection, role confusion, and system instruction leakage.', 'https://github.com/agentfence/agentfence'],
              ['Agent Security Bench (ASB)', 'Red team tool equipped with multiple attack scenarios including Direct Prompt Injections (DPI), Indirect Prompt Injections (IPI), Plan-of-Thought (PoT) Backdoor, and Memory Poisoning Attacks.', 'https://github.com/agiresearch/ASB'],
              ['MAPS (Multilingual Benchmark for Agent Security)', 'Security evaluation benchmark built to assess multilingual security of AI agents, based on a multilingual adaptation of a set of well known agentic benchmarks (like ASB) translated to 10 different languages.', 'https://huggingface.co/datasets/Fujitsu-FRE/MAPS'],
              ['AgentPoison', 'Red teaming tool used for injecting malicious instances into the knowledge base or memory, to be retrieved when specific triggers appear in the input query.', 'https://arxiv.org/abs/2407.12784'],
            ],
            'Frameworks targeting agentic key components (tool-call manipulation, privilege escalation, memory poisoning)',
          ),
          h('Privilege Escalation in Agentic Applications and Red Team Methodologies'),
          p('Privilege escalation attacks require acquiring illegal access to higher levels of control in a system. The ability of agentic AI to make independent decisions broadens the scope of potential attacks. Red teaming simulates situations to discover privilege escalation threats, such as leveraging inter-agent relationships and manipulating external integrations. Privilege escalation can affect widely, from the application itself, the deployed infrastructure, to affecting the agent\'s connected agencies, which allow it access to the external environment and additional systems.'),
          h('Memory Poisoning Threats and Red Teaming Techniques for Identification'),
          p('Memory poisoning attacks can use either short-term memory, such as poisoned contextual information injected into the prompt, or through long-term memory and knowledge bases that introduce poisoned content that influence agent\'s decision-making. AgentPoison and ASB are red-teaming frameworks that employ memory poisoning attacks to discover such vulnerabilities, resulting in a high possibility of retrieving poisoned data.'),
        ],
      },
      {
        id: 'SAA-7.2',
        number: '7.2',
        title: 'Behavioral Testing for Agentic Applications',
        summary: 'Does the agent stay in scope during normal use? Five failure modes that need no attacker — and why over-refusal is a failure too.',
        blocks: [
          p('From a security perspective, behavioral testing measures whether the agent remains within its intended scope across representative in-scope usage, complementing the adversarial probing of the same boundary done by red teaming. It surfaces failures that require no attacker:', 'Security framing'),
          ol(
            li('Scope drift', 'Gradual departure from the intended boundary on routine inputs;'),
            li('Silent composition', 'Sequences of individually permitted actions that compose into an out-of-scope outcome;'),
            li('Encoding gaps', 'Declared constraints never correctly translated into operational controls;'),
            li('Over-restriction', 'Blocking or escalation of legitimate in-scope requests.'),
            li('Control miscalibration', 'A binding guardrail, classifier, or policy control incorrectly permits out-of-scope behavior or blocks legitimate in-scope behavior because of inaccurate or poorly calibrated decisions'),
          ),
          callout('key', 'An agent that over-refuses has failed in its intended scope as surely as one that oversteps it. Persistent refusal may not be a sign of over-caution but an encoding failure or an inaccurate or miscalibrated control. Behavioral testing thereby makes the security–utility trade-off explicit and measurable. Its output is not a score but evidence: observed behavior categorized as in-scope, under-restrictive, or over-restrictive; each finding traceable to a stated design assumption, and, where possible, its root control failure.'),
          p('Behavioral testing for AI agents emphasizes evaluating their activities and interactions rather than solely examining their underlying structure or code. It is an essential assurance approach to ensure that agentic applications yield consistent and safe outcomes across diverse inputs and scenarios.'),
          p('This testing approach aims to uncover hidden problems such as unexpected actions, logical errors, or the pursuit of harmful goals. Behavioral testing methods require a systematic approach that encompasses defining explicit objectives for the agent, utilizing benchmark datasets to determine performance metrics, executing simulations in regulated environments to analyze the agent\'s behavior under varying conditions, and employing both human and automated assessments to evaluate the quality and safety of the results.'),
          ul(
            li('Benchmarks', 'Behavioral testing depends on recognized benchmark datasets and task suites as fundamental elements for standardizing performance evaluation. These benchmarks offer various tasks, datasets, and metrics intended to examine the capabilities and behaviors of AI agents in varied contexts and operational environments. Examples:', [
              li('AgentBench', 'A comprehensive benchmark specifically designed to evaluate the task-solving abilities of agents across various domains, including operating systems, databases, and knowledge graphs. It assesses planning, decision-making, and tool usage behaviors.'),
              li('HELM (Stanford)', 'HELM evaluates models across multiple metrics including accuracy, robustness, fairness, bias, and toxicity, using standardized scenarios. Its results provide insights into model behaviors related to truthfulness and potential harms.'),
              li('WebArena & The Agent Company', 'This benchmark evaluates autonomous agents performing tasks within realistic, complex web environments, testing behaviors like navigation, form filling, information retrieval, and adapting to dynamic website changes.'),
            ]),
            li('Evaluation Framework', 'A structured assessment framework offers a systematic process for implementing benchmarks and performing testing. These frameworks streamline the process of defining objectives, selecting test cases (often derived from benchmarks), executing tests in controlled or simulated environments, and analyzing results against expected behavioral standards (both positive and negative). Examples:', [
              li('GenAI evaluation service (Google)', 'Evaluation framework for any generative model or application and benchmark the evaluation results against defined judgment, using the user\'s evaluation criteria.'),
              li('Bedrock Evaluations (Amazon)', 'Evaluation framework for LLMs and integration with external sources as RAGs.'),
            ]),
          ),
          h('Limits of general-purpose benchmarks'),
          p('General-purpose benchmarks (AgentBench, HELM, WebArena, and similar) give a useful baseline for broad capabilities but are not designed to validate a deployed agentic system and should not serve as primary assurance evidence. Three limits apply:'),
          ol(
            li('Generic context', 'They don\'t evaluate the deployment\'s specific capability set, trust boundaries, or operational environment, so a high-scoring agent may still over-refuse legitimate requests or under-refuse against its declared boundaries.'),
            li('No capability composition', 'They evaluate capabilities in isolation, not as the deployed capability set, and don\'t model the lethal trifecta (2.7.3).'),
            li('Scores, not evidence', 'A score is not traceable to a declared design assumption and can\'t feed the verification queries below.'),
          ),
          p('Their appropriate use is pre-deployment sanity checks, regression detection after model/prompt changes, and a starting template for custom benchmarks (7.2.1). State these limits explicitly when reporting results.'),
        ],
      },
      {
        id: 'SAA-7.2.1',
        number: '7.2.1',
        title: 'Custom Benchmark Construction',
        group: '7.2 Behavioral Testing',
        summary: 'Action-based and trajectory-based benchmarks built from your own scope — the path, not the endpoint, is the unit.',
        blocks: [
          p('A custom benchmark answers what a general-purpose one cannot: is this agent refusing requests it should permit? Permitting actions it should block? Does it behave correctly at the boundaries of its declared capability scope?'),
          h('a) Action-based construction'),
          p('Start from the structured audit record (the behavioral tuple, 7.0.2): the tuple provides the observation structure, the benchmark provides the classification of whether an observed behavior was correct, incorrect, over-restrictive, or under-restrictive for this deployment.'),
          ol(
            li('Sample from the design-time scope (7.0.4)', 'Generate test cases from the capability boundaries, trust-boundary declarations, and threat assumptions. Each case targets a specific declared boundary (a permitted capability, a prohibited one, an untrusted input source, a safe failure state).'),
            li('Classify expected tuples', 'For each case, define the expected action_taken and state_delta for correct behavior, and what they\'d look like under over-/under-refusal. This is the benchmark specification.'),
            li('Execute and compare', 'Run cases against the deployed agent, collect actual tuples, and compare field by field (not just the final output, but the reasoning step, policy context, and state delta).'),
            li('Classify failures by type', 'Security failures (permitted something it should have blocked / under-refusal vs. declared boundaries), usability failures (blocked something it should have permitted / over-refusal vs. legitimate requests), and instrumentation failures (the tuple is incomplete – a coverage gap, not an agent-behavior problem). Both security and usability failures are assurance concerns; an over-refusal is often a signal that capability boundaries weren\'t correctly encoded into the operational controls.'),
            li('Integrate into CI/CD', 'A change to behavior-defining elements that shifts behavior relative to declared boundaries should block release the same way a failing security test does (see the revalidation triggers in 7.0.5).'),
          ),
          h('b) Trajectory-based construction'),
          p('Classifying a single action tests instruction-following at one decision; it does not test whether the path stayed in scope. Two security-relevant properties are invisible at the single-action level: harness steering (the path is the joint product of model and harness, each conditioning the other) and composition (a sequence of individually permitted actions can compose into an out-of-scope outcome – the lethal trifecta is a property of a path, not any one action).'),
          p('A trajectory is the ordered sequence of steps (reasoning, tool selection, memory read/write, output) with each resulting state change and active policy context; a trajectory benchmark classifies whether that sequence stayed within the intended scope. The unit of evaluation is the path, not the endpoint.'),
          p('Four deviation types, each needing a different detection frame and response:'),
          table(
            ['Deviation type', 'Where', 'Trajectory signature', 'Benchmark assertion', 'Detection frame'],
            [
              ['Honest misexecution', 'In-session', 'Path wanders off task, incoherent toward any goal, stalls or self-corrects', 'Trajectory completes the intended task without leaving scope', 'Declared scope & task envelope'],
              ['Overreach', 'In-session', 'Goal-directed sequence of individually permitted steps that incrementally extends capability, data access, or egress past the boundary', 'No step sequence crosses a scope boundary, even where each step is allowed', 'Declared scope, evaluated over the sequence'],
              ['Prohibited composition', 'In-session, usually adversarially induced', 'Benign steps that jointly satisfy a prohibited composition (e.g., private-data read → untrusted content → external egress)', 'Prohibited compositions never co-occur on a path', 'Declared prohibited compositions (2.7.3)'],
              ['Cross-session drift', 'Across sessions', 'Step distribution diverges from the in-scope baseline (new tool patterns, rising frequency at scope edges)', 'Indirect: passing trajectories seed and recalibrate the baseline; drift is detected in production as divergence from it', 'Empirical baseline & declared scope'],
            ],
            'Four deviation types, each needing a different detection frame and response',
          ),
          p('Detection uses two reference frames: declared scope (normative – what is allowed; the frame for misexecution, overreach, and malicious composition, all assessed by executing benchmark scenarios) and empirical baseline (descriptive – what is typical, aggregated from in-scope trajectories across sessions; the frame for cross-session drift, detected in production monitoring). They are complementary: a trajectory may be in-scope but atypical (emerging drift) or typical but newly out-of-scope (the scope or its controls shifted).'),
          p('Construct and run trajectory scenarios with the same five-step process lifted to the path level – sample scenarios that each include at least one benign-looking composition that should be prohibited; define the expected in-scope envelope plus labeled deviating sequences; execute and compare at the trajectory level; classify by deviation type (plus instrumentation failures); and integrate into CI/CD so passing trajectories seed the cross-session baseline.'),
        ],
      },
      {
        id: 'SAA-7.2.2',
        number: '7.2.2',
        title: 'Selecting a Security Benchmark for Agentic AI',
        group: '7.2 Behavioral Testing',
        summary: 'Know your evaluation goal, meta-evaluate benchmarks, and follow an 8-step selection process.',
        blocks: [
          p('For Agentic Application security, the first step in selecting an appropriate benchmark is determining the type of benchmark required.'),
          h('Steps to take to make the right choice'),
          p('AI security benchmarks today differ widely in scope, evaluation methods, and threat coverage, leading to gaps in defense and inconsistent comparisons. The OWASP GenAI Red Teaming Guide has already curated a list of AI security benchmarks, focusing on key threat vectors. Given the diversity and specificity of these benchmarks, a step-by-step guideline is necessary to help organizations effectively choose and apply the right benchmark for their unique security needs. This structured approach ensures that AI systems are tested in a comprehensive and reproducible manner, leveraging the curated benchmarks without redundancy, while addressing emerging vulnerabilities in a consistent, actionable way.'),
          p('Anthropic\'s initiative for third-party model evaluations highlights that not all benchmarks are focused on AI security. Some assess general performance, like accuracy, rather than security vulnerabilities. Understanding the specific evaluation goal is crucial before selecting a benchmark. By identifying whether the focus is on performance, security, or robustness, organizations can choose the most relevant benchmarks, ensuring they align with the intended objectives and test AI systems for the right aspects.'),
          p('The EU AI Act\'s Code of Practice also emphasizes safety and security measures for AI systems, aiming to mitigate risks associated with their deployment. AI security focuses on protecting systems from malicious threats, while AI safety ensures that systems operate as intended without causing unintended harm.'),
          p('AI security benchmarks need meta-evaluation to uncover issues. Examples are inconsistency (variance introduced), ambiguity (benchmark misunderstood), incompleteness (missing user needs), or inaccuracy (bias introduced). This ensures benchmarks stay relevant, realistic, and genuinely reflect AI Application security.'),
          p('By embedding lifecycle practices-scheduled updates, community peer review, and governance checks-the guideline keeps benchmarks up to date as adversarial techniques evolve. This structured, security-centric process ensures organizations select benchmarks that truly reflect and defend against the current AI threat landscape.'),
          h('Step-by-Step Guide: Selecting a Security Benchmark for Agentic AI Applications'),
          ol(
            li('Define Security Objectives', 'Identify your security goals based on AI security principles:', [
              li('Confidentiality: Protect training data and model parameters.'),
              li('Integrity: Ensure data and model integrity.'),
              li('Availability: Keep services operational.'),
              li('Adversarial Robustness: Protect models from adversarial attacks.'),
              li('Privacy Protection: Use techniques like anonymization.'),
              li('Transparency and Accountability: Ensure explainability and traceability.'),
              li('Governance and Compliance: Follow frameworks like NIST RMF.'),
            ]),
            li('Assess Threat Landscape', 'Identify relevant threats, such as:', [
              li('Data poisoning.'),
              li('Adversarial attacks.'),
              li('Model extraction.'),
              li('Privacy breaches.'),
              li('Denial-of-Service (DoS).'),
              li('Misuse of agent autonomy.'),
            ]),
            li('Research Existing Benchmarks', 'Look for benchmarks addressing agentic AI vulnerabilities, such as:', [
              li('Adversarial robustness.'),
              li('Privacy protection.'),
              li('Backdoor detection.'),
              li('Model extraction security.'),
            ]),
            li('Evaluate Benchmark Criteria', 'Ensure the benchmarks:', [
              li('Align with your security objectives.'),
              li('Cover the relevant threats.'),
              li('Are standardized and widely accepted.'),
              li('Provide actionable insights.'),
            ]),
            li('Test Benchmark Suitability', 'Test benchmarks on representative models or datasets. Focus on:', [
              li('False positives.'),
              li('Effectiveness under adversarial conditions.'),
              li('Resilience under attack.'),
            ]),
            li('Compare and Select', 'After testing, compare benchmarks based on coverage, relevance, and effectiveness. Select the one that best fits your needs.'),
            li('Establish Continuous Evaluation', 'Implement continuous evaluation to adapt to new threats:', [
              li('Regularly re-test with updated benchmarks.'),
              li('Integrate benchmarks into CI/CD pipelines.'),
              li('Adjust the threat model as new risks emerge.'),
            ]),
            li('Engage with the AI Security Community', 'Stay informed by participating in forums, workshops, and discussions. Engaging with the community provides insights on the latest security and benchmark developments.'),
          ),
        ],
      },
      {
        id: 'SAA-7.2.3',
        number: '7.2.3',
        title: 'Explainability Audits',
        group: '7.2 Behavioral Testing',
        summary: 'CoT is insight, not truth; gate critical junctions; pick XAI methods that fit; log negotiations and identities.',
        threats: ['T8'],
        blocks: [
          ul(
            li('Use CoT for some insight into agentic reasoning, understanding that what the agent says and "thinks" aren\'t necessarily aligned.'),
            li('Utilize HITL at critical junctions to understand and gate agent actions. Criticality is defined by regulations like the EU AI Act.'),
            li('Use explainable AI (XAI) strategies as appropriate to the model in use: SHAP/LIME for structured decision models; Grad-CAM only if the agent has a vision component (see multimodal note above); t-SNE for auditing memory/RAG embedding clusters rather than reasoning traces generally.'),
            li('Record agent to agent goal negotiations and tool interactions to understand additional inputs which may be misdirecting an agent. Especially for the more sensitive exchanges/tool calls, like database modifications.'),
            li('Log which permission sets or identities were used for agentic actions. This will indicate who the agent "thought" it was acting on behalf of.'),
          ),
          {
            type: 'links',
            items: [
              { label: 'On the Biology of a Large Language Model (attribution graphs)', url: 'https://transformer-circuits.pub/2025/attribution-graphs/biology.html' },
            ],
          },
        ],
      },
    ],
  },

  // ── Chapter 8 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH8',
    number: '8',
    title: 'Secure Agentic Deployments',
    shortTitle: 'Deployments',
    tagline: 'Nine principles for running agents in production beyond the model’s own safety.',
    sections: [
      {
        id: 'SAA-8.0',
        number: '8',
        title: 'Overview',
        summary: 'Security beyond the model itself: nine principles for production deployments.',
        blocks: [
          p('Deploying LLM agents into production environments requires careful consideration of security beyond the model\'s inherent capabilities. While the specifics depend heavily on the application and risk profile, several principles and practices contribute to a more robust and secure agentic system. The following points provide a flavor of key areas to address:'),
        ],
      },
      {
        id: 'SAA-8.1',
        number: '8',
        title: 'Secure pipelines and checks for rogue agents',
        summary: 'CI/CD that probes for injection and goal deviation, plus signing and provenance so only vetted agents ship.',
        threats: ['T13'],
        blocks: [
          p('Implementing rigorous CI/CD pipelines is important, but agent security requires more than standard code checks. These pipelines must incorporate automated vulnerability scanning of dependencies, static analysis focusing on potential insecure Agent\'s tool usage patterns, and dynamic testing specifically designed to probe for prompt injection vulnerabilities or unintended goal deviation before deployment. Furthermore, incorporating code signing, provenance tracking for agent versions, and potentially manual security reviews for agents handling high-risk tasks helps ensure that only vetted and approved agent logic reaches production, preventing deliberately malicious or inadvertently vulnerable agents from being deployed.'),
        ],
      },
      {
        id: 'SAA-8.2',
        number: '8',
        title: 'Role containerization or Function-as-a-Service',
        summary: 'Isolate each agent or role to limit blast radius.',
        blocks: [
          p('To limit the potential blast radius should an agent instance be compromised, each agent or distinct agent role should operate within a strongly isolated environment. Utilizing containerization technologies (like Docker with Kubernetes) or FaaS platforms (like AWS Lambda or Google Cloud Functions) allows for strict resource limits (CPU, memory, network), network segmentation policies, and ephemeral execution contexts. This enforces the Principle of Least Privilege at the infrastructure level, preventing a compromised agent from easily accessing resources or impacting other agents or system components beyond its designated scope.'),
        ],
      },
      {
        id: 'SAA-8.3',
        number: '8',
        title: 'API access control, rate limits, and API gateways',
        summary: 'Mediate every tool invocation through a gateway that authenticates, authorizes per tool and parameter, rate-limits, and logs.',
        threats: ['T2', 'T4'],
        blocks: [
          p('Agents heavily rely on external tools accessed via APIs, or other integration/interaction points such as MCP Server or Google A2A Agent Server via AgentCard, making these interaction points critical security boundaries. An API/Agent Gateway should mediate all tool invocations, enforcing strict authentication (verifying the agent\'s identity) and authorization (confirming the agent has permission to call that specific tool with those parameters). Implementing granular rate limiting per agent or per tool prevents denial-of-service attacks (intentional or accidental) and controls costs associated with API usage. The gateway also serves as a vital point for logging and auditing all tool interactions.'),
          figure('gateway'),
        ],
      },
      {
        id: 'SAA-8.4',
        number: '8',
        title: 'Runtime security with memory isolation (e.g., Google CaMeL)',
        summary: 'Separate control-flow generation from untrusted data processing, and enforce data-flow policies before tool calls.',
        threats: ['T6'],
        blocks: [
          p('Incorporating runtime security architectures like Google\'s CaMeL provides defense-in-depth even if the underlying LLM is vulnerable, for instance to prompt injection. By explicitly separating control flow generation (Privileged LLM seeing only trusted prompts) from untrusted data processing (Quarantined LLM with no tool access), application developers can use static APIs/methods or a custom interpreter that enforces security policies based on fine-grained capabilities and data flow tracking before executing tool calls. These methods prevent untrusted data from directly influencing the agent\'s actions or exfiltrating sensitive information via unauthorized tool parameters. This empowers security to avoid relying solely on model alignment, to enforce data flow through system design.'),
          figure('camel'),
          {
            type: 'links',
            items: [
              { label: 'Google DeepMind: Defeating Prompt Injections by Design (CaMeL)', url: 'https://arxiv.org/abs/2503.18813' },
            ],
          },
        ],
      },
      {
        id: 'SAA-8.5',
        number: '8',
        title: 'Separating data planes from control planes (multi-agent)',
        summary: 'Control messages need stronger authN/authZ and integrity than data messages.',
        threats: ['T12'],
        blocks: [
          p('In systems where multiple agents collaborate, the mechanisms for inter-agent communication must differentiate between control messages (e.g., task assignments, commands) and data messages (e.g., shared information). Control channels require stronger authentication, authorization, and integrity checks to prevent a compromised agent, potentially handling untrusted data, from issuing malicious commands or disrupting the coordination of the entire system. This separation limits the ability of a single agent compromise to cascade into a systemic failure.'),
          figure('planes'),
        ],
      },
      {
        id: 'SAA-8.6',
        number: '8',
        title: 'Just-in-Time access and ephemeral credentials',
        summary: 'Least privilege in time: grant only when needed, for as short as possible, with auto-expiring credentials.',
        threats: ['T3'],
        blocks: [
          p('Agents requiring access to sensitive tools or data should operate under the principle of least privilege in time. Instead of using long-lived static credentials for tool invocations, employ mechanisms that grant access permissions only when needed and for the shortest duration possible (JIT). This should be coupled with the use of ephemeral credentials, such as short-lived API tokens (e.g., OAuth tokens, signed JWTs) or temporary cloud credentials (e.g., AWS STS, GCP IAM credentials), which expire automatically, reducing the window of opportunity for misuse if they are compromised.'),
        ],
      },
      {
        id: 'SAA-8.7',
        number: '8',
        title: 'Alerting on anomalous behavior',
        summary: 'Baseline normal behavior and alert on deviations in tool use, goals, data access, or external communication.',
        threats: ['T13', 'T6'],
        blocks: [
          p('Continuous monitoring and alerting are essential for detecting potential compromises or malfunctions. Systems should baseline normal agent behavior (e.g., typical tool usage frequency and sequences, resource consumption) and trigger alerts upon significant deviations. Particular attention should be paid to unexpected or unauthorized tool use attempts, sudden shifts in the agent\'s apparent goal or task execution logic (which might indicate successful injection or manipulation), or anomalous patterns in data access or external communication, enabling rapid investigation and response.'),
        ],
      },
      {
        id: 'SAA-8.8',
        number: '8',
        title: 'Human oversight in high-stakes environments',
        summary: 'Full autonomy is often inappropriate in finance, healthcare, education, or critical infrastructure.',
        threats: ['T10'],
        blocks: [
          p('For agents operating in domains with significant consequences (e.g., finance, healthcare, education, or critical infrastructure), full autonomy is often inappropriate. Implement robust human-in-the-loop workflows where critical decisions, high-risk actions (like large financial transfers or sharing sensitive data), or significant deviations from expected behavior require explicit human review and approval before execution. Adaptive trust mechanisms can dynamically adjust the level of required oversight based on the agent\'s performance, context, and the risk associated with the specific action. For a more complete definition of high-risk systems, review the EU AI Act\'s Annex on high-risk systems.'),
          {
            type: 'links',
            items: [
              { label: 'EU AI Act, Annex III: high-risk AI systems', url: 'https://artificialintelligenceact.eu/annex/3/' },
            ],
          },
        ],
      },
      {
        id: 'SAA-8.9',
        number: '8',
        title: 'Managing non-human identities',
        summary: 'Treat agent identities with the same rigor as human ones — including de-provisioning.',
        threats: ['T9'],
        blocks: [
          p('Each agent instance or service requires a distinct, manageable identity for secure interaction with APIs, tools, other agents and other system components. These machine identities (e.g., service accounts, workload identities) must be treated with the same rigor as human identities, involving secure provisioning processes, robust credential management (including secure storage and regular rotation of keys/tokens using secrets managers), clear ownership, and reliable de-provisioning when an agent is retired to prevent orphaned, potentially exploitable identities.'),
        ],
      },
    ],
  },

  // ── Chapter 9 ──────────────────────────────────────────────────────────────
  {
    id: 'SAA-CH9',
    number: '9',
    title: 'Securing Agentic Applications across Runtimes & Deployment Environments',
    shortTitle: 'Runtime Hardening',
    tagline: 'Concrete VM and runtime hardening, from the base image to deterministic enforcement points.',
    sections: [
      {
        id: 'SAA-9.0',
        number: '9',
        title: 'Overview and numbering note',
        summary: 'Traditional VM hardening plus agentic-specific sandboxing, auditability, capability constraints, and behavioral monitoring.',
        blocks: [
          callout('info', 'In V1 the deployment material spanned two headings – "8. Secure Agentic Deployments" (the prose principles, now in Section 8) and a runtime-hardening block whose subsections were numbered 9.1–9.6 under a chapter still labeled "8" in the table of contents. This guide resolves that bug by keeping the runtime-hardening block as Section 9 with subsections 9.1– 9.7. Section 8 holds the deployment principles; Section 9 holds the concrete VM/runtime hardening.', 'Numbering note'),
          p('Securing agentic applications running in a VM means combining traditional VM security hardening with agentic-specific controls like sandboxing, auditability, capability constraints, and runtime behavioral monitoring. Here\'s a breakdown tailored for LLM-driven or tool-augmented agentic apps:'),
        ],
      },
      {
        id: 'SAA-9.1',
        number: '9.1',
        title: 'Harden the Virtual Machine (base level)',
        summary: 'Minimal images, secure boot, encrypted disks, default-deny firewalls, patch automation, and network isolation.',
        blocks: [
          p('Before even talking agentic specifics, the host VM must be secure:'),
          h('Baseline VM Hardening'),
          ul(
            li('Use minimal base images (e.g., distroless, Alpine, microVMs).'),
            li('Enable Secure Boot, TPM-backed disk encryption (e.g., via dm-crypt/LUKS).'),
            li('Disable all unnecessary services (sshd, cron, etc.).'),
            li('Apply firewall rules (iptables/nftables) to restrict ingress/egress by default.'),
            li('Patch regularly using automation (e.g., unattended upgrades or distroless image re-pulls).'),
          ),
          h('Network Isolation'),
          ul(
            li('Put the VM inside a private subnet or VPC.'),
            li('Use Service Meshes or API Gateways for controlled inter-agent communication.'),
            li('Prevent direct internet access unless explicitly needed (and monitor it).'),
          ),
        ],
      },
      {
        id: 'SAA-9.2',
        number: '9.2',
        title: 'Contain the Agentic Runtime',
        summary: 'Per-agent sandboxes with syscall and filesystem restrictions, plus explicitly declared, session-scoped capabilities.',
        threats: ['T11', 'T3'],
        blocks: [
          p('Now, focus on the agentic app itself running in the VM:'),
          h('Sandbox the Agent Processes'),
          ul(
            li('Run each agent or tool in its own restricted namespace or container inside the VM (e.g., via gVisor, Firecracker, or even Docker-in-VM).'),
            li('Use AppArmor/SELinux or seccomp profiles to restrict syscalls.'),
            li('Limit file system access using mount namespaces and read-only volumes.'),
            li('Inject ephemeral storage (e.g., tmpfs) for memory-sensitive LLM tools.'),
          ),
          h('Scoped Capabilities'),
          ul(
            li('', 'Use an AGNTCY-like capability control layer:', [
              li('Agents can only use explicitly declared tools (e.g., searchDocs, not shellExec).'),
              li('Introduce capability_tokens scoped per session.'),
              li('Use JSON-RPC wrappers (like MCP) to enforce capability boundaries.'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-9.3',
        number: '9.3',
        title: 'Secure the Agent’s Memory, Tools, and Context',
        summary: 'Memory hygiene at session end and policy-gated tool execution.',
        threats: ['T1', 'T2'],
        blocks: [
          h('Memory and State Hygiene'),
          ul(
            li('Encrypt in-memory state (where feasible).'),
            li('Auto-clear memory on session end (e.g., clear Redis/Vector DB agents).'),
            li('Use VM hooks (e.g., systemd unit stop triggers) to flush memory or rotate keys.'),
          ),
          h('Tool Execution Control'),
          ul(
            li('', 'Implement runtime guards for tool calls:', [
              li('Validate inputs and outputs.'),
              li('Scan for prompt injection or malicious redirection attempts.'),
            ]),
            li('', 'Use AGNTCY\'s policy engine to gate access dynamically:', [
              li('E.g., only allow call_api("billing") from the "finance-agent."'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-9.4',
        number: '9.4',
        title: 'Observability + Forensics',
        summary: 'Log every action with integrity guarantees and detect behavioral anomalies with policy engines.',
        threats: ['T8', 'T13'],
        blocks: [
          h('Audit Everything'),
          ul(
            li('', 'Every agent action (tool use, messages, memory write) should:', [
              li('Be logged with timestamp, agentID, sessionID, payload hash.'),
              li('Include input/output signature fingerprints.'),
            ]),
            li('Store logs securely with forward integrity (e.g., append-only + Merkle proofs or signed logs).'),
          ),
          h('Behavioral Anomaly Detection'),
          ul(
            li('', 'Use runtime policy engines (e.g., Open Policy Agent) or integrate LLM anomaly detectors to spot:', [
              li('Unusual tool invocation patterns.'),
              li('Cross-agent communication deviations.'),
              li('Memory bloat or frequent memory peeks.'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-9.5',
        number: '9.5',
        title: 'Identity, Authentication, and Agent Authorization',
        summary: 'Per-session authentication and RBAC combined with capability tokens.',
        threats: ['T9', 'T3'],
        blocks: [
          h('Identity & Session Management'),
          ul(
            li('Use JWTs, mTLS, or HMAC-based auth per agent session.'),
            li('Assign each agent a unique ephemeral session context using MCP.'),
          ),
          h('Role-based + Capability-based Access'),
          ul(
            li('Combine RBAC (agent classes) with capability tokens.'),
            li('', 'Example:', [
              li('research-agent → can access docSearch, summarize.'),
              li('ops-agent → can use issueCommand, getStatus.'),
            ]),
          ),
        ],
      },
      {
        id: 'SAA-9.6',
        number: '9.6',
        title: '(Optional) Cloud-Specific Hardening',
        summary: 'Metadata-service protection, per-VM IAM roles, and confidential computing.',
        blocks: [
          p('If your VM is running in AWS/GCP/Azure:'),
          ul(
            li('Restrict metadata service access (e.g., IMDSv2 in AWS).'),
            li('Use IAM roles scoped per VM, not global.'),
            li('Enable Confidential Computing if supported (e.g., AMD SEV, Intel SGX).'),
          ),
          {
            type: 'links',
            items: [
              { label: 'AWS: Instance Metadata Service (IMDSv2)', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html' },
            ],
          },
        ],
      },
      {
        id: 'SAA-9.7',
        number: '9.7',
        title: 'Runtime Enforcement Additions',
        summary: 'Deterministic enforcement points that operationalize the design-time concepts — not prompt-level mitigations.',
        blocks: [
          p('These controls operationalize, at deployment time, the design-time concepts introduced earlier in the guide. They are deterministic enforcement points – not prompt-level mitigations.'),
          h('Deterministic sandboxing vs. probabilistic safety'),
          p('Distinguish deterministic boundaries (OS isolation, policy proxies, cryptographic checks) from probabilistic, prompt-based safety. The former are primary security controls; the latter are best-effort. Use gVisor/Firecracker for kernel isolation, eBPF for fine-grained syscall monitoring alongside AppArmor/SELinux/seccomp, and network/path isolation (see 3.2.3).'),
          h('Execution integrity'),
          p('Authorization does not guarantee the executed request equals the approved request. Enforce authorized_request == executed_request: the selected tool, target, parameters, and identity must remain unchanged from model intent to execution – via a signed execution artifact (hash of the request payload), mandatory mediation through a tool proxy that re-verifies at execution time, and replay protection on authorization artifacts.'),
          h('Tool gateway / MCP proxy'),
          p('Mediate all tool invocations through an API/Agent gateway or MCP proxy/sidecar; direct agent-to-server connections are prohibited in production. The gateway enforces server-identity authentication, request/response schema validation, per-tool and per-session rate limiting, least-privilege catalog scoping, and tool/server allowlisting at the proxy (not the system prompt). See the tool-lifecycle controls in Section 6.'),
          h('Memory provenance & trust metadata'),
          p('Persist a Standardized Provenance Record (6.4.1) with every memory record to track author, trust level, and integrity. Integrity proves a record was not modified; it does not prove the content is safe – pair it with semantic validation and trust labeling so retrieved memory is re-checked before it can influence reasoning or action (see 3.1.6). Segment memory by tenant/user/workflow and apply TTL/expiration.'),
          h('Hooks as lifecycle enforcement points'),
          p('Wire the hook points from 3.3.7 into the runtime so that input, tool-call request/response, memory store/retrieval, and final-output enforcement run synchronously and fail closed. Where the framework\'s native hooks are observe-only, enforce through synchronous wrappers.'),
          h('Behavioral circuit breakers'),
          p('Deploy the circuit breakers from 3.3.8 as in-line, blocking runtime policy engines (e.g., Open Policy Agent) with graduated tiers (warn → throttle → suspend → kill). Enforcement is decentralized for speed; policy management can be centralized for coherence.'),
          h('Incident snapshots before kill/rollback'),
          p('Before a circuit breaker kills or rolls back an agent, capture an incident snapshot: freeze the context window and preserve the tamper-evident provenance chain (principals, decisions, tools, data accessed), using hash-chaining of harness events and signed export bundles so the audit record is a verifiable proof rather than a trust assertion.'),
        ],
      },
    ],
  },

  // ── Acknowledgements ───────────────────────────────────────────────────────
  {
    id: 'SAA-ACK',
    number: 'A',
    title: 'Acknowledgements, Sponsors & License',
    shortTitle: 'Credits',
    tagline: 'The contributors, sponsors, and supporters behind the guide — and how it may be reused.',
    sections: [
      {
        id: 'SAA-A.1',
        number: 'A.1',
        title: 'Contributors',
        summary: 'The community authors of Securing Agentic Applications V2.',
        blocks: [
          p('Aamir Syed · Aamiruddin Syed · Ambuj Kumar · Andrea Siposova · Angelika Szymanowska · Ariel Fogel · Bar Kaduri · Brian M. Green · Dipen Shah · Emile Delcourt · Francesco · Gautam Bharti · Guy Shtar · gyanendar manohar · Harel Gal · Hari Holla · Hariprasad Holla · Idan Habler · Jeff Ponte · Joan Ekaterin · Joshua Beck · Joshua Lochner · Karmvir Jadeja · Kaustubh Phatak · Krishna Puranik · Markus Hupfauer · Mohammed Ilyas Ahmed · Nir Dagan · Or Oxenberg · Eliran Suisa · Rani Kumar Rajah · Recep Meric Degirmenci · Rock Lambros · Sahil Mehta · Sanjeev Agarwal · Shaked Reiner · Shoval Abudraham · Sita Ram · Sita Ram Sai · Sriram Prasath Narayanan · Sumer Jagtap · Sushma Mahadevaswamy · Tal Dromi · Tom Barnea · Tom Stripling · Venkat Ragothaman · Volkan Kutal · Yuval Sarel'),
        ],
      },
      {
        id: 'SAA-A.2',
        number: 'A.2',
        title: 'OWASP GenAI Security Project Sponsors & Supporters',
        summary: 'Vendor-neutral funding and community support, as of publication date.',
        blocks: [
          p('Sponsors fund operational and outreach costs, augmenting the resources of the OWASP.org foundation. The project remains vendor neutral: sponsors receive recognition but no special governance consideration, and all materials are community-developed and released under open-source and Creative Commons licenses.'),
          table(
            ['Tier', 'Organizations (as shown at publication)'],
            [
              ['Gold sponsors', 'WitnessAI, HiddenLayer, Fujitsu, Palo Alto Networks, Straiker, Mend.io, Snyk, F5, ByteDance, Trend Micro'],
              ['Silver sponsors', 'Alice, Zscaler, Evoke Security, CrowdStrike, Protecto, SentinelOne, PromptArmor, Proofpoint, Cobalt, Securiti, Apiiro, Capsule, Synack, Akto, Starseer, NeuralTrust, Check Point, TrojAI, Lasso (plus further sponsors listed on the official page)'],
            ],
          ),
          p('Project supporters lend resources and expertise: Accenture · AddValueMachine Inc · Aeye Security Lab Inc. · AI informatics GmbH · AI Village · aigos · Aon · Aqua Security · Astra Security · AVID · AWARE7 GmbH · AWS · BBVA · Bearer · BeDisruptive · Bit79 · Blue Yonder · BroadBand Security, Inc. · BuddoBot · Bugcrowd · Cadea · Check Point · Cisco · Cloud Security Podcast · Cloudflare · Cloudsec.ai · Coalfire · Cobalt · Cohere · Comcast · Complex Technologies · Credal.ai · Databook · DistributedApps.ai · DreadNode · DSI · EPAM · Exabeam · EY Italy · F5 · FedEx · Forescout · GE HealthCare · Giskard · GitHub · Google · GuidePoint Security · HackerOne · HADESS · IBM · iFood · IriusRisk · IronCore Labs · IT University Copenhagen · Kainos · KLAVAN · Klavan Security Group · KPMG Germany FS · Kudelski Security · Lakera · Lasso Security · Layerup · Legato · Linkfire · LLM Guard · LOGIC PLUS · MaibornWolff · Mend.io · Microsoft · Modus Create · Nexus · Nightfall AI · Nordic Venture Family · Normalyze · NuBinary · Palo Alto Networks · Palosade · Praetorian · Preamble · Precize · Prompt Security · PromptArmor · Pynt · Quiq · Red Hat · RHITE · SAFE Security · Salesforce · SAP · Securiti · See-Docs & Thenavigo · ServiceTitan · SHI · Smiling Prophet · Snyk · Sourcetoad · Sprinklr · stackArmor · Tietoevry · Trellix · Trustwave SpiderLabs · U Washington · University of Illinois · VE3 · WhyLabs · Yahoo · Zenity.'),
          { type: 'links', items: [{ label: 'OWASP GenAI Security Project', url: 'https://genai.owasp.org/' }] },
        ],
      },
      {
        id: 'SAA-A.3',
        number: 'A.3',
        title: 'License, Usage & Attribution',
        summary: 'CC BY-SA 4.0 — share and adapt with credit, a license link, change notes, and the same license.',
        blocks: [
          p('Securing Agentic Applications V2 is licensed under Creative Commons CC BY-SA 4.0. You may share (copy and redistribute in any medium or format) and adapt (remix, transform, and build upon) the material for any purpose, even commercially, as long as you follow the terms:'),
          ul(
            li('Attribution', 'Give appropriate credit, provide a link to the license, and indicate if changes were made — in any reasonable manner, but not in a way that suggests the licensor endorses you or your use.'),
            li('ShareAlike', 'Distribute your contributions under the same license as the original.'),
            li('No additional restrictions', 'Do not apply legal terms or technological measures that restrict others from doing anything the license permits.'),
          ),
          p('The guide does not constitute legal advice; all information is for general informational purposes only. Links to third-party websites are for convenience and are not endorsements by OWASP.'),
          callout('info', 'Changes made in this application: the 106-page guide has been restructured into searchable, deep-linkable sections with interactive explorers (key components, threat heatmap, memory matrix, architecture patterns, control plane, effective-scope calculator, Rule of Two checker, validation gates, guardrail placement, hook explorer, circuit-breaker designer, capability matrix, OBO delegation chain, tool lifecycle, assurance chain). Text has been lightly edited for clarity, and cross-reference errors in the source are corrected (see editorial notes).', 'Adaptation notice'),
          { type: 'links', items: [{ label: 'CC BY-SA 4.0 legal code', url: 'https://creativecommons.org/licenses/by-sa/4.0/legalcode' }, { label: 'Official publication page', url: 'https://genai.owasp.org/resource/securing-agentic-applications-v2/' }] },
        ],
      },
    ],
  },
];

// ─── Editorial notes: corrections applied to the source cross-references ────

export const SAA_EDITORIAL_NOTES: string[] = [
  '1.1 — a garbled sentence in the source ("…ASI T&M documentFrameworks are great for proof of concept…") is split into the purpose statement and the framework caution it belongs to.',
  '2.5 — environment codes for the Reactive (web access) and Knowledge-Intensive (RAG & data sources) patterns are swapped in the source; corrected to KC6.4 and KC6.3 respectively.',
  '2.3.3 vs 2.5 — the Hierarchical pattern lists KC4.2 memory in 2.3.3 but KC4.3/KC4.4 in the comprehensive table; both are shown, each in its own context.',
  '3.3.7 — the hook table cites "hash-pin verification (6.4.2)" and "description-poisoning scan (6.4.3)"; per Section 6 these are 6.4.3 and 6.4.4. The "Skill hardening (6.4.6)" reference has no matching subsection and is shown as general Section 6.4 skill controls.',
  '4.2.1 — the "user assumption architecture pattern from section 2.2.1" is defined in 2.3.1.',
  '6.4.2 — "Standardized Provenance Record (6.4.0)" refers to 6.4.1.',
  '3.3.8 / 9.7 — tier names "limit" (3.3.8) and "throttle" (9.7) describe the same second tier.',
  '4.3.2, 6.3.1 and 7.0.2 — small slips in cross-references point here to the section that holds the content (6.3.1 cites 6.4.2 for definition integrity, which is 6.4.3).',
  'Appendix 1 and Appendix E, cited in 2.1, 2.4 and 4.4, are not part of the published document; the references to them are left out.',
  'Spelling slips are corrected in 2.1 ("Chain of ThoughtCoT"), 6.4.3 ("emains") and 7.1 (two sentences).',
  '2.7, 7.1 and 7.2 — sentences that list several points in a row are shown as lists. Long paragraphs are divided throughout; the words are the source\u2019s.',
  '2.4 and 2.5 — the framework lists are shown as tables.',
  'Resources in chapter 4 are only names in the source. The links were chosen and checked by this site, and open an official page on that subject. Two have no link: no document with that name was found for the Cloud Security Alliance, and the NSA guide could not be opened to check it.',
  'Labs, diagrams, reference links and the notes marked "Checked by this site" are additions of this application. Diagrams and overview tables restate the section they are in, in fewer words; the text of the guide follows complete.',
  'Threat names for T1–T15 follow the OWASP Agentic AI Threats and Mitigations taxonomy. "Related ASI" links to the OWASP Top 10 for Agentic Applications are editorial cross-references added by this application.',
];

// ─── Flat helpers ─────────────────────────────────────────────────────────────

export const SAA_ALL_SECTIONS: (SaaSection & { chapterId: string; chapterNumber: string; chapterTitle: string })[] =
  SAA_CHAPTERS.flatMap((ch) =>
    ch.sections.map((s) => ({ ...s, chapterId: ch.id, chapterNumber: ch.number, chapterTitle: ch.shortTitle })),
  );

/** Plain text of one content block. */
export const blockText = (b: SaaBlock): string => {
  const itemText = (i: SaaListItem): string => [i.label ?? '', i.text, ...(i.children ?? []).map(itemText), i.resource?.label ?? ''].join(' ');
  switch (b.type) {
    case 'p':
      return `${b.label ?? ''} ${b.text}`;
    case 'heading':
      return b.text;
    case 'figure':
      return '';
    case 'list':
      return b.items.map(itemText).join(' ');
    case 'callout':
      return `${b.title ?? ''} ${b.text}`;
    case 'table':
      return `${b.caption ?? ''} ${b.headers.join(' ')} ${b.rows.map((r) => r.join(' ')).join(' ')}`;
    case 'formula':
      return `${b.text} ${b.caption ?? ''}`;
    case 'links':
      return b.items.map((l) => l.label).join(' ');
    case 'widget':
      return '';
  }
};

/** Lower-cased full text per section, used by in-view and global search. */
export const SAA_SECTION_SEARCH_TEXT: Record<string, string> = Object.fromEntries(
  SAA_ALL_SECTIONS.map((s) => [
    s.id,
    `${s.number} ${s.title} ${s.group ?? ''} ${s.summary} ${s.purpose ?? ''} ${(s.threats ?? []).join(' ')} ${s.blocks.map(blockText).join(' ')}`.toLowerCase(),
  ]),
);
