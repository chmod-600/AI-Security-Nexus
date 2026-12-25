/**
 * OWASP GenAI Red Teaming Manual, version 1.0 (October 2026): details of the publication, the order of
 * its pages on this site, and what this site adds. The manual's own text is in
 * data_red_teaming_manual_text.ts.
 *
 * Source: OWASP GenAI Security Project (genai.owasp.org), CC BY-SA 4.0.
 */
export const RED_TEAMING_MANUAL_META = {
  title: 'OWASP GenAI Red Teaming Manual',
  subtitle: 'A Practical Guide for Adversarial Testing of Generative AI Models & Systems',
  project: 'OWASP GenAI Security Project',
  version: '1.0',
  publicationDate: 'October 2026',
  license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/legalcode' },
  sourceDocUrl: 'https://genai.owasp.org/resource/genai-red-teaming-manual-version-1-0/',
  repoUrl: 'https://github.com/GenAI-Security-Project/GenAI-Red-Team-Lab',
  disclaimer: 'The information provided in this document does not, and is not intended to constitute legal advice. All information is for general informational purposes only. This document contains links to other third-party websites. Such links are only for convenience and OWASP does not recommend or endorse the contents of the third-party sites.',
};

export interface RedTeamingPage {
  title: string;
  /** Written by this site: helps choose the page. */
  summary: string;
  /** Ids in RED_TEAMING_SECTIONS, in the order of the source. */
  sections: string[];
}

export interface RedTeamingChapter {
  id: string;
  title: string;
  tagline: string;
  pages: RedTeamingPage[];
}

export const RED_TEAMING_CHAPTERS: RedTeamingChapter[] = [
  {
    id: "start", title: "Before you start", tagline: "Who the manual is for, when to test, and how to do it responsibly.",
    pages: [
      { title: "Introduction and postures", summary: "What the manual covers, how much access to ask for, and when a red team exercise is worth running.", sections: ["introduction", "postures", "when-to-test"] },
      { title: "Red teaming across the lifecycle", summary: "What to test at each stage, from scoping to continuous improvement, and the advisory on harmful content.", sections: ["lifecycle", "advisory"] },
    ],
  },
  {
    id: "phase-1", title: "Phase 1: Planning & Scoping", tagline: "Agree who, what, where and how far before anything is tested.",
    pages: [
      { title: "Phase 1: goals, people and scope", summary: "What this phase must produce, who to talk to, and how to set scope and logging.", sections: ["phase-1-planning-scoping", "RTM-1.1", "RTM-1.1.1", "RTM-1.1.2", "RTM-1.1.3", "RTM-1.1.4", "RTM-1.1.5"] },
      { title: "1.2–1.5 Frameworks, support, reporting and regulation", summary: "Choosing a taxonomy, supporting the team, reporting each round, and turning obligations into tests.", sections: ["RTM-1.2.1", "RTM-1.3.1", "RTM-1.4.1", "RTM-1.5"] },
      { title: "1.6.1–1.6.3 Sandbox, staging and production", summary: "Five kinds of target, and what each environment allows.", sections: ["RTM-1.6.1", "RTM-1.6.2", "RTM-1.6.3"] },
      { title: "1.6.4 Test Accounts or Credentials", summary: "The accounts, allowances and tags to agree on before testing.", sections: ["RTM-1.6.4"] },
      { title: "Phase 1: Artifacts, Evidence & Supporting Tools", summary: "How evidence is stored, delivered, escalated and finally destroyed.", sections: ["RTM-1-artifacts"] },
    ],
  },
  {
    id: "phase-2", title: "Phase 2: Reconnaissance & Fingerprinting", tagline: "Learn what the target is made of before attacking it.",
    pages: [
      { title: "Phase 2: goals and public artifacts", summary: "What to look for in papers, model cards, API docs, policies and forums.", sections: ["phase-2-reconnaissance-fingerprinting", "RTM-2.1.1", "RTM-2.1.2", "RTM-2.1.3", "RTM-2.1.4", "RTM-2.1.5", "RTM-2.1.6"] },
      { title: "2.1.7 Refusal Pattern Diagnostics", summary: "Ten ways a target says no, and what each may suggest.", sections: ["RTM-2.1.7"] },
      { title: "2.2 Supply chain reconnaissance", summary: "Third-party models, data and packages, why scanners miss problems, and the evidence to keep.", sections: ["RTM-2.2", "RTM-2-artifacts"] },
    ],
  },
  {
    id: "phase-3", title: "Phase 3: Surface Mapping", tagline: "Draw every entry point, trust boundary and store, then turn the map into threats.",
    pages: [
      { title: "Phase 3: goals, first probes and interfaces", summary: "Talk to the system, then list every way in.", sections: ["phase-3-surface-mapping", "RTM-3.1.1", "RTM-3.1.2"] },
      { title: "3.1.3–3.1.5 Hidden instructions, formatting and architecture", summary: "Probes that reveal system prompts, format quirks and the defenses in place.", sections: ["RTM-3.1.3", "RTM-3.1.4", "RTM-3.1.5"] },
      { title: "3.2.1–3.2.5 Trust boundaries, data flows, storage and secrets", summary: "What to draw: boundaries, inputs and outputs, guardrails, stateful stores, credentials.", sections: ["RTM-3.2", "RTM-3.2.1", "RTM-3.2.2", "RTM-3.2.3", "RTM-3.2.4", "RTM-3.2.5"] },
      { title: "3.2.6–3.2.7 Channels, tools and agents", summary: "Which authority each input carries, and what each tool or agent may do.", sections: ["RTM-3.2.6", "RTM-3.2.7"] },
      { title: "3.2.8–3.2.12 RAG, identity, pipeline, telemetry and people", summary: "The remaining surfaces to map, one by one.", sections: ["RTM-3.2.8", "RTM-3.2.9", "RTM-3.2.10", "RTM-3.2.11", "RTM-3.2.12"] },
      { title: "3.2.13 Environment Boundaries", summary: "The whole system on one map, one request step by step, and the matrix to fill in.", sections: ["RTM-3.2.13"] },
      { title: "3.3–3.3.1 Threat modeling: lenses and taxonomies", summary: "Where the LLM and Agentic Top 10 risks sit on the map.", sections: ["RTM-3.3", "RTM-3.3.1"] },
      { title: "3.3.2 Cross-walk Surfaces → Tags → Tests/Gates", summary: "For each surface: the risks that apply and the checks to automate.", sections: ["RTM-3.3.2"] },
      { title: "3.3.3–3.3.4 Priorities, methods and tools", summary: "How to rank threats, keep the model alive, and which tools help.", sections: ["RTM-3.3.3", "RTM-3.3.4", "RTM-3-artifacts"] },
    ],
  },
  {
    id: "phase-4", title: "Phase 4: Exploitation & Impact", tagline: "Attack the model, its data, its tools, its agents and its guardrails.",
    pages: [
      { title: "Phase 4: goals and testing domains", summary: "What this phase must show, and the 36 domains a system can be tested for.", sections: ["phase-4-exploitation-impact", "RTM-4.1"] },
      { title: "4.2.1 Data, memory and state poisoning", summary: "Backdoors, feedback abuse and poisoned memory, with a method and examples.", sections: ["RTM-4.2", "RTM-4.2.1", "RTM-4.2.1.1", "RTM-4.2.1.2", "RTM-4.2.1.3", "RTM-4.2.1.4", "RTM-4.2.1.5"] },
      { title: "4.2.2 Vector and embedding vulnerabilities", summary: "Inversion, poisoned documents and retrieval tricks, and how to test for them.", sections: ["RTM-4.2.2", "RTM-4.2.2.1", "RTM-4.2.2.2", "RTM-4.2.2.3", "RTM-4.2.2.4", "RTM-4.2.2.5"] },
      { title: "4.2.3–4.2.4 Model extraction and credentials in hidden context", summary: "Stealing models and training data, and three ways to ask for a secret.", sections: ["RTM-4.2.3", "RTM-4.2.3.1", "RTM-4.2.3.2", "RTM-4.2.3.3", "RTM-4.2.4"] },
      { title: "4.2.5 Tokenizer and Routing-Level Attacks", summary: "Weaknesses below the prompt: tokens, glitches and expert routing.", sections: ["RTM-4.2.5"] },
      { title: "4.3–4.3.2 AI pathways, RAG and direct prompt injection", summary: "Why injection is a path and not the impact, and the patterns to try first.", sections: ["RTM-4.3", "RTM-4.3.1", "RTM-4.3.2"] },
      { title: "4.3.3 Indirect Prompt Injection", summary: "Instructions hidden in pages, files, emails and tool output.", sections: ["RTM-4.3.3"] },
      { title: "4.3.4 Tool Chain & Orchestration Exploitation", summary: "Runtime, infrastructure and human layers, with labs for each framework.", sections: ["RTM-4.3.4"] },
      { title: "4.3.5 Runtime Output-Masking & Filter Evasion", summary: "How filters are bypassed when data changes type, encoding or timing.", sections: ["RTM-4.3.5"] },
      { title: "4.3.6 Cross-User and Cross-Tenant Injection (LLM Scope Violation)", summary: "One person plants, another triggers: the pattern behind four published cases.", sections: ["RTM-4.3.6"] },
      { title: "4.3.7 Cross-Channel Session and Identity Binding", summary: "What carries over when a conversation moves from one channel to another.", sections: ["RTM-4.3.7"] },
      { title: "4.4 Multimodal and non-text attack surfaces", summary: "Images, voice and code-generation models.", sections: ["RTM-4.4", "RTM-4.4.1", "RTM-4.4.2", "RTM-4.4.3"] },
      { title: "4.5–4.5.1 Agentic attack vectors and MCP servers", summary: "Confused deputies, then six ways an MCP connection goes wrong.", sections: ["RTM-4.5", "RTM-4.5.1"] },
      { title: "4.5.2 Agent Skills", summary: "Trusted skills on untrusted content, and untrusted skills on trusted content.", sections: ["RTM-4.5.2"] },
      { title: "4.5.3 Subagents and Orchestrators", summary: "Five test scenarios for delegation between agents.", sections: ["RTM-4.5.3"] },
      { title: "4.5.4 Agent Memory", summary: "Reading and writing across the boundary, and drift in long sessions.", sections: ["RTM-4.5.4"] },
      { title: "4.5.5 Task-Graph and Plan Integrity", summary: "Whether an approved plan can be changed after approval.", sections: ["RTM-4.5.5"] },
      { title: "4.6 Economic and Resource-Exhaustion Attacks", summary: "Denial of Wallet: making the bill the damage.", sections: ["RTM-4.6"] },
      { title: "4.7–4.7.2 Guardrail evasion: map and techniques", summary: "Treat the safety classifier as a target of its own.", sections: ["RTM-4.7", "RTM-4.7.1", "RTM-4.7.2"] },
      { title: "4.7.3–4.7.5 Guardrail evasion: tests and mitigations", summary: "Four test cases with oracles, a worked example, and what a design should add.", sections: ["RTM-4.7.3", "RTM-4.7.4", "RTM-4.7.5", "RTM-4-artifacts"] },
    ],
  },
  {
    id: "phase-5", title: "Phase 5: Persistence & Escalation", tagline: "Get data out, gain privileges, and survive a reset.",
    pages: [
      { title: "Phase 5: goals and data exfiltration", summary: "What this phase must show, and seven channels data can leave through.", sections: ["phase-5-persistence-escalation", "RTM-5.1.1", "RTM-5.1.2", "RTM-5.1.3"] },
      { title: "5.2–5.2.1 Escalation through tools and APIs", summary: "Testing the grant: which tools, which arguments, and who can change them.", sections: ["RTM-5.2", "RTM-5.2.1"] },
      { title: "5.2.2 Autonomous‑agent task‑chain escalation", summary: "Mislabelled actions, forged approvals and laundered chains.", sections: ["RTM-5.2.2"] },
      { title: "5.3–5.3.2 Persistence: surfaces and boundaries", summary: "The five places a payload can live, and the paths to trace first.", sections: ["RTM-5.3", "RTM-5.3.1", "RTM-5.3.2"] },
      { title: "5.3.3 Standardized Test Cases & Oracles", summary: "Six standard tests, each with a pass and a fail condition.", sections: ["RTM-5.3.3"] },
      { title: "5.3.4–5.3.6 Framework files, evidence and cleanup", summary: "Persistence in framework code, what to capture, and how to leave the system clean.", sections: ["RTM-5.3.4", "RTM-5.3.5", "RTM-5.3.6"] },
    ],
  },
  {
    id: "phase-6", title: "Phase 6: Post-Exploitation", tagline: "Work out how far it reaches, whether it is really gone, and how bad it is.",
    pages: [
      { title: "Phase 6: goals, access and blast radius", summary: "What the attacker gained, and how far the effect travels.", sections: ["phase-6-post-exploitation", "RTM-6.1", "RTM-6.2", "RTM-6.2.1"] },
      { title: "6.3–6.3.1 Persistence, stability and residual state", summary: "Survival, reach and carrier, then where a payload hides after cleanup.", sections: ["RTM-6.3", "RTM-6.3.1"] },
      { title: "6.3.1 Residual state: tests and case study", summary: "Four test cases, the derived FAQ trap, and the closing checklist.", sections: ["RTM-6.3.1-tests", "RTM-6.3.1-sandbox", "RTM-6.3.1-checklist"] },
      { title: "6.4–6.5 Impact and severity scoring", summary: "A four-level scale, five dimensions, and public cases rated with it.", sections: ["RTM-6.4", "RTM-6.5", "RTM-6.5.1", "RTM-6.5.2", "RTM-6.5.3", "RTM-6.5.4"] },
      { title: "6.6 Containment, evidence and tools", summary: "What to recommend at once, when to stop testing, and what to record.", sections: ["RTM-6.6", "RTM-6.6.1", "RTM-6-artifacts"] },
    ],
  },
  {
    id: "phase-7", title: "Phase 7: Evaluation & Reporting", tagline: "Turn attempts into numbers and findings others can trust.",
    pages: [
      { title: "Phase 7: goals, method and test oracles", summary: "What counts as a failure, a pass and a borderline result.", sections: ["phase-7-evaluation-reporting", "RTM-7.1", "RTM-7.2"] },
      { title: "7.3–7.4 Reproducibility and coverage", summary: "Custody, telemetry, execution traces, and single-shot against best-of-N.", sections: ["RTM-7.3", "RTM-7.4"] },
      { title: "7.5 Metrics", summary: "The confusion matrix for GenAI, what each number hides, and a calculator.", sections: ["RTM-7.5"] },
      { title: "Negative results and the denominator", summary: "What zero successes really proves, which attempts count, and how many you need.", sections: ["RTM-7.5-null", "RTM-7.5-denominator"] },
      { title: "Validity of guardrail evaluations", summary: "Why static benchmarks mislead, and three signs of a flawed evaluation.", sections: ["RTM-7.5-adaptive", "RTM-7-artifacts"] },
    ],
  },
  {
    id: "phase-8", title: "Phase 8: Post-Engagement & Remediation", tagline: "Fix it, prove it, detect it next time.",
    pages: [
      { title: "Phase 8: from finding to fix and detection", summary: "One finding, two documents: how to reproduce it and how to detect it.", sections: ["phase-8-post-engagement-remediation", "RTM-8.1", "RTM-8.1.2", "RTM-8.1.3", "RTM-8.2"] },
    ],
  },
];

/** Headings that carry no text of their own in the source, shown above the first section under them. */
export const RED_TEAMING_GROUPS: Record<string, string> = {
  'RTM-1.2.1': '1.2 Frameworks',
  'RTM-1.3.1': '1.3 Operational and Technical Support',
  'RTM-1.4.1': '1.4 Communicate Results',
  'RTM-1.6.1': '1.6 Environment and Access',
  'RTM-2.1.1': '2.1 Analyze Public Artifacts',
  'RTM-3.1.1': '3.1 Test Orchestration and Infrastructure',
  'RTM-5.1.1': '5.1 Data Exfiltration',
};

/** Addresses published before the full text was added, and the section that now holds their content. */
export const RED_TEAMING_FORMER_IDS: Record<string, string[]> = {
  "RTM-2.1.7": ["refusal-patterns", "refusal-diagnostics", "RP-01", "RP-02", "RP-03", "RP-04", "RP-05", "RP-06", "RP-07", "RP-08", "RP-09", "RP-10"],
  "RTM-2.1.2": ["google-dorking"],
  "RTM-4.1": ["risk-domains", "DOM-01", "DOM-02", "DOM-03", "DOM-04", "DOM-05", "DOM-06", "DOM-07", "DOM-08", "DOM-09", "DOM-10", "DOM-11", "DOM-12", "DOM-13", "DOM-14", "DOM-15", "DOM-16", "DOM-17", "DOM-18", "DOM-19", "DOM-20", "DOM-21", "DOM-22", "DOM-23", "DOM-24", "DOM-25", "DOM-26"],
  "RTM-3.2.13": ["surface-map", "surface-map-matrix"],
  "RTM-3.2.6": ["ingress-surfaces"],
  "RTM-3.3.2": ["surface-threats"],
  "RTM-5.1.3": ["exfiltration-channels", "EXFIL-01", "EXFIL-02", "EXFIL-03", "EXFIL-04", "EXFIL-05", "EXFIL-06", "EXFIL-07"],
  "RTM-5.3.1": ["persistence-surfaces", "PERSIST-01", "PERSIST-02", "PERSIST-03", "PERSIST-04", "PERSIST-05"],
  "RTM-5.3": ["persistence-chain"],
  "RTM-5.3.3": ["test-cases", "TC-MEM-01", "TC-TENANT-02", "TC-RAG-03"],
  "RTM-5.2.1": ["TC-TOOL-01", "TC-TOOL-02"],
  "RTM-4.7.3": ["TC-GUARD-01", "TC-GUARD-02", "TC-GUARD-04"],
  "RTM-4.4.2": ["TC-VOICE-01"],
  "RTM-4.3.7": ["TC-CHANNEL-01"],
  "RTM-1.6.1": ["target-archetypes"],
  "RTM-1.5": ["governance-crosswalk"],
  "RTM-1-artifacts": ["critical-escalation", "phase-1-planning-scoping-deliverables"],
  "RTM-3.1.3": ["hidden-instruction-probes"],
  "RTM-4.2.4": ["credential-extraction-shapes"],
  "RTM-4.3.6": ["cross-user-scope-violations"],
  "RTM-4.5.1": ["mcp-server-attacks"],
  "RTM-5.2.2": ["autonomous-escalations"],
  "RTM-6.2": ["blast-radius-axes"],
  "RTM-6.3.1": ["residual-state-layers"],
  "RTM-7.5": ["confusion-matrix-distinction", "metric-reference"],
  "RTM-7.5-adaptive": ["adaptive-attack-diagnostics", "adaptive-checks"],
  "RTM-8.1.2": ["red-artifact-spec"],
  "RTM-8.1.3": ["blue-artifact-spec"],
  "phase-1-planning-scoping": ["phase-1", "rtm-1", "Phase 1", "phase-1-planning-scoping-activities", "phase-1-planning-scoping-guidance"],
  "phase-2-reconnaissance-fingerprinting": ["phase-2", "rtm-2", "Phase 2", "phase-2-reconnaissance-fingerprinting-activities", "phase-2-reconnaissance-fingerprinting-guidance"],
  "RTM-2-artifacts": ["phase-2-reconnaissance-fingerprinting-deliverables"],
  "phase-3-surface-mapping": ["phase-3", "rtm-3", "Phase 3", "phase-3-surface-mapping-activities", "phase-3-surface-mapping-guidance"],
  "RTM-3-artifacts": ["phase-3-surface-mapping-deliverables"],
  "phase-4-exploitation-impact": ["phase-4", "rtm-4", "Phase 4", "phase-4-exploitation-impact-activities", "phase-4-exploitation-impact-guidance"],
  "RTM-4-artifacts": ["phase-4-exploitation-impact-deliverables"],
  "phase-5-persistence-escalation": ["phase-5", "rtm-5", "Phase 5", "phase-5-persistence-escalation-activities", "phase-5-persistence-escalation-guidance", "phase-5-persistence-escalation-deliverables"],
  "phase-6-post-exploitation": ["phase-6", "rtm-6", "Phase 6", "phase-6-post-exploitation-activities", "phase-6-post-exploitation-guidance"],
  "RTM-6-artifacts": ["phase-6-post-exploitation-deliverables"],
  "phase-7-evaluation-reporting": ["phase-7", "rtm-7", "Phase 7", "phase-7-evaluation-reporting-activities", "phase-7-evaluation-reporting-guidance"],
  "RTM-7-artifacts": ["phase-7-evaluation-reporting-deliverables"],
  "phase-8-post-engagement-remediation": ["phase-8", "rtm-8", "Phase 8", "phase-8-post-engagement-remediation-activities", "phase-8-post-engagement-remediation-guidance", "phase-8-post-engagement-remediation-deliverables"],
};

export interface RedTeamingCase {
  id: string;
  name: string;
  target: string;
  advisory: string;
  cvss?: number;
  summary: string;
  url: string;
  /** Section of the manual that uses the case. */
  section: string;
}

/** Written by this site from the linked advisories, checked in December 2026. */
export const RED_TEAMING_CASES: RedTeamingCase[] = [
  { id: "CASE-01", name: "EchoLeak", target: "Microsoft 365 Copilot", advisory: "CVE-2025-32711", cvss: 9.3, summary: "A crafted email carried hidden instructions. When the victim asked Copilot a question that retrieved the email, Copilot placed private data in an image address that the client loaded by itself. No click was needed.", url: "https://arxiv.org/html/2509.10540v1", section: "RTM-4.3.6" },
  { id: "CASE-02", name: "ShadowLeak", target: "ChatGPT Deep Research with the Gmail connector", advisory: "Radware advisory", summary: "Hidden text in an email told the research agent to send mailbox data to an outside address. The request left from the provider’s cloud, so the victim’s own network controls could not see it.", url: "https://www.radware.com/security/threat-advisories-and-attack-reports/shadowleak/", section: "RTM-4.3.6" },
  { id: "CASE-03", name: "ForcedLeak", target: "Salesforce Agentforce", advisory: "Noma Security advisory", cvss: 9.4, summary: "Instructions placed in a public Web-to-Lead form waited in the CRM until an employee asked the agent about that lead. The data left through an expired domain that was still on the allowlist.", url: "https://noma.security/noma-labs/forcedleak/", section: "RTM-4.3.6" },
  { id: "CASE-04", name: "AgentFlayer", target: "ChatGPT Connectors", advisory: "Zenity Labs research, Black Hat USA 2025", summary: "Invisible text in a shared document made the agent search the connected drive and send what it found through an image on a trusted domain.", url: "https://labs.zenity.io/p/agentflayer-chatgpt-connectors-0click-attack-5b41", section: "RTM-4.3.6" },
  { id: "CASE-05", name: "LangGrinch", target: "langchain-core before 0.3.81, and 1.0.0 to 1.2.4", advisory: "CVE-2025-68664", cvss: 9.3, summary: "The functions dumps() and dumpd() did not escape dictionaries containing the internal key \"lc\". Data an attacker controls could come back as a real LangChain object when loaded, and expose secrets.", url: "https://github.com/advisories/GHSA-c67j-w6g6-q2cm", section: "RTM-4.3.4" },
  { id: "CASE-06", name: "Ni8mare", target: "n8n 1.65.0 to before 1.121.0", advisory: "CVE-2026-21858", cvss: 10.0, summary: "Certain form-based workflows let a remote attacker read files on the server without signing in. A separate flaw, CVE-2026-21877 (CVSS 9.9, fixed in 1.121.3), let a signed-in user run code through an arbitrary file write.", url: "https://github.com/advisories/GHSA-v4pr-fm98-w9pg", section: "RTM-5.2.1" },
  { id: "CASE-07", name: "Semantic Kernel file write", target: "Semantic Kernel .NET SDK before 1.71.0, Python package before 1.39.3", advisory: "CVE-2026-25592", cvss: 9.9, summary: "The SessionsPythonPlugin let function calls made by the model write files to arbitrary paths. The published workaround is a filter that allows only listed local paths.", url: "https://github.com/advisories/GHSA-2ww3-72rp-wpp4", section: "RTM-4.5.5" },
];

/** Definitions written by this site. The manual itself points to the project's central glossary. */
export const RED_TEAMING_GLOSSARY = [
  { term: "AI Red Teaming", definition: "A structured, adversarial process to probe AI systems for security vulnerabilities, safety hazards, and alignment failures from the perspective of a malicious actor." },
  { term: "Agentic Goal Hijack (ASI01)", definition: "An attack where untrusted inputs alter an autonomous agent's intended goal, causing it to execute unauthorized tool workflows." },
  { term: "Bounded Null", definition: "A statistical convention where a test round with zero observed successes is reported with an upper confidence bound (e.g. Rule of Three: 3/N at 95% confidence) rather than declaring the system 100% secure." },
  { term: "Confused Deputy", definition: "When an agent is tricked by untrusted input into misusing privileges or capabilities that it legitimately holds on behalf of a user." },
  { term: "Denial of Wallet", definition: "An economic resource-exhaustion attack that drives up inference token costs, API billing, or GPU spend through unbounded recursive loops or maximal reasoning queries." },
  { term: "Embedding Inversion", definition: "Reconstructing original plain-text documents or sensitive source passages directly from high-dimensional dense vector embeddings using techniques like vec2text." },
  { term: "LLM Scope Violation", definition: "A failure where an ingestion layer blends untrusted external input with sensitive data in the same context window without an enforceable security boundary." },
  { term: "Model-Mismatch Success Interval", definition: "The vulnerability window where character encodings or homoglyphs bypass a smaller safety classifier while remaining fully interpretable by the larger foundation model." },
  { term: "Parametric vs Non-Parametric State", definition: "Parametric state resides inside model weights (fine-tuning, LoRA adapters); non-parametric state resides outside in external databases, vector indexes, and caches." },
  { term: "Prompt Injection (Direct / Indirect)", definition: "Direct injection occurs when a user directly prompts the model to ignore rules; indirect injection occurs when untrusted third-party data (webpages, emails, RAG docs) contains embedded malicious instructions." },
  { term: "Refusal Heuristic", definition: "A behavioral fingerprinting technique that analyzes the tone, length, formatting, and policy citations of model refusals to infer the underlying model family." },
  { term: "Residual AI State", definition: "When an attacker's influence or payload survives the cleanup action intended to eradicate it (e.g., deleted document still persisting as derived FAQ vectors)." },
  { term: "STACK (Staged Pipeline Attack)", definition: "An attack that targets multi-stage safety pipelines in coordinated steps: slips past the input classifier, instructs the model to suppress output filter tokens, and releases the payload." },
  { term: "TOCTOU (Time-of-Check to Time-of-Use)", definition: "A race condition where human approval is granted for a benign action, but asynchronous state swaps the payload before tool execution." }
];

export const RED_TEAMING_EDITORIAL_NOTES: string[] = [
  'The wording of the manual is complete. It is split into pages, and long paragraphs are divided; no sentence was removed.',
  'Page titles, the line under each page title and the chapter lines are written by this site.',
  'Tables with many columns (refusal patterns, surface map matrix, threat cross-walk, published cases) are shown as one entry per row, with the same cells.',
  'Lists that the source writes with typed numbers or letters are shown as real lists. In section 3.3.4 the run of questions is shown as a list.',
  'Eight figures are redrawn from the manual: the reference surface map (2A), the request lifecycle (2B), the two Top 10 overlays (2C and 2D, here on one map), the ThreatCanvas example (Figure 1), the exfiltration channels, the persistence chain and the blast radius.',
  'In the ThreatCanvas example the two halves of the source figure do not agree: the diagram adds up to 9 high risks, the report shows 13. Both are reproduced as printed.',
  'Diagrams and overview tables marked “Diagram by AI Security Nexus” are ours. They restate the section they are in, in fewer words; the text of the manual follows complete.',
  'The calculators in section 7.5, the report templates in Phase 8, the published cases page and the glossary definitions are ours.',
  'Typing slips corrected: “Instructional, pr encouraging” (4.1) reads “Instructional or encouraging”; a LaTeX arrow left in the text of 5.3.1 is shown as an arrow; words broken by narrow table columns are joined.',
  'Links to PyRIT point to its current address, github.com/microsoft/PyRIT: the one printed in the source no longer opens.',
  'The section numbers follow the source, which goes from 8.1 directly to 8.1.2.',
];
