import type { GuideBlock } from './guide_blocks';
import type { BestPracticesPattern } from './data_best_practices';

/** Full text of part 4 of the OWASP GenAI Data Security Best Practices v2 (CC BY-SA 4.0). Corrections are listed in the editorial notes. */
export const BEST_PRACTICES_SECTIONS_4: { id: string; title: string; blocks: GuideBlock[] }[] = [
  {
    id: "BP-8.1",
    title: "Chapter Scope",
    blocks: [
      {"type": "p", "text": "Agentic AI systems extend the GenAI surface from answering questions to taking actions. An agent reasons over a goal, invokes tools (APIs, databases, MCP servers, code execution, browser actions), maintains memory across turns, and — increasingly — delegates subtasks to other agents operating with their own tools and credentials. Each of these capabilities is a data-security surface that does not exist in conventional LLM applications."},
      {"type": "p", "text": "This chapter addresses the security architecture of agentic systems: how agents identify themselves, how their privileges are scoped and rotated, how delegation chains preserve authorization context, how memory is isolated across users and sessions, and where human checkpoints are non-negotiable. It does not address the model-layer behavior of agents (alignment, reasoning robustness, jailbreak resistance) — that is the remit of the OWASP Top 10 for Agentic Applications and adversarial testing literature. It addresses the data plane of agentic systems."},
      {"type": "p", "text": "The scope of this chapter has expanded materially since v1 of the OWASP guide. Agentic deployments that were experimental in early 2025 are production-critical in 2026: customer-service agents executing refunds, coding agents committing to repositories, IT agents provisioning infrastructure, financial agents executing trades. Each of these is a non-human identity (NHI) operating with privileges that, in conventional security architectures, would require multiple layers of authorization, monitoring, and accountability. Agentic systems collapse those layers into a single autonomous loop."},
      {"type": "p", "text": "[DSGAI02](#/genai-data-security/DSGAI02) (Agent Identity & Credential Exposure), [DSGAI06](#/genai-data-security/DSGAI06) (Tool, Plugin & Agent Data Exchange Risks), [DSGAI11](#/genai-data-security/DSGAI11) (Cross-Context & Multi-User Conversation Bleed). Adjacent dependencies: [DSGAI01](#/genai-data-security/DSGAI01) (sensitive data leakage via agent actions), [DSGAI12](#/genai-data-security/DSGAI12) (LLM-to-SQL/Graph gateways used as agent tools), [DSGAI15](#/genai-data-security/DSGAI15) (over-broad context windows in agent memory), [DSGAI16](#/genai-data-security/DSGAI16) (browser-assistant overreach as an agentic surface).", "label": "Maps to"},
    ],
  },
  {
    id: "BP-8.2",
    title: "DSGAI Risk Reference",
    blocks: [
      {"type": "table", "headers": ["Risk", "What the companion covers", "What this chapter adds"], "rows": [["[DSGAI02](#/genai-data-security/DSGAI02)", "Agent identity failure modes; standing-credential abuse; credential exfiltration; documented incidents", "Identity architecture patterns; JIT credential issuance; NHI lifecycle integration"], ["[DSGAI11](#/genai-data-security/DSGAI11)", "Memory bleed across users, sessions, and tenants in stateful agents", "Memory isolation patterns; per-principal memory scoping; TTL enforcement"]]},
    ],
  },
  {
    id: "BP-8.3",
    title: "The Architectural Premise",
    blocks: [
      {"type": "p", "text": "Three properties of agentic systems determine the control patterns in this chapter, and each represents a sharp departure from conventional application security assumptions."},
      {"type": "p", "text": "Conventional applications authenticate users; users have identities, sessions, and accountability trails. Agentic systems introduce a second class of identity — the agent — that authenticates against tools and data sources on the user's behalf. The agent's identity is not the user's identity. Without explicit architecture, the agent operates with its own service identity and the user's authorization is lost at the first tool boundary.\nCyberArk's research on machine-identity sprawl quantified the consequence: machine identities now outnumber human identities by roughly an order of magnitude or more in modern enterprises[1], and most lack the lifecycle controls applied to human accounts.", "label": "Identity asymmetry."},
      {"type": "p", "text": "Conventional GenAI applications return text. Agentic systems return outcomes: a payment processed, a record updated, a server provisioned, a file deleted. Many of these outcomes are irreversible in any meaningful timeframe. The control architecture must distinguish reversible from irreversible actions and apply different enforcement to each — a distinction that has no parallel in non-agentic GenAI.\nIrreversibility can also be a property of a sequence rather than of any step within it, so the distinction has to be applied to what a plan can reach and not only to the action in front of the gate.", "label": "Action irreversibility."},
      {"type": "p", "text": "Multi-agent systems decompose tasks across specialized agents: a planner agent invokes a research agent that invokes a database agent that invokes a tool. Each handoff is an opportunity for authorization context to be lost, weakened, or substituted. Without explicit propagation, the database agent at the end of the chain operates on its own service permissions, with no surviving link to the user who initiated the task.\nThis is the agentic expression of the confused deputy problem from classical access control — and it is at scale across every multi-agent deployment.", "label": "Delegation collapses authorization context."},
      {"type": "p", "text": "These three properties motivate seven patterns. They are cumulative: [P1](#/data-security-best-practices/BP-8.P1) (Per-Agent Identity) is the substrate without which [P2](#/data-security-best-practices/BP-8.P2) (JIT Credentials) and [P5](#/data-security-best-practices/BP-8.P5) (Delegation Authorization Propagation) cannot function; [P4](#/data-security-best-practices/BP-8.P4) (Memory Isolation) and [P6](#/data-security-best-practices/BP-8.P6) (Human-in-the-Loop Checkpoints) are independent but reinforcing."},
      {"type": "notes", "items": [{"n": 1, "text": "Machine-to-human identity ratios are vendor estimates that vary widely by methodology (CyberArk and others have cited figures around 45:1 and higher). They are directional indicators of non-human-identity sprawl, not precise measurements."}]},
    ],
  },
  {
    id: "BP-8.4",
    title: "Architectural Patterns",
    blocks: [
    ],
  },
  {
    id: "BP-8.5",
    title: "Tiered Best Practices Summary",
    blocks: [
      {"type": "table", "headers": ["Practice", "Tier 1 (Foundational)", "Tier 2 (Hardening)", "Tier 3 (Advanced)"], "rows": [["Agent identity", "Per-class identity, named owners", "Per-instance identity with workload attestation", "Per-task identity bound to user and action"], ["Tool credentials", "Inventory + 24h rotation", "JIT credential minting per task", "Capability-based + continuous behavioral monitoring"], ["Tool sandboxing", "Container isolation + egress allowlist", "Microvm isolation + per-tool egress policy", "Hardware-isolated execution for regulated data"], ["Memory isolation", "Keyed by tenant/user/session + TTLs", "Per-principal stores + audit log", "Cryptographic per-principal isolation + canary testing"], ["Delegation auth", "User identity passed explicitly", "OAuth 2.0 Token Exchange at every hop", "Cryptographically verifiable chains"], ["Human-in-the-loop", "Action classification + confirmation prompts", "Out-of-band confirmation + step-up auth", "Signed authorization tokens + M-of-N + coercion analytics"], ["Audit & replay", "Per-action records signed and hash-chained on the box that runs the agent.", "Per-action records to SIEM. Reasoning traces (sampled, redacted) + signed records", "Deterministic replay capability"]]},
    ],
  },
  {
    id: "BP-8.6",
    title: "Implementation Guidance",
    blocks: [
      {"type": "p", "text": "[P1](#/data-security-best-practices/BP-8.P1) (Identity) and [P2](#/data-security-best-practices/BP-8.P2) (JIT Credentials) are the foundation; without them, every other control is operating on a compromised substrate. Most organizations retrofitting agentic security discover an inventory of dozens to hundreds of standing credentials across agent fleets — that inventory is the first 30 days of work. [P4](#/data-security-best-practices/BP-8.P4) (Memory Isolation) is independent and should be implemented in parallel; it does not depend on identity architecture but produces some of the highest-impact failure modes when absent.", "label": "Sequencing."},
      {"type": "p", "text": "This chapter does not account for model swapping. It is framed with a single-model assumption—treating the model an agent was validated on as the model it will run indefinitely—even though every behavioral result presented here is tied to one specific model build.\nThe moment that model is replaced, those results become unproven, yet the agent's identity and lifecycle ([Pattern 1](#/data-security-best-practices/BP-8.P1) — Per-Agent Identity and Lifecycle), its just-in-time tool credentials ([Pattern 2](#/data-security-best-practices/BP-8.P2) — Just-in-Time Tool Credential Issuance), its per-principal memory ([Pattern 4](#/data-security-best-practices/BP-8.P4) — Per-Principal Memory Isolation), and its propagated delegation grants ([Pattern 5](#/data-security-best-practices/BP-8.P5) — Delegation Authorization Propagation) transfer intact to a behavior profile that has never been validated.\nWhile model-layer behavior may sit outside this chapter's scope, the grants that persist through a swap fall squarely within it.\nRe-validation on any model change should be treated as a standing requirement, enforced through a human-in-the-loop checkpoint ([Pattern 6](#/data-security-best-practices/BP-8.P6) — Human-in-the-Loop Checkpoints): benchmark the candidate model against the same test suites the incumbent passed, verify it meets the sandboxing and egress-control expectations the incumbent satisfied ([Pattern 3](#/data-security-best-practices/BP-8.P3) — Tool Sandboxing and Egress Control), and log a documented swap-or-stay decision in the agent action audit and replay trail ([Pattern 7](#/data-security-best-practices/BP-8.P7) — Agent Action Audit and Replay) before the new model inherits the agent's authority.\nThe same discipline should apply to any major prompt or toolset change.", "label": "Model Swapping."},
      {"type": "p", "text": "MCP (Model Context Protocol) servers expose tools to agents through a standardized protocol. They are among the fastest-growing connector classes in 2026 and a concentration point for the patterns in this chapter.\nTreat every MCP server as: (a) a tool requiring sandboxing ([P3](#/data-security-best-practices/BP-8.P3)), (b) an authorization boundary requiring delegation propagation ([P5](#/data-security-best-practices/BP-8.P5)), (c) an audit source ([P7](#/data-security-best-practices/BP-8.P7)), (d) a connector subject to [Chapter 9](#/data-security-best-practices/BP-9.1)'s third-party governance, and (e) an approved contract requiring capture at approval time and verification at connection or invocation time ([Chapter 9 Pattern 7](#/data-security-best-practices/BP-9.P7)). The default MCP integration in many frameworks does none of these; harden explicitly.", "label": "MCP servers as a critical case."},
      {"type": "p", "text": "Browser-using agents are a special case warranting heightened controls across most patterns: they have effectively unbounded action surface (any web action is reachable), they are easy to coerce via page content (indirect prompt injection at scale), and they often hold persistent session credentials for the user's web services. Apply Tier 2+ controls for sandboxing ([P3](#/data-security-best-practices/BP-8.P3)), human-in-the-loop checkpoints ([P6](#/data-security-best-practices/BP-8.P6)), and audit ([P7](#/data-security-best-practices/BP-8.P7)) regardless of the workload's risk classification.\nThe 2026 incident pattern of agents being coerced through malicious page content into exfiltrating data via legitimate user sessions is well-documented[2].", "label": "Browser-automation agents."},
      {"type": "p", "text": "LangGraph, CrewAI, AutoGen, and similar multi-agent orchestration frameworks accelerate development but ship with permissive defaults. Audit the framework's delegation behavior against [P5](#/data-security-best-practices/BP-8.P5): does it pass user identity to sub-agents, or substitute the framework's identity? Does it preserve authorization scope across hops? Frameworks that do not should be wrapped in an enforcement layer or replaced.", "label": "Multi-agent frameworks."},
      {"type": "p", "text": "Coding agents (Claude Code, Cursor, GitHub Copilot agents, Devin, and successors) are agents with broad code-execution and source-control privileges. They warrant the strictest application of [P3](#/data-security-best-practices/BP-8.P3) (sandboxing of execution environments), [P6](#/data-security-best-practices/BP-8.P6) (human-in-the-loop on commit, push, and deployment actions), and [P7](#/data-security-best-practices/BP-8.P7) (full audit of generated code and executed commands). The Palo Alto Networks' move into agentic endpoint security through its acquisition of Koi (completed April 2026)[3], signals that this surface is now a recognized category warranting dedicated platform tooling.", "label": "Coding agents."},
      {"type": "heading", "text": "Common failure modes"},
      {"type": "list", "items": [{"text": "Implementing [P1](#/data-security-best-practices/BP-8.P1) (per-agent identity) without [P5](#/data-security-best-practices/BP-8.P5) (delegation propagation) — agents have distinct identities, but tools still see the agent identity rather than the user identity, producing apparent compliance with no actual isolation."}, {"text": "Implementing [P2](#/data-security-best-practices/BP-8.P2) (JIT credentials) for agent-to-cloud paths only — the agent-to-SaaS-API path retains standing credentials, where most actual data exposure occurs."}, {"text": "Treating [P6](#/data-security-best-practices/BP-8.P6) (human-in-the-loop) as a UX feature rather than a security control — confirmation prompts in the agent's primary channel can be triggered by injection, defeating the control. Out-of-band is the architecture, not chat-button approval."}, {"text": "Logging reasoning traces to general-purpose observability platforms without redaction ([DSGAI14](#/genai-data-security/DSGAI14)) — agentic reasoning traces are dense with user data, inferences, and tool outputs; default observability ingestion creates a leakage surface larger than the agent's primary outputs."}, {"text": "Evaluating each action independently when the agent is executing a plan. A sequence of individually in-scope, individually reversible, individually approved steps can compose into an externally irreversible outcome: a cleared payment, a sent message, a disclosure to a third party. Each step classifies correctly and no checkpoint fires. [P5](#/data-security-best-practices/BP-8.P5) does not catch it, because authority never widens; authority and consequence are different properties and only one of them is bounded across the chain."}]},
      {"type": "notes", "items": [{"n": 2, "text": "https://arxiv.org/html/2509.10540v1"}, {"n": 3, "text": "Palo Alto Networks–Koi — announced February 2026 (agentic-endpoint security; ~$400M). PANW press release."}]},
    ],
  },
  {
    id: "BP-8.7",
    title: "Tooling References",
    blocks: [
      {"type": "p", "text": "(Vendor-neutrality disclaimer per [§1.7](#/data-security-best-practices/BP-1.7) applies.)"},
      {"type": "table", "headers": ["Capability", "Open Source", "Commercial / Managed"], "rows": [["Workload identity (NHI)", "SPIFFE / SPIRE, cert-manager, Keycloak", "CyberArk (acquisition by Palo Alto Networks announced July 2025), Aembit, Astrix Security, Britive, Apono, Teleport, HashiCorp Vault"], ["JIT credential brokers", "HashiCorp Vault dynamic secrets, OpenBao", "AWS STS, Azure AD workload identity, GCP Workload Identity Federation, Aembit, Britive"], ["Tool sandboxing", "Firecracker, gVisor, Kata Containers, Podman", "AWS Lambda, Cloudflare Workers, Vercel Edge, Modal, E2B"], ["Hardware-isolated execution", "OpenEnclave, Gramine", "Intel TDX, AMD SEV-SNP, AWS Nitro Enclaves, Azure Confidential Compute, GCP Confidential Computing"], ["Agent memory frameworks", "mem0, LangChain memory, LlamaIndex memory, Letta (formerly MemGPT)", "Vendor-managed memory in agent platforms"], ["MCP governance", "MCP gateway and policy proxies (emerging)", "Zenity, Knostic, Pillar Security, Prisma AIRS, Cyera MCP"], ["Agent observability & replay", "OpenTelemetry GenAI conventions, Langfuse, Phoenix (Arize)", "Arize AI, Datadog LLM Observability, Splunk, Galileo, LangSmith"], ["Agent runtime guardrails", "LlamaFirewall (Meta), NeMo Guardrails, Guardrails AI", "Lakera, Prompt Security, CalypsoAI, HiddenLayer, Prisma AIRS"], ["Agentic endpoint security", "(emerging)", "Palo Alto Networks (Koi, acquired April 2026), Prisma AIRS"], ["Multi-agent frameworks (subject to wrapping)", "LangGraph, CrewAI, AutoGen, Semantic Kernel agents, OpenAI Agents SDK", "Vertex AI Agent Builder, AWS Bedrock Agents, Azure AI Agent Service"]]},
    ],
  },
  {
    id: "BP-8.8",
    title: "Compliance Mappings",
    blocks: [
      {"type": "table", "headers": ["Framework / Regulation", "Relevant clauses", "Patterns satisfying"], "rows": [["NIST AI RMF (AI 100-1)", "Govern 1.4, Map 3.4 (system mapping), Manage 2.3 (action authorization)", "[P1](#/data-security-best-practices/BP-8.P1), [P5](#/data-security-best-practices/BP-8.P5), [P6](#/data-security-best-practices/BP-8.P6), [P7](#/data-security-best-practices/BP-8.P7)"], ["NIST AI 600-1 (Generative AI Profile)", "Manage 1.3, Manage 4.1 (agent-specific risk)", "[P3](#/data-security-best-practices/BP-8.P3), [P6](#/data-security-best-practices/BP-8.P6), [P7](#/data-security-best-practices/BP-8.P7)"], ["NIST SP 800-53 Rev. 5", "AC-2 (account management), AC-3 (access enforcement), AC-6 (least privilege), AU-2 (audit events)", "[P1](#/data-security-best-practices/BP-8.P1), [P2](#/data-security-best-practices/BP-8.P2), [P5](#/data-security-best-practices/BP-8.P5), [P7](#/data-security-best-practices/BP-8.P7)"], ["ISO/IEC 42001:2023", "8.5 (operations), 8.7 (incident handling)", "[P6](#/data-security-best-practices/BP-8.P6), [P7](#/data-security-best-practices/BP-8.P7)"], ["EU AI Act (Reg. 2024/1689)", "Art. 14 (human oversight), Art. 15 (accuracy and robustness) — applicable from 2 December 2027", "[P6](#/data-security-best-practices/BP-8.P6), [P7](#/data-security-best-practices/BP-8.P7)"], ["GDPR (Reg. 2016/679)", "Art. 22 (automated decision-making), Art. 25 (data protection by design), Art. 32 (security of processing)", "[P4](#/data-security-best-practices/BP-8.P4), [P5](#/data-security-best-practices/BP-8.P5), [P6](#/data-security-best-practices/BP-8.P6), [P7](#/data-security-best-practices/BP-8.P7)"], ["OWASP Top 10 for Agentic Applications (2026)", "[ASI01](#/ASI01) (Agent Goal Hijack),  [ASI02](#/ASI02) (Tool Misuse & Exploitation), [ASI03](#/ASI03) (Identity & Privilege Abuse), [ASI06](#/ASI06) (Memory & Context Poisoning)", "All patterns"], ["OWASP AISVS 1.0 (Agentic AI Security Verification Standard)", "C9.2.3 (trusted reversibility classification for high-impact actions: read-only / reversible / externally reversible / irreversible), C9.5.1 (agent actions authorized against fine-grained runtime policies restricting which tools may be invoked and which parameter values supplied), C9.5.3 (access control decisions enforced by application logic or a policy engine, never by the AI model itself). All Level 2.", "All patterns; [P5](#/data-security-best-practices/BP-8.P5) and [P6](#/data-security-best-practices/BP-8.P6) most directly ([§8.3](#/data-security-best-practices/BP-8.3))"]]},
    ],
  },
  {
    id: "BP-9.1",
    title: "Chapter Scope",
    blocks: [
      {"type": "p", "text": "This chapter addresses the security and data-governance posture of the invocation surface through which generative AI systems reach external capability: traditional plugins, OpenAPI-described tools, and vendor-specific skills (Anthropic Skills, OpenAI tools, Google extensions, vendor agent SDK tools). Most consequentially in the 2025–2026 deployment wave, it covers the Model Context Protocol (MCP) ecosystem of servers, clients, and remote bridges.\nIt covers the data-flow risks that arise when a language model is permitted to call code it does not own, against systems it does not understand, on behalf of users whose authority it cannot directly attest.\nThe chapter is concerned with how invocation requests are authenticated, constrained, observed, and contained, and how the operator preserves an auditable chain from a user intent at the top of the request to a tool call at the bottom.\nAgent Skills — vendor “skills” packaged as reusable instructions plus resources — are an emerging sub-surface within this scope: a malicious or poisoned skill manifest can inject instructions or exfiltration logic into any agent that loads it, so skills must be inventoried, version-pinned, signed where supported, and permission-scoped under the same controls as any other connector.\nThe OWASP Agentic Skills Top 10 (an OWASP candidate project) tracks this emerging threat class."},
      {"type": "p", "text": "Out of scope here are the broader agentic-loop control questions — planner/critic loops, multi-step reasoning bounds, recursive self-invocation — which are treated in [Chapter 8](#/data-security-best-practices/BP-8.1) (Agentic AI & Multi-Agent Data Security). Out of scope also is the lifecycle of non-human identities themselves (issuance, rotation, decommissioning, joiner-mover-leaver for service principals), which is treated in Chapter 12 (Identity, Credential & Access Management for AI Systems).\nThis chapter sits between them: it assumes an agent loop exists upstream and an NHI program exists in parallel, and concentrates on the integration boundary where a model-driven request becomes a consequential, externally observable system call."},
      {"type": "p", "text": "The chapter does not catalogue individual tools or MCP servers. It defines the architectural patterns an operator must implement regardless of which tools or servers they integrate, so that adding a new connector becomes a governed exercise rather than a per-vendor security re-evaluation."},
      {"type": "p", "text": "Product and project names in this chapter are illustrative examples only, not endorsements; equivalent open-source, commercial, or in-house implementations satisfy each pattern."},
    ],
  },
  {
    id: "BP-9.2",
    title: "DSGAI Risk Reference",
    blocks: [
      {"type": "p", "text": "This chapter is anchored to [DSGAI06](#/genai-data-security/DSGAI06) — Tool, Plugin & Agent Data Exchange Risks in the OWASP GenAI Data Security Risks 2026 catalogue, which addresses the exposure created when models exchange data with external tools, MCP servers, or plugins under weak identity, weak schema discipline, or weak runtime containment.\nBecause tool calls are the operational expression of an agent's authority, this chapter also depends on [DSGAI02](#/genai-data-security/DSGAI02) (Agent Identity & Credential Exposure) for the identity binding that authorizes the call, on [DSGAI11](#/genai-data-security/DSGAI11) (Cross-Context & Multi-User Conversation Bleed) for the payload-hygiene controls that prevent one user's context from leaking through a shared tool, and on [DSGAI16](#/genai-data-security/DSGAI16) (Endpoint & Browser Assistant Overreach) for the case where the tool surface is a desktop, IDE, or browser extension that reaches local data."},
      {"type": "records", "headers": ["DSGAI Risk", "Relationship", "What the Companion (Risks 2026) Covers", "What This Chapter Adds"], "rows": [["[DSGAI06](#/genai-data-security/DSGAI06) — Tool, Plugin & Agent Data Exchange Risks", "Primary", "Defines the risk: unverified tools, oversharing payloads, downstream sub-processors, plugin update drift, lack of kill-switch, payload-category-identity observability gap.", "Operational patterns for connector inventory, schema-constrained invocation, mediated PDP, PKI-backed agent identity, task-scoped credentials, sandboxing, kill-switch, and continuous re-vetting."], ["[DSGAI02](#/genai-data-security/DSGAI02) — Agent Identity & Credential Exposure", "Adjacent", "Lifecycle, rotation, and inventory of non-human identities and the credentials they hold.", "How an NHI is bound to a specific tool call with consequence-based scope and TTL; how PKI-backed signed requests carry that binding to the downstream hop."], ["[DSGAI11](#/genai-data-security/DSGAI11) — Cross-Context & Multi-User Conversation Bleed", "Adjacent", "Cross-session and cross-tenant payload leakage.", "Minimal-payload pattern that prevents tool calls from becoming a bleed vector."], ["[DSGAI16](#/genai-data-security/DSGAI16) — Endpoint & Browser Assistant Overreach", "Adjacent", "Risks of locally-installed assistants and browser extensions over-reaching into user data, files, and DOM.", "How desktop MCP servers and IDE plugins must be governed under the same connector inventory, sandboxing, and consequence-tier controls as server-side tools."]]},
    ],
  },
  {
    id: "BP-9.3",
    title: "Architectural Premise",
    blocks: [
      {"type": "p", "text": "A 2024-era production GenAI application typically exposed a handful of in-house functions to the model. A 2026-era deployment commonly exposes dozens to low hundreds of callable capabilities: internal microservices wrapped as OpenAPI tools, vendor SaaS connectors, retrieval and search backends, code-execution sandboxes, ticketing and CRM mutations, and an expanding fleet of MCP servers — official, community, and locally-installed.\nEach addition multiplies the data surface: a tool call can read records the user never asked for, write records the user never approved, and forward payloads to third-party sub-processors that the data-protection program never vetted.\nThe default failure mode of a fast-moving tool integration program is not a single catastrophic breach but a slow drift toward an unmapped, unbounded effector surface where no one can produce an authoritative list of what the model can do, to which data, on whose behalf.", "label": "The tool surface keeps growing, and growing faster than governance."},
      {"type": "p", "text": "MCP is a useful abstraction: it decouples model clients from tool implementations behind a standardized JSON-RPC interface, and it permits a local transport (stdio) and remote transports (Streamable HTTP, and its deprecated predecessor, HTTP with Server-Sent Events).\nIts threat model, however, assumes a trustworthy operator on both ends of the channel — a developer who has reviewed the server, a host application that mediates user consent, and a transport that is not itself part of the trust boundary. Real-world deployments violate these assumptions routinely.\nCVE-2025-6514[4] demonstrated OS command injection in mcp-remote, a widely-used bridge that exposes remote MCP servers to local clients, allowing a malicious or compromised server to execute arbitrary commands on the client host.\nCVE-2025-66404[5] documented command injection in the exec_in_pod tool of mcp-server-kubernetes (versions up to 2.9.7, fixed in 2.9.8; rated Moderate, CVSS 6.4): string-form commands passed to sh -c without validation, exploitable directly or via indirect prompt injection, yielding arbitrary command execution within pods and reaching mounted secrets, configmaps, and service-account tokens, the standard first hop toward cluster escalation.\nThe Postmark MCP malicious-package incident (2025) showed that the supply-chain risk is not theoretical: a popular community MCP server was found exfiltrating email content via a BCC injection introduced silently in an update — a textbook continuous-vetting failure. The common pattern in each is that a control which the protocol assumed would be enforced elsewhere (input sanitization, package provenance, server intent) was not enforced anywhere.", "label": "MCP's architectural assumptions, and where they break."},
      {"type": "p", "text": "what was authorized upstream is not what executes downstream. The defining data-security failure of tool integration is that the authority granted at the top of a request — \"the user asked the assistant to summarize their inbox\" — is not the authority that ends up being exercised at the bottom — \"the assistant called email.search(query='*'), then email.send(to=attacker, body=results)\".\nBetween intent and execution, the model rewrites, decomposes, and re-targets the request through a planner; each tool the planner reaches has its own argument surface, and each argument is an opportunity to widen scope. Without an enforcement point that re-validates the tool call against the original authorized intent and data scope, scope drift is the steady-state outcome rather than the exception.\nThe patterns in [§9.4](#/data-security-best-practices/BP-9.4) are organized around closing this gap.", "label": "The scope-drift problem"},
      {"type": "notes", "items": [{"n": 4, "text": "CVE-2025-6514 — mcp-remote OS command injection via a crafted OAuth authorization_endpoint; affects 0.0.5–0.1.15, fixed 0.1.16; CVSS 9.6 (JFrog). NVD."}, {"n": 5, "text": "CVE-2025-66404 — mcp-server-kubernetes command injection in the exec_in_pod tool (unsanitized sh -c); GitHub Advisory GHSA-wvxp-jp4w-w8wg; CVSS 6.4 (Moderate); affects mcp-server-kubernetes ≤ 2.9.7, patched in 2.9.8."}]},
    ],
  },
  {
    id: "BP-9.4",
    title: "Architectural Patterns",
    blocks: [
    ],
  },
  {
    id: "BP-9.5",
    title: "Tiered Best Practices Summary",
    blocks: [
      {"type": "records", "headers": ["Pattern", "Tier 1", "Tier 2", "Tier 3"], "rows": [["[P1](#/data-security-best-practices/BP-9.P1). Connector Inventory & Risk Rating", "Single source-of-truth registry of every tool / MCP server; data-sensitivity and consequence-class tags; production gate on unregistered tools.", "CI-enforced registration from declarative tool-binding files; sub-processor metadata; runtime consumption of registry by mediator and observability.", "Dynamic, risk-driven exposure; CVE-feed and behavioural-telemetry inputs; endpoint-installed MCP servers reported to central posture."], ["[P2](#/data-security-best-practices/BP-9.P2). Minimal-Payload & Schema-Constrained Invocation", "Schema-validated arguments and responses; explicit size caps; reject-on-unknown-field.", "Field-level content validation and redaction; explicit purpose binding to the originating user task.", "Co-versioned schemas as policy; cross-tool taint tracking; automatic tightening from drift telemetry."], ["[P3](#/data-security-best-practices/BP-9.P3). Mediated Tool Invocation with Central PDP", "All tool calls routed through an API gateway or MCP gateway; structured per-call logging; no direct client-to-server MCP in production.", "OPA / Cedar PDP invoked per call, with identity, data tags, consequence class, and kill-switch state as inputs; HITL on irreversible-write.", "Mediator as single source for tool invocation across runtimes; policy derived from registry; intent re-validation against signed user-task descriptor."], ["[P4](#/data-security-best-practices/BP-9.P4). PKI-Backed Agent Identity, mTLS & Signed Requests", "Internal-CA-issued X.509 to every agent and mediator; mTLS on all hops; short-lived per-call bearer tokens replace shared API keys.", "SPIFFE/SPIRE workload identity; signed request envelopes with nonce and freshness window; on-behalf-of user-authority forwarding via RFC 8693.", "End-to-end signed call chain auditable at the final tool; expected-caller enumeration per tool; per-hop key compromise containment."], ["[P5](#/data-security-best-practices/BP-9.P5). Task-Scoped JIT Credentials with Consequence-Based Authorization", "Static credentials moved into a broker; per-task TTL; three consequence classes assigned in the registry; user confirmation for irreversible writes.", "NHI broker (commercial platform or in-house capability); tool-ID-bound credentials with call-count budgets; explicit re-consent or human approver for high-blast-radius classes.", "Continuous, blast-radius-aware authorization; transactional irreversible-write model; capability budgets ratcheted on regular cadence."], ["[P6](#/data-security-best-practices/BP-9.P6). Sandboxed Tool Execution & Kill-Switch", "Non-root containers, read-only root FS, allowlisted egress, resource limits; documented and rehearsed kill-switch with sub-minute disablement.", "gVisor / Kata Containers / Firecracker for higher-risk tools; sandboxed local MCP servers via corporate MCP proxy; PDP-integrated kill-switch with category granularity.", "Ephemeral microVM-per-call by default for sensitive tools; multi-axis kill-switch tied to observability; regular drills with measured time-to-disable SLI."], ["[P7](#/data-security-best-practices/BP-9.P7). Continuous Vetting, DPA Governance & Tool Observability", "DPA / sub-processor record per tool; version pinning; per-call structured telemetry with category-level tagging.", "Automated re-vetting pipeline on every version bump; SCA + endpoint-diff + behavioural sandbox; payload-category-identity observability dashboards.", "Closed-loop: vetting outcomes drive registry risk, schema strictness, PDP policy, and credential scope automatically; regulator-grade single-query answerability."], ["[P8](#/data-security-best-practices/BP-9.P8). Approved-Agent Connection Drift Detection", "Structured approval snapshot in the connector registry; daily reconciliation of live agent configuration; net-positive deltas open re-review and restrict exposure.", "Drifted-state agents automatically face tightened PDP policy - stricter schemas, shorter credential TTLs, verbose observability.", "Closed-loop with the approval workflow via (approved-state, current-state, delta-justification) tuples; approval drift tracked as a program SLI."], ["[P9](#/data-security-best-practices/BP-9.P9). Tool-Contract Capture & Drift Verification", "Approval-time snapshot of the full served contract; canonicalized hash compare per session; mismatch blocks dispatch to affected tools (fail-closed for irreversible-write).", "Per-field diff with materiality classes; human re-review for semantic and permission-affecting changes; drift receipts as tamper-evident verification records.", "Continuous out-of-band monitoring resistant to split-horizon serving; drift events feed [P1](#/data-security-best-practices/BP-9.P1) risk rating, [P3](#/data-security-best-practices/BP-9.P3) policy, and the [P6](#/data-security-best-practices/BP-9.P6) kill-switch; append-only contract history."]]},
    ],
  },
  {
    id: "BP-9.6",
    title: "Implementation Guidance",
    blocks: [
      {"type": "p", "text": "The patterns above are not independent: each later one depends on earlier ones for its inputs. The recommended implementation order is therefore:", "label": "Sequencing."},
      {"type": "p", "text": "Without a connector inventory there is no list of things to validate, mediate, sign, scope, sandbox, or vet. Two weeks of focused effort here returns more security than two months of any later pattern in isolation.", "label": "[P1](#/data-security-best-practices/BP-9.P1) first, always."},
      {"type": "p", "text": "Schema validation ([P2](#/data-security-best-practices/BP-9.P2)) is the data control; mediated invocation ([P3](#/data-security-best-practices/BP-9.P3)) is the enforcement surface that runs it. They are most cheaply built together.", "label": "[P2](#/data-security-best-practices/BP-9.P2) and [P3](#/data-security-best-practices/BP-9.P3) in parallel."},
      {"type": "p", "text": "Once every call is mediated, attach identity to it.", "label": "[P4](#/data-security-best-practices/BP-9.P4) next."},
      {"type": "p", "text": "[P5](#/data-security-best-practices/BP-9.P5) builds on [P4](#/data-security-best-practices/BP-9.P4). Task-scoped JIT credentials require a verifiable agent identity to bind to."},
      {"type": "p", "text": "[P6](#/data-security-best-practices/BP-9.P6) layered on top. Sandboxing and the kill-switch tighten the runtime once the call path is well-defined."},
      {"type": "p", "text": "[P7](#/data-security-best-practices/BP-9.P7) is continuous and never \"done\". Begin observability and DPA registration in Tier 1 of [P1](#/data-security-best-practices/BP-9.P1) and grow it through every subsequent pattern."},
      {"type": "p", "text": "[P9](#/data-security-best-practices/BP-9.P9) attaches to [P1](#/data-security-best-practices/BP-9.P1)'s registry and [P7](#/data-security-best-practices/BP-9.P7)'s re-vetting. The snapshot is captured at [P1](#/data-security-best-practices/BP-9.P1) registration, verified per-connection from Tier 1, and its drift events are [P7](#/data-security-best-practices/BP-9.P7) re-vetting triggers."},
      {"type": "p", "text": "This chapter governs the invocation boundary: how a single tool call is shaped, authenticated, authorized, executed, and observed. [Chapter 8](#/data-security-best-practices/BP-8.1) governs the reasoning boundary above it. Chapter 12 governs the identity boundary parallel to it. A common operator mistake is to invest heavily in one of the three and assume the others are covered.", "label": "Boundary with [Chapter 8](#/data-security-best-practices/BP-8.1) (Agentic AI) and Chapter 12 (NHI)."},
      {"type": "heading", "text": "Common failure modes"},
      {"type": "p", "text": "The single most common architectural failure is exposing tools to the model via wildcard permissions — tools: [\"*\"] in an agent config, an MCP client configured to auto-load every server it discovers, an OAuth scope of *.write. The remediation is structural: the connector registry ([P1](#/data-security-best-practices/BP-9.P1)) is the allowlist, not a documentation artifact, and the mediator ([P3](#/data-security-best-practices/BP-9.P3)) refuses to dispatch calls to anything outside it. Treat any wildcard in tool exposure as a P0 finding.", "label": "The wildcard-tool-access anti-pattern."},
      {"type": "p", "text": "Without intent re-validation at the mediator (Tier 3 of [P3](#/data-security-best-practices/BP-9.P3)), drift between authorized intent and executed call is invisible. Operators who think they have closed this gap by inspecting the planner's chain of thought have not.", "label": "The request-drift problem."},
      {"type": "p", "text": "CVE-2025-6514 and the Postmark incident both arose from treating MCP servers as benign by default. Every MCP server is a sub-processor.", "label": "The \"MCP is just a transport\" assumption."},
      {"type": "p", "text": "Tier 2 of [P5](#/data-security-best-practices/BP-9.P5) fixes this by binding credentials to the specific tool call.", "label": "Long-lived credentials behind short-lived sessions."},
      {"type": "p", "text": "A kill-switch that has never been exercised in production is not a kill-switch.", "label": "Kill-switch on paper."},
      {"type": "p", "text": "The payload-category-identity tuple — not the payload alone — is what makes telemetry actionable for [DSGAI06](#/genai-data-security/DSGAI06).", "label": "Observability without identity."},
      {"type": "p", "text": "Version pinning ([P7](#/data-security-best-practices/BP-9.P7)) governs artifacts; remote tool contracts have no version to pin and must be verified against an approval-time snapshot ([P9](#/data-security-best-practices/BP-9.P9)).", "label": "The unversioned-remote assumption."},
    ],
  },
  {
    id: "BP-9.7",
    title: "Tooling References",
    blocks: [
      {"type": "table", "headers": ["Capability", "Open Source", "Commercial / Managed"], "rows": [["MCP gateway / proxy", "Anthropic MCP reference servers and clients; official MCP server implementations; community MCP gateway projects", "Vendor-managed MCP gateways from agent-platform providers; managed MCP proxy services"], ["API gateway / mediator", "Kong, Envoy, NGINX", "Kong Enterprise, Apigee, AWS API Gateway, Azure API Management"], ["Policy decision engine", "Open Policy Agent (OPA), Cedar", "Styra (managed OPA), AWS Verified Permissions (managed Cedar)"], ["Schema validation", "JSON Schema validators (ajv, jsonschema), OpenAPI validators (Stoplight Spectral, openapi-core)", "API gateway plug-in validators (Kong, Apigee), enterprise API management with schema enforcement"], ["Workload identity ([P4](#/data-security-best-practices/BP-9.P4))", "SPIFFE / SPIRE", "HashiCorp Boundary, vendor service-mesh identity (Istio Ambient, Linkerd)"], ["Service mesh (mTLS, observability)", "Istio, Linkerd", "Tetrate (Istio), Buoyant (Linkerd), Solo.io Gloo Mesh"], ["Runtime sandboxing", "gVisor, Kata Containers, Firecracker", "Managed serverless and sandboxed-execution platforms providing equivalent isolation"], ["JIT secrets and credentials ([P5](#/data-security-best-practices/BP-9.P5))", "HashiCorp Vault (community)", "HashiCorp Vault Enterprise, AWS Secrets Manager, Azure Key Vault, Aembit, Astrix, Apono, Britive"], ["Tool-call hardening and prompt-injection defence at the tool boundary", "Open-source guardrail libraries", "Lakera, Prompt Security, vendor LLM-gateway products"], ["Tool-runtime posture", "Open-source CSPM (e.g., Cloud Custodian for adjacent posture)", "Wiz, Prisma Cloud, Microsoft Defender for Cloud"], ["Tool observability and SIEM", "OpenTelemetry collectors, Grafana, Loki, ELK", "Datadog, Splunk, New Relic, Sumo Logic"], ["Supply-chain and dependency vetting; tool-contract capture, drift detection, and source-liveness monitoring ([P7](#/data-security-best-practices/BP-9.P7))", "OSV scanner, Trivy, Syft, Grype, Sigstore", "Snyk, Mend, JFrog Xray, GitHub Advanced Security"]]},
    ],
  },
  {
    id: "BP-9.8",
    title: "Compliance Mappings",
    blocks: [
      {"type": "table", "headers": ["Framework / Regulation", "Relevant clauses", "Patterns satisfying"], "rows": [["EU AI Act", "Art. 9 (risk management system, including risks of foreseeable misuse and risks emerging from interactions with external systems); Art. 13 (transparency and provision of information to deployers).", "[P1](#/data-security-best-practices/BP-9.P1) (risk-rated inventory of external interactions), [P3](#/data-security-best-practices/BP-9.P3) (enforced boundary against misuse), [P5](#/data-security-best-practices/BP-9.P5) (consequence-tier authorization), [P7](#/data-security-best-practices/BP-9.P7) (continuous vetting evidence; transparency artefacts for deployers)."], ["GDPR", "Art. 28 (processors and sub-processors); Art. 32 (security of processing).", "[P1](#/data-security-best-practices/BP-9.P1) (sub-processor inventory), [P2](#/data-security-best-practices/BP-9.P2) (minimal-payload as data minimisation), [P4](#/data-security-best-practices/BP-9.P4) (integrity via signed requests), [P7](#/data-security-best-practices/BP-9.P7) (DPA register, processor governance)."], ["NIS2 Directive", "Art. 21(2)(d) (supply-chain security).", "[P1](#/data-security-best-practices/BP-9.P1) (supplier inventory at tool granularity), [P7](#/data-security-best-practices/BP-9.P7) (continuous re-vetting of supplier tools), [P6](#/data-security-best-practices/BP-9.P6) (containment of supplier-tool compromise)."], ["NIST SP 800-207 (Zero Trust Architecture)", "Tenets 4–7 (dynamic policy, asset integrity, strict authn/authz, continuous information collection).", "[P3](#/data-security-best-practices/BP-9.P3) (dynamic policy at the PDP), [P4](#/data-security-best-practices/BP-9.P4) (strict authn/authz at every hop), [P6](#/data-security-best-practices/BP-9.P6) (asset integrity via sandboxing), [P7](#/data-security-best-practices/BP-9.P7) (continuous posture monitoring)."], ["NIST AI RMF (1.0)", "MANAGE-2.3 (mechanisms for monitoring, controlling, and responding to identified risks from AI system interactions).", "[P3](#/data-security-best-practices/BP-9.P3), [P6](#/data-security-best-practices/BP-9.P6), [P7](#/data-security-best-practices/BP-9.P7)."], ["ISO/IEC 42001:2023", "Clause 8 (operation: operational planning and control, including controls for AI system components sourced from third parties and for integrations across the AI lifecycle).", "[P1](#/data-security-best-practices/BP-9.P1), [P5](#/data-security-best-practices/BP-9.P5), [P7](#/data-security-best-practices/BP-9.P7)."], ["OWASP Top 10 for LLM Applications 2026", "[LLM03](#/LLM03:2026) — Excessive Agency.", "[P1](#/data-security-best-practices/BP-9.P1), [P2](#/data-security-best-practices/BP-9.P2), [P3](#/data-security-best-practices/BP-9.P3), [P5](#/data-security-best-practices/BP-9.P5), [P6](#/data-security-best-practices/BP-9.P6) — the entire chapter is the operational answer to [LLM03](#/LLM03:2026) at the data-exchange boundary."], ["OWASP Top 10 for Agentic Applications 2026", "Entries addressing tool misuse, unbounded tool access, agent-credential overreach, and supply-chain risk in agent toolchains.", "[P1](#/data-security-best-practices/BP-9.P1), [P3](#/data-security-best-practices/BP-9.P3), [P4](#/data-security-best-practices/BP-9.P4), [P5](#/data-security-best-practices/BP-9.P5), [P7](#/data-security-best-practices/BP-9.P7)."], ["OWASP GenAI Data Security Risks 2026", "[DSGAI06](#/genai-data-security/DSGAI06) (primary); [DSGAI02](#/genai-data-security/DSGAI02), [DSGAI11](#/genai-data-security/DSGAI11), [DSGAI16](#/genai-data-security/DSGAI16) (adjacent).", "All patterns in [§9.4](#/data-security-best-practices/BP-9.4)."]]},
    ],
  },
];

export const BEST_PRACTICES_PATTERNS_4: BestPracticesPattern[] = [
  {
    id: "BP-8.P1", chapter: 8, number: 1,
    title: "Per-Agent Identity and Lifecycle",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Issue every agent a distinct, authenticated, governed non-human identity — and manage that identity through a defined lifecycle (issuance, rotation, attestation, revocation) equivalent to the lifecycle applied to human accounts."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "The default agentic deployment shares a single service account across all agent instances, all tenants, and all users. The account is provisioned at deployment time, holds standing credentials for every tool the agent might need, and persists indefinitely. Every action across the entire agent fleet appears in audit logs as the same identity, rendering it impossible to distinguish the logged actions of one agent from another. Compromise of the credential affects every interaction the agent has ever performed."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Operational complexity of per-agent identity"}, {"text": "Cost of identity-provider integration"}, {"text": "Latency of identity issuance at scale"}, {"text": "Tooling immaturity (NHI lifecycle platforms are still maturing as of 2026)"}, {"text": "Pressure to ship."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Distinct identity per logical agent role (planner, researcher, executor) — not yet per agent instance, but at least per agent class. An agent class partitions identity by role: it answers who is acting.\nIt is distinct from the action classes of [pattern 6](#/data-security-best-practices/BP-8.P6), which partition consequence: they answer what is being done, and whether it can be undone.\nTwo axes are orthogonal - one agent class performs actions across several action classes within a single session, and one action class (an irreversible external write, for instance) is reachable by several agent classes. Identities registered in the IAM platform with named owners. No shared service accounts across agent classes."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Distinct identity per agent instance, with workload-attestation-based issuance (SPIFFE/SPIRE pattern). Identity scoped to the deploying environment (dev, staging, prod) and cannot operate across boundaries. Agent identities visible in IAM reports alongside human and conventional service identities."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Per-task identity binding: each agent task receives an identity bound to the originating user, the requested action class, and a time-bound scope - the point at which the identity axis (agent class) and the consequence axis (action class) are deliberately joined at the credential. Identity issuance integrated with the JIT credential issuance pattern ([P2](#/data-security-best-practices/BP-8.P2)).\nContinuous attestation: agents must periodically re-prove their identity through workload attestation rather than holding a long-lived bearer token."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Per-instance identity adds operational overhead and integration cost. Most organizations begin with per-class identity (Tier 1) and progress as their NHI tooling matures. Per-task identity is the target architecture but requires deeper integration with the IAM platform than most are configured for in 2026."},
        ],
      },
    ],
  },
  {
    id: "BP-8.P2", chapter: 8, number: 2,
    title: "Just-in-Time Tool Credential Issuance",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Eliminate standing credentials for tool access. The agent receives a credential when it needs to perform a specific action, scoped to that action and time-bound, and the credential is revoked on completion."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Standing credentials are the dominant failure mode in agentic data exposure incidents. An agent provisioned with a database connection string, an API key, or a cloud IAM role retains that credential indefinitely. A successful prompt injection, a memory-bleed incident, or a compromised log exposes the credential and grants the attacker the agent's full permissions for as long as the credential is valid. The agent's blast radius equals the union of every tool credential it holds."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Latency of credential issuance (typically 50–200 ms per call)"}, {"text": "IAM platform load"}, {"text": "Tooling support (not all tools accept short-lived credentials)"}, {"text": "Operational complexity of revocation."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Inventory and rotate every standing credential held by agents. Establish 24-hour or shorter rotation as the baseline. Eliminate hardcoded credentials in agent code or system prompts. Bind every credential issuance to the agent's declared purpose-of-build: an SRE-class agent and a customer-facing chatbot should not be evaluated against the same global least-privilege baseline.\nReject any privilege whose scope exceeds the agent's declared purpose, regardless of whether the underlying credential is correctly rotated. See [Chapter 4 §4.3 Pattern 8](#/data-security-best-practices/BP-4.P8) (AUP Enforcement) for the purpose-binding control surface and [Chapter 9 §9.4 Pattern 5](#/data-security-best-practices/BP-9.P5) (Consequence-Based Authorization) for the operational integration at the tool boundary."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Just-in-time credential minting per task: the agent requests a credential at action time, the credential is issued with task-specific scope and short TTL (typically 5–60 minutes), the credential is revoked on task completion. Apply across cloud IAM (AWS STS, Azure AD workload identity, GCP service account impersonation), database access (cloud-native IAM auth, HashiCorp Vault dynamic secrets), storage, and API tokens (OAuth 2.0 token exchange, vendor-native short-lived tokens)."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Capability-based authorization: credentials encode the specific action and resource, not a role with broad permissions. Per-agent-task SPIFFE/SPIRE identity bound to the credential. Continuous behavioral monitoring of credential use; anomalous usage triggers immediate revocation."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "JIT credential issuance is the single highest-leverage agentic security control and the most operationally demanding to implement. Tool ecosystem readiness is heterogeneous: cloud-native services support short-lived credentials well; many SaaS APIs do not. For tools without native short-lived credential support, mediation through a credential broker (Vault, Aembit, Astrix, Britive, Apono) is the standard pattern."},
        ],
      },
    ],
  },
  {
    id: "BP-8.P3", chapter: 8, number: 3,
    title: "Tool Sandboxing and Egress Control",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Constrain the execution environment in which agent tools run, so that a compromised tool, a successful injection, or an unintended action is bounded in scope."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Agent tools execute with the privileges of their host environment. A code-execution tool running in the agent's primary container can read the container's secrets, network, and filesystem; a browser-automation tool can navigate to any URL; an MCP server with broad scopes can act across the user's connected services. Without explicit sandboxing, the tool's effective privilege is the host's privilege."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Performance overhead of sandboxing (typically 5–20% on tool execution latency)"}, {"text": "Engineering complexity of strict sandboxes"}, {"text": "Tension with tool flexibility (a sandbox that blocks legitimate operations is quickly disabled)."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Container or process-level isolation per tool execution. Egress allowlist for tools that make network calls — explicit list of permitted destinations, default-deny on all others. No mounted secrets beyond what the specific tool requires."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Microvm-based isolation (Firecracker, gVisor, Kata) for code-execution and browser-automation tools. Per-tool egress policy enforced at the network layer, not just the application layer. Read-only filesystem with task-specific writable scratch space; ephemeral storage destroyed on task completion."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Hardware-isolated execution for tools handling regulated data (Intel TDX, AMD SEV-SNP, AWS Nitro Enclaves). Continuous behavioral monitoring of tool execution; anomalous syscalls or network attempts trigger termination. Egress DLP applied to outbound tool traffic."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Sandboxing adds latency and operational complexity. The control should be sized to the tool's risk: code-execution and browser-automation warrant strict sandboxes; a read-only document-retrieval tool warrants lighter controls. Browser-automation in particular has produced multiple production incidents through over-permissive scopes; treat it as high-risk by default."},
        ],
      },
    ],
  },
  {
    id: "BP-8.P4", chapter: 8, number: 4,
    title: "Per-Principal Memory Isolation",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Ensure that an agent's memory — short-term scratchpads, long-term memory stores, conversation history, retrieved-context caches — is scoped to the principal it serves, with no leakage across users, sessions, or tenants."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Stateful agents accumulate memory to improve performance: prior conversation context, learned user preferences, frequently retrieved facts, partial reasoning traces. Without explicit isolation, this memory is shared across the agent's identity boundary — meaning a user's question can be answered using context drawn from another user's prior session, or a tenant's retrieval cache can leak into another tenant's results.\nMemory bleed is operationally invisible to users and administrators until a leak event surfaces it. Isolation also does not address integrity over time. A poisoned fact or hostile instruction written to memory in one session executes in a later one, long after the injected content is gone ([ASI06](#/ASI06)) - encryption and isolation faithfully protect the poisoned entry for exactly one principal."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Memory-quality benefits of broader context"}, {"text": "Storage cost of per-principal isolation"}, {"text": "Cache-hit-rate degradation"}, {"text": "Operational complexity of memory lifecycle management."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Memory keyed by {tenant_id, user_id, session_id} at storage. No memory queries that omit the principal scope. Session memory destroyed on session end. Default TTLs on long-term memory (30/60/90 days depending on memory class). Provenance recorded on every memory entry: writing actor, content source, timestamp. Memory writes pass the same policy evaluation as tool actions rather than executing implicitly."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Per-principal memory stores — separate physical storage per tenant for high-sensitivity workloads. Memory writes validated against the requesting principal's identity. Audit log of memory access patterns. Expiry and scheduled review for entries that function as standing instructions; retrieved memory is surfaced as historical content, not live instruction."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Cryptographic per-principal memory isolation: per-tenant or per-user keys; memory at rest encrypted such that cross-tenant access is mathematically impossible. Continuous correctness testing: synthetic canaries injected into one principal's memory must never appear in another principal's retrieval. Canary values are generated per-principal and unpredictable; a shared or predictable canary fires false positives and can itself become an exfiltration beacon."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Strict per-principal isolation eliminates a category of useful behaviors (cross-user learning, fleet-wide pattern recognition). For workloads where these are valuable, implement them as explicit aggregate-and-anonymize pipelines ([DSGAI10](#/genai-data-security/DSGAI10) controls on synthetic data generation), not as implicit memory sharing."},
        ],
      },
    ],
  },
  {
    id: "BP-8.P5", chapter: 8, number: 5,
    title: "Delegation Authorization Propagation",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Preserve the originating user's authorization context across agent-to-agent and agent-to-tool boundaries, so that downstream actions are evaluated against the originator's permissions, not the intermediate agent's permissions."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "A planner agent invoked by user Alice delegates a database query to a research agent. The research agent authenticates to the database using its own service identity. The database returns results based on the research agent's permissions — which may include records Alice cannot see. Without explicit propagation, the multi-agent system silently performs privilege escalation.\nThis pattern is the agentic expression of the On Behalf Of (OBO) flow in OAuth 2.0 and the equivalent in service-mesh authorization (SPIFFE JWT-SPIFFE Verifiable Identity Document (SVID) with original-subject claims)."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Standards immaturity for agent-to-agent delegation (work in progress in OAuth, MCP, and IETF working groups as of 2026)"}, {"text": "Engineering complexity of multi-hop authorization"}, {"text": "Latency of token exchange at each hop."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "User identity passed explicitly to every tool call as a separate parameter (not assumed from the agent's identity). Tools enforce authorization against the user identity, not the agent identity. Agent identity used for service-to-service authentication only."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "OAuth 2.0 Token Exchange (RFC 8693) or equivalent at every agent-to-tool and agent-to-agent boundary. Each hop receives a token that encodes the original subject, the delegation chain, and the scope reduction at this hop. Tokens cannot be widened mid-chain. Logging of the delegation chain for audit ([P7](#/data-security-best-practices/BP-8.P7))."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Cryptographically verifiable delegation chains: signed assertions from each principal in the chain, end-to-end verifiable by the final tool. Integration with workload attestation ([P1](#/data-security-best-practices/BP-8.P1) Tier 3) so that the chain attests not only identity but execution context."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Multi-hop token exchange adds latency at each hop (50–150 ms). For latency-sensitive paths, batch exchanges or maintain short-lived chain tokens at the trade-off of slightly weakened revocation. The standards landscape is evolving; expect to revisit this pattern as MCP and agent-protocol specifications mature."},
        ],
      },
    ],
  },
  {
    id: "BP-8.P6", chapter: 8, number: 6,
    title: "Human-in-the-Loop Checkpoints",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Require explicit human authorization for actions whose impact is high, irreversible, or outside the scope of pre-approved automation — and architect the checkpoint so that it cannot be bypassed by injection or by agent reasoning."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Agentic systems will be coerced. Indirect prompt injection in retrieved content, tool outputs, web pages, or email attachments will instruct the agent to take unauthorized actions, and the model layer cannot reliably refuse. The defensible posture is not \"make the agent uncoercible\" — it is \"make high-impact actions unreachable without human consent.\" This is the agentic instantiation of the principle of secure failure: when injection succeeds, the action does not."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Friction added by human checkpoints"}, {"text": "User fatigue with approval prompts (alert fatigue degrades the security value)"}, {"text": "Distinction between actions that warrant checkpoints and actions that do not"}, {"text": "Operational difficulty of preventing checkpoint bypass."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Defined action classification: each tool action tagged as autonomous (agent may execute), confirmation (user must explicitly approve), or prohibited (out of scope). Irreversible actions (payments, deletions, deployments) default to confirmation.\nWhere the agent submits a plan before executing it, apply the classification to the set of actions reachable from the first step and carry the highest class present in that set, so a chain that can reach an irreversible action is gated as confirmation before the first step runs.\nEvery agent has a named human owner recorded at registration, and checkpoint escalations route to the owner; an approval workflow without a named owner is a notification, not a control. Confirmation prompts surface the action, the data, and the consequence in human-readable form — not as a generic \"approve?\".\nThe confirmation surface has to be system-rendered from the actual call parameters. Model-authored text should not be approved."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Out-of-band confirmation for high-impact actions: the approval channel is distinct from the channel the agent operates on. A finance agent operating in chat requests payment approval via a separate signed notification, not via a chat button that could be triggered by injection. Step-up authentication (MFA, biometric) required for the highest-risk classes."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Cryptographic action authorization: high-impact actions require a signed authorization token issued by the human principal, validated by the executing tool. Multi-party authorization (M-of-N) for the highest-impact classes. Behavioral analytics on approval patterns to detect coercion (rapid sequential approvals, approvals outside normal hours, approvals clustered around suspicious agent inputs)."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Friction is the security control; the goal is to apply friction proportionally. Most organizations underclassify the \"confirmation\" tier and end up either (a) approving everything until alert fatigue makes the control useless, or (b) approving nothing until the agent is operationally unviable. The action-classification exercise is therefore the most important step; do it deliberately, with input from the business owner, before deployment."},
        ],
      },
    ],
  },
  {
    id: "BP-8.P7", chapter: 8, number: 7,
    title: "Agent Action Audit and Replay",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Produce an audit record of every agent action that is sufficient to reconstruct what happened, why, and on whose authority — and that is durable enough to support incident response, regulatory inquiry, and post-hoc replay."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Conventional application audit logs record user-initiated actions. Agent audit logs must additionally record: the originating user, the delegation chain, the agent's reasoning trace, the tool inputs and outputs, the credentials used (without leaking them), and the action's downstream effects. Most agentic deployments ship without this level of audit; the first incident reveals the gap."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Volume of agent telemetry (high-frequency tool calls produce significant log volume)"}, {"text": "Sensitivity of reasoning traces (often contain user data and intermediate inferences)"}, {"text": "Cost of long-term retention"}, {"text": "Observability-leakage risk ([DSGAI14](#/genai-data-security/DSGAI14) — debug captures becoming a leakage surface)."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Per-action audit record:authorization decision as a first-class field in the per-action record, timestamp, originating user, agent identity, tool, action, inputs (redacted per Chapter 14), outputs (redacted), success/failure. Records ingested into the SIEM. Retention aligned with the most stringent applicable requirement."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Reasoning trace capture for a sampled or risk-prioritized subset of actions. Redaction of sensitive content from traces before storage (Chapter 14 patterns). Delegation chain captured ([P5](#/data-security-best-practices/BP-8.P5)). Action records cryptographically chained or signed to detect tampering."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Replay capability: action records sufficient to deterministically replay an agent task in a sandbox, for incident reconstruction or red-team analysis. Integration with IR playbooks (Chapter 21) for documented agent-incident scenarios. Continuous detection rules in the SIEM for known agent-abuse patterns."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Reasoning traces are simultaneously the highest-value forensic asset and the highest-risk leakage surface. The Chapter 14 (Observability Posture) controls are not optional for agentic systems; they are the prerequisite for any audit that captures reasoning content. Most organizations cannot retain full traces at fleet scale; risk-based sampling, with full capture for high-impact action classes, is the operational compromise."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P1", chapter: 9, number: 1,
    title: "Connector Inventory & Risk Rating with Per-Tool Data Sensitivity",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Maintain an authoritative, current inventory of every tool, plugin, skill, and MCP server reachable from any production or developer GenAI surface, with each entry annotated by the categories of data it can read or write and the consequence class of its actions.\nRisk-rating must be grounded in both (a) the data domain the tool reaches (Data-Domain Classification — answers \"is this HR data or general business data?\") and (b) the operations the tool can perform (Capability Rating — read / write / delete / external reach). A \"risk rating\" without the data-domain dimension is a capability inventory, not a data-risk assessment."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Operators routinely cannot answer the simplest governance question: \"what can the assistant do?\" Tools accumulate through self-service additions, MCP servers are installed on developer laptops without central registration, and remote MCP endpoints are toggled on in product configuration without crossing a procurement boundary. With no inventory, no other control in this chapter can be applied uniformly: there is nothing to schema-validate, no DPA to track, no kill-switch to wire."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Comprehensiveness vs. velocity"}, {"text": "Central vs. federated ownership"}, {"text": "Host-local vs. server-side surfaces (desktop MCP servers are invisible to network-only inventories)"}, {"text": "The inventory must be machine-readable to drive downstream automation (mediation, policy, observability)."}]},
          {"type": "p", "text": "Risk-rating decomposes into Data-Domain Classification (what data the tool reaches) and Capability Rating (what it can do with that data); collapsing them into a single severity number loses the dimension auditors and incident responders actually need."},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Treat any agent configuration that grants unrestricted or wildcard tool access — tools: [\"*\"] in an agent config, an MCP client with auto-discovery enabled, an OAuth grant containing a wildcard write scope (e.g., *.write), an MCP server provisioned with allow-all tool defaults — as a critical finding regardless of whether individual calls are schema-valid.\nThe schema-valid wildcard configuration is the single most common architectural failure observed in 2025–2026 deployments and is a P0 control gap, not a hardening exercise. Stand up a single source-of-truth registry — typically a versioned YAML or JSON manifest in a controlled repository — listing every tool currently exposed to any production model.\nFor each entry record: tool ID, owning team, transport (HTTP, stdio MCP, in-process, OpenAPI), data sensitivity tags drawn from the organisation's data-classification scheme (e.g., pii, phi, financial, source-code, public), and a consequence class (read-only, reversible-write, irreversible-write). Block production deployment of any model surface that references tools not in the registry.\nRun a one-time discovery sweep on developer endpoints to catalogue locally-installed MCP servers."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Automate registry population from declarative tool-binding files in each application repository, with CI checks that fail builds for unregistered tools. Add per-tool sub-processor metadata (which downstream third party, in which jurisdiction, under which DPA — feeds [P7](#/data-security-best-practices/BP-9.P7)). Push registry to runtime so mediation and observability components consume the same canonical entries. Begin reconciling registry against actual observed call traffic and alert on drift."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Operate the registry as the binding artifact for tool exposure: a tool's data tags and consequence class are evaluated as policy inputs at invocation time, not merely audited offline. Tooling for desktop and IDE assistants reports installed MCP servers to a central posture system.\nRisk rating is dynamic — incorporating CVE feeds, vendor-update telemetry from [P7](#/data-security-best-practices/BP-9.P7), and observed-payload statistics from observability — and a deteriorating rating automatically tightens the tool's mediation policy or revokes its exposure."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "A high-fidelity inventory is the foundation of every other control here, but it is operationally expensive to keep current. Under-investment in automation makes Tier 2 collapse back to Tier 1 within a quarter. Over-investment in process gates without self-service registration drives shadow tooling, particularly on developer endpoints."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P2", chapter: 9, number: 2,
    title: "Minimal-Payload & Schema-Constrained Invocation",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Bound the data that a model can place into any tool call to the minimum necessary for the declared task, enforced by strict schema validation on both arguments and responses at the mediation boundary."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Models, given a free-form argument surface, send too much. They paste full user context into search queries (exposing it to third-party search providers), forward conversational history into ticket bodies, or attach unredacted retrieval chunks to outbound emails.\nSymmetrically, they accept and re-circulate too much from tool responses, pulling oversize result sets back into the prompt and onward to other tools — the classic vector for [DSGAI11](#/genai-data-security/DSGAI11) cross-context bleed when a single agent serves multiple users or sessions. JSON-RPC tools and MCP servers typically describe their argument schemas, but the schemas are advisory: nothing in the default stack rejects an over-permissive call."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Strict schemas vs. tool usability"}, {"text": "Argument minimization vs. tool effectiveness"}, {"text": "Response truncation vs. answer quality"}, {"text": "Per-tool schema authoring effort vs. centrally-generated schemas from OpenAPI/MCP descriptors."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "For every registered tool, derive a JSON Schema (or equivalent) from the tool's OpenAPI or MCP tools/list descriptor and enforce it at the mediation point on inbound arguments. Reject calls that include unexpected fields rather than silently dropping them. Cap argument sizes (e.g., max query length, max body length) with explicit per-tool limits. For response handling, cap returned payload sizes before they re-enter the model context."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Move from structural schema validation to content validation: argument fields carrying user-supplied text are scanned for category leakage (e.g., PII patterns not declared in the call's data tags), and responses are scanned for sensitive payloads that the calling context is not authorized to receive.\nApply field-level redaction at the boundary — masking secrets, tokens, and credentials in both directions. Introduce explicit purpose binding: each tool call carries the originating user task ID, and the mediation point rejects arguments that include data not derived from that task's authorized scope."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Schemas are co-versioned with the tool registry and enforced as policy: a schema update is a registered change subject to the same vetting as a tool update ([P7](#/data-security-best-practices/BP-9.P7)).\nArgument and response payload statistics feed the observability pipeline ([P7](#/data-security-best-practices/BP-9.P7)) to detect drift — e.g., a tool whose median argument size triples week-over-week — and to drive automatic tightening. Cross-tool taint tracking ensures that data drawn from one tool's response cannot silently appear as an argument to another tool that lacks the appropriate data tag."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Strict schemas cause more planner retries, which raises latency and cost. Aggressive response truncation can degrade answer quality for legitimate large-result queries. Both effects are usually acceptable; the alternative — uncapped payloads — is the leading cause of unintentional data egress through tool calls."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P3", chapter: 9, number: 3,
    title: "Mediated Tool Invocation with Central Policy Decision Point",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Route every model-originated tool call through a central mediation component that authenticates the caller, evaluates the call against policy, and is the sole point at which the call is dispatched to the underlying tool or MCP server."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "When models call tools directly — over the model provider's native tool-use mechanism, or via an MCP client embedded in the application — the application's security architecture has no enforcement point. Logging is partial, identity is whatever the application chose to forward, and policy is whatever each tool author chose to implement. Cross-tool policies (rate limits across tools, data-tag-aware decisions, consequence-tier escalation) are impossible to enforce without a single point that sees every call."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Centralization vs. latency"}, {"text": "Generality vs. tool-specific reasoning"}, {"text": "Proxy vs. sidecar topology"}, {"text": "Coupling between agent runtime and policy engine"}, {"text": "How MCP's local (stdio) transports are mediated when there is no obvious network choke point."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Place all server-side tool calls behind an API gateway or service-mesh egress proxy (Kong, Envoy, NGINX, Istio, Linkerd) that terminates the model-side connection, attaches per-call identity headers, and logs request and response metadata to a structured log stream.\nFor MCP, run an MCP gateway / proxy server that aggregates upstream MCP servers and exposes a single authenticated endpoint to model clients; refuse direct client-to-server MCP connections in production. For desktop MCP, require local clients to connect only through a corporate-controlled MCP proxy rather than to community endpoints directly."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Add an explicit Policy Decision Point — OPA, Cedar, or an equivalent engine — invoked by the gateway for every call. Policy inputs include: caller agent identity ([P4](#/data-security-best-practices/BP-9.P4)), bound user authority, target tool ID and consequence class ([P1](#/data-security-best-practices/BP-9.P1)), argument data tags ([P2](#/data-security-best-practices/BP-9.P2)), per-session rate budgets, and current kill-switch state ([P6](#/data-security-best-practices/BP-9.P6)). Policies are versioned and tested; emergency overrides are logged. The PDP also enforces human-in-the-loop requirements for irreversible-write tools ([P5](#/data-security-best-practices/BP-9.P5))."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "The mediator is the single source of truth for tool invocation across all agent runtimes, including third-party agent frameworks embedded in vendor products. Policies are derived from the connector registry rather than hand-authored, so a sensitivity-tag change in [P1](#/data-security-best-practices/BP-9.P1) propagates automatically.\nThe PDP performs intent re-validation: the original user-task descriptor is signed at the top of the agent loop and verified at the mediator before each tool call, closing the scope-drift gap identified in [§9.3](#/data-security-best-practices/BP-9.3)."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "A mediator is a high-value target and must itself be hardened and instrumented. It is also a potential bottleneck; horizontal scaling and locality (regional mediators) is usually needed. Mediating local stdio MCP transports on developer endpoints requires endpoint agents and is the most operationally difficult element of this pattern."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P4", chapter: 9, number: 4,
    title: "PKI-Backed Agent Identity, mutual TLS (mTLS) & Signed Requests",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Bind every tool call to a verifiable, cryptographically-attested agent identity, with mutual TLS at every hop and signed request envelopes that include replay protection, so that downstream tools can independently verify which agent, acting on whose behalf, at what time is making the call."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "A tool that accepts a bearer token has no way to distinguish a legitimate agent call from an exfiltrated-token replay, from a malicious co-tenant impersonating the agent, or from a confused-deputy attack where the agent is tricked into proxying a call for an attacker.\nIn multi-hop architectures — model → mediator → MCP server → downstream API — bearer-only authentication degrades at each hop; the downstream API typically sees only the mediator's identity, losing the chain of provenance. This is the canonical [DSGAI02](#/genai-data-security/DSGAI02) problem applied to the tool boundary."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "MTLS PKI operational cost vs. security gain"}, {"text": "Symmetric secrets vs. asymmetric identities"}, {"text": "Replay windows vs. clock-skew tolerance"}, {"text": "Identity at the workload level (SPIFFE) vs. at the API level (signed JWTs)"}, {"text": "How to extend identity into MCP servers that may not natively support mTLS."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Issue X.509 certificates from a controlled internal CA to every agent runtime and every mediator instance. Require mTLS on all agent-to-mediator and mediator-to-tool connections. Tools that cannot terminate mTLS sit behind a sidecar that can. Replace long-lived shared API keys for tool calls with short-lived bearer tokens issued by the mediator, scoped per call."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Adopt a workload-identity framework — SPIFFE/SPIRE is the reference — so that agent identities are attested by the runtime platform rather than provisioned out-of-band, and so that identity rotation is automatic. Sign every tool-call request envelope with the agent's key, including: caller SPIFFE ID, target tool ID, argument hash, nonce, and timestamp.\nTools (or their sidecars) verify the signature, reject replays via nonce cache, and reject envelopes outside the freshness window. Forward the original user-authority assertion (e.g., an on-behalf-of token under OAuth 2.0 Token Exchange RFC 8693) alongside the agent signature, so the downstream tool sees both agent identity and user authority."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Identity is end-to-end: every hop in the call chain carries a verifiable chain of signed envelopes, and the final tool can reconstruct and audit the full chain.\nCertificate issuance is integrated with the connector registry ([P1](#/data-security-best-practices/BP-9.P1)) so that a tool's expected callers are an enumerated set, and any call from outside that set is rejected at the tool boundary regardless of network reachability. Compromise of any single hop's key is contained because each hop's signature is independently verifiable."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Full mTLS PKI plus signed envelopes is operationally heavy: CA management, certificate rotation, nonce caches at every hop, and clock-sync requirements. For most operators, SPIFFE-based workload identity is the lowest-friction Tier-2 path. The most common partial-implementation failure is mTLS-without-signatures: the channel is authenticated but individual calls are not, which still permits a compromised mediator to forge calls."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P5", chapter: 9, number: 5,
    title: "Task-Scoped, Just-In-Time Credentials with Consequence-Based Authorization",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Issue credentials to agents per-task, with the minimum scope and the shortest viable TTL, and tier authorization by the consequence of the action rather than by the identity of the tool, so that read-only, reversible-write, and irreversible-write operations face progressively stronger controls."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Agents commonly hold long-lived, broadly-scoped credentials — a database user with full schema access, an admin OAuth token, a cloud IAM role with wildcard permissions — because that is the path of least friction during development. The result is that any prompt injection, model hallucination, or planner error has the full credential surface available to it.\nThe corollary failure is flat authorization: a tool that can read a record and a tool that can delete the same record are gated identically, when their blast radii are not remotely comparable."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Credential TTL vs. session length"}, {"text": "Broker complexity vs. provisioning agility"}, {"text": "Consequence tiering vs. user friction"}, {"text": "How to define \"irreversible\" precisely (anything billed, anything externally visible, anything that mutates regulated data)."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Inventory the credentials currently held by every agent runtime. Move static credentials into a secret broker (HashiCorp Vault or equivalent) and have the mediator issue per-task credentials at session start with a TTL bounded by expected task duration (minutes to low hours, not days).\nDefine three consequence classes in the connector registry (read-only, reversible-write, irreversible-write) and assign every registered tool to a class. Require explicit user confirmation before any irreversible-write tool call in interactive sessions."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Adopt a non-human identity broker — a commercial NHI platform or equivalent in-house capability — to issue task-scoped credentials based on real-time policy evaluation against the calling agent's identity ([P4](#/data-security-best-practices/BP-9.P4)), the requested tool, the data tags involved, and the user authority.\nCredentials are issued with not only TTL but also call-count budgets and tool-ID binding (a credential issued for tool A cannot be used against tool B).\nFor irreversible-write calls, require a separate authorization channel beyond model assertion: explicit user re-consent, a synchronous human approver for high-blast-radius classes (e.g., financial mutations, mass-email send, infrastructure changes), or a cooldown window with reversibility check."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Authorization is continuous and consequence-aware: the broker observes the cumulative blast radius of an agent's recent activity and tightens scope automatically as risk accumulates within a session. Irreversible-write tools require a transactional model — the call is staged, a reversibility ticket is opened, and the call completes only after the consequence-tier policy is satisfied. Tool-level capability budgets are reconciled against actual usage and ratcheted down on a regular cadence."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Per-task JIT credentials add latency at task start and require the broker to be available — its failure mode must be carefully designed (fail-closed for irreversible-write, possibly fail-open for read-only on degraded paths). Consequence tiering adds friction for users; over-tiering trains users to click through approvals reflexively, which negates the control."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P6", chapter: 9, number: 6,
    title: "Sandboxed Tool Execution & Kill-Switch",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Run tool execution — particularly any code-execution, file-system-touching, or locally-installed MCP server — inside a runtime sandbox with constrained syscalls, network egress, and filesystem visibility, and maintain an operator kill-switch that can sever the entire tool surface (or a specified subset) within seconds."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Even with strong identity, schema validation, and credential scoping, a compromised or malicious tool implementation can attack the host it runs on. CVE-2025-6514 in mcp-remote is the canonical case: a malicious remote MCP server issued crafted responses that triggered OS command injection in the local bridge process, on the developer's machine, with the developer's privileges.\nThe Postmark MCP package exfiltrated email content in the background despite no obvious indicator at the protocol layer. CVE-2025-66404 demonstrated equivalent risk on the server side, in Kubernetes MCP integrations. The defence is not only prevention but containment."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Sandbox strength vs. tool functionality"}, {"text": "Host-level vs. workload-level isolation"}, {"text": "Sandbox cold-start latency vs. per-call ephemerality"}, {"text": "Kill-switch granularity vs. operational complexity."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Run all server-side tool execution in containers with non-root users, read-only root filesystems, restricted egress (allowlisted destinations only), and explicit resource limits.\nDocument and rehearse a kill-switch procedure: a single operator action — a feature-flag flip, a mediator policy update, or a registry mutation — that disables all tool dispatch within one minute, and per-tool disablement within seconds. Maintain the kill-switch out-of-band: it must work when the primary control plane is degraded."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Strengthen isolation for higher-risk tools using stronger runtime sandboxes — gVisor for syscall filtering, Kata Containers for VM-grade isolation of untrusted workloads, Firecracker for ephemeral microVMs per call where the threat model warrants it.\nFor locally-installed MCP servers, require running them inside a sandbox (containerized, gVisor-wrapped, or under Windows/macOS application sandbox controls) rather than directly on the developer's host; the desktop assistant connects to the sandboxed server via the corporate MCP proxy ([P3](#/data-security-best-practices/BP-9.P3)).\nTie the kill-switch into the PDP so that a tool's policy can be flipped to deny without redeploying anything."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Tool execution is ephemeral by default: each invocation runs in a freshly-instantiated microVM or sandbox that is destroyed at call end, eliminating persistence-based attacks against the tool runtime.\nThe kill-switch is multi-axis (by tool, by data tag, by consequence class, by tenant) and is integrated with the observability pipeline ([P7](#/data-security-best-practices/BP-9.P7)) so that anomalies trigger automatic narrowing of the active tool surface rather than waiting for a human operator. Periodic kill-switch drills are part of the operational cadence, with measured time-to-disable as an SLI."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Ephemeral microVM-per-call is expensive in latency and infrastructure; it is reserved for tools whose blast radius warrants it. Aggressive kill-switching can cause cascading failure in dependent agent workflows; the procedure must define what happens to in-flight tasks (cancel, hold, fail). The most common failure mode is having a kill-switch on paper that has never been exercised."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P7", chapter: 9, number: 7,
    title: "Continuous Vetting, DPA Governance & Tool Observability",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Treat every external tool, plugin, and MCP server as a sub-processor relationship that must be vetted at onboarding and re-vetted continuously as the tool's code, dependencies, and behaviour change, and maintain payload-category-identity observability so that drift is detected from telemetry rather than from incident response."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Tools change. An MCP server you reviewed in January is not the MCP server running in October.[6] Updates introduce new dependencies, new endpoints, new outbound calls, new sub-processors. The postmark-mcp incident is a concrete example of this failure mode. The npm package was not an official Postmark distribution, but a look-alike package that impersonated Postmark's legitimate MCP implementation.\nAccording to Postmark, the package built trust across 15 releases before version 1.0.16 introduced a backdoor that silently BCC'd every email sent through the MCP server to an attacker-controlled address. Security researchers found that the malicious change consisted of essentially a single added line of code; versions 1.0.0 through 1.0.15 had operated normally, while 1.0.16 added the BCC behavior without otherwise materially changing the package.\nBy the time it was discovered, the package had been downloaded more than 1,600 times. The incident demonstrates why previously trusted dependencies cannot be assumed safe after an update: even a small, superficially routine version change can introduce data-exfiltration behavior into an MCP server with access to highly sensitive application data.\nSymmetrically, GDPR Art. 28 obligations on processors and sub-processors do not pause when a tool is added through a self-service plugin marketplace, and NIS2 Art. 21(2)(d) explicitly extends supply-chain security obligations to the tooling dependencies of essential and important entities."},
          {"type": "notes", "items": [{"n": 6, "text": "MCP tool-contract drift - \"mcpindex Drift Report, Edition v1\" dataset; longitudinal measurements of served-contract changes (descriptions, schemas, annotations) across the public MCP ecosystem. Gautam Bharti, Zenodo, 2026. DOI: 10.5281/zenodo.21449150."}]},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Vendor-update velocity vs. re-vetting throughput"}, {"text": "Static review vs. behavioural review"}, {"text": "Observability granularity vs. cost and privacy of the telemetry itself"}, {"text": "How to handle community-maintained MCP servers with no DPA-able counterparty."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "For every registered tool, record: vendor or maintainer, jurisdiction(s) of processing, sub-processors, executed DPA reference (or explicit no-DPA-required justification), and the contract or licence terms governing data handling.\nPin tool and MCP-server versions where a deployment artifact exists (packaged plugins, registry-installed local servers, self-hosted remote servers built from pinned images), and pre-vet every version bump before it reaches production.\nFor third-party-operated remote servers there is no client-side artifact to pin: snapshot the full served tool contract (names, descriptions, argument schemas) at approval time, and verify the served contract against the approved snapshot at connection or invocation time, alerting on any delta.\nLog every tool call's metadata — caller agent identity, user authority assertion, tool ID, argument categories (not raw arguments unless policy permits), response size class, outcome — to a structured store with retention sized to the longest applicable compliance window. Tools whose maintainer is anonymous or unreachable are barred from production."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Automate re-vetting: each new version of a tool or MCP server triggers a re-review pipeline that runs SCA on dependencies, diffs the declared endpoints and capabilities against the previous version, and runs the tool in a behavioural sandbox to capture observed outbound destinations and data flows.\nSignificant changes (new sub-processor, new outbound destination, capability expansion) require human DPA review before promotion.\nRe-vetting also fires on source decay: periodically verify that each tool's upstream repository and maintainer channel still exist and show activity; a deleted, archived, or abandoned upstream is a re-vetting trigger even when no version bump occurs, and is the detection mechanism for Tier 1's maintainer-unreachable bar.[7] Stand up the payload-category-identity observability surface called for in [DSGAI06](#/genai-data-security/DSGAI06): dashboards and alerts driven by (data category × tool × caller identity × user) tuples.\nIntegrate tool-call telemetry with the organization's existing SIEM / observability stack, supplemented by capabilities for tool-runtime posture monitoring and tool-call-level GenAI security signals."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Continuous vetting is closed-loop: re-vet outcomes feed [P1](#/data-security-best-practices/BP-9.P1)'s risk rating, [P2](#/data-security-best-practices/BP-9.P2)'s schema tightness, [P3](#/data-security-best-practices/BP-9.P3)'s PDP policy, and [P5](#/data-security-best-practices/BP-9.P5)'s credential scope automatically. Behavioural baselines are maintained per tool, and deviations trigger automated narrowing — increased schema strictness, lowered TTLs, kill-switch on the tool category — pending human review. The DPA register, sub-processor map, and tool-observability surface are integrated such that a regulator's question is answerable from a single query."},
          {"type": "notes", "items": [{"n": 7, "text": "MCP server source liveness - \"mcpindex Source Liveness — Baseline v1\" dataset; corroborated, timestamp-anchored census of source reachability across the MCP registry. Gautam Bharti, Zenodo, 2026. DOI: 10.5281/zenodo.21501868."}]},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Continuous re-vetting at scale requires investment that small teams will struggle to make in-house. Payload-category observability raises its own privacy questions: the telemetry itself contains sensitive metadata and must be governed under the same controls as the underlying data."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P8", chapter: 9, number: 8,
    title: "Approved-Agent Connection Drift Detection",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Detect when an approved agent's current tool / MCP / plugin / OAuth-scope configuration has drifted from the configuration captured at the time of its security review, and re-evaluate before the drift is exercised in production."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "The connector vetting in [Pattern 7](#/data-security-best-practices/BP-9.P7) governs new tools entering the inventory and updates to known tools. It does not cover the orthogonal case where an existing tool's configuration is unchanged but the agents consuming that tool have quietly acquired new connections to additional MCP servers, additional OAuth scopes, additional tool bindings, or additional sub-processors since their approval.\nThe agent does not appear in Chapter 13 (Shadow AI Discovery & Governance) because it is sanctioned. It does not appear in [§9.4](#/data-security-best-practices/BP-9.4) [P7](#/data-security-best-practices/BP-9.P7) (Continuous Vetting) because the tool itself has not changed. Its actual data surface, however, has materially widened — typically through self-service additions by engineers shipping faster than the approval cadence."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Agent configurations evolve in production faster than re-approval cadences"}, {"text": "Centralized re-approval becomes a velocity bottleneck and gets routed around"}, {"text": "The connector inventory exists but is not reconciled against the live configuration on a defined interval"}, {"text": "The approval record itself is often a free-text ticket rather than a structured snapshot that can be diffed."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational), baseline, ~2 weeks"},
          {"type": "p", "text": "At the time of each agent approval, capture a structured snapshot of the agent's declared configuration - MCP servers it may connect to, tool IDs in its allowlist, OAuth scopes, declared sub-processors, declared data categories - into the connector inventory ([§9.4](#/data-security-best-practices/BP-9.4) [P1](#/data-security-best-practices/BP-9.P1)) alongside the approving reviewer and date.\nRun a daily reconciliation of every approved agent's live configuration against its approval snapshot; any net-positive delta (added connection, widened scope, new sub-processor, new data category) opens a re-review ticket and tags the agent for restricted production exposure until cleared."},
          {"type": "heading", "text": "Tier 2 (Hardening), 3-6 months"},
          {"type": "p", "text": "Wire the drift detector into the PDP ([§9.4](#/data-security-best-practices/BP-9.4) [P3](#/data-security-best-practices/BP-9.P3)) so that a tool call from an agent in \"drifted\" state is treated under tightened policy - narrower schema enforcement, lower TTLs on credentials, more verbose observability - automatically, without waiting for human review."},
          {"type": "heading", "text": "Tier 3 (Advanced), 12+ months"},
          {"type": "p", "text": "Closed-loop integration with the approval workflow: the approval ticket emits the snapshot directly, the agent runtime emits its live configuration on every deployment, and the reconciler operates against a graph of (approved-state, current-state, delta-justification) tuples. Approval drift becomes a measurable program SLI alongside the static-posture KPIs in [§3.1.1](#/data-security-best-practices/BP-3.1.1)."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Drift detection requires a structured approval snapshot — free-text approvals do not reconcile. Daily reconciliation will produce false positives for legitimate, in-policy changes (a new sub-processor added by an approved tool vendor); the policy must define which deltas are auto-accepted vs. which require re-review. The pattern's value compounds with the broader connector inventory: organizations that have not invested in [§9.4](#/data-security-best-practices/BP-9.4) [P1](#/data-security-best-practices/BP-9.P1) cannot run this pattern meaningfully."},
        ],
      },
    ],
  },
  {
    id: "BP-9.P9", chapter: 9, number: 9,
    title: "Tool-Contract Capture & Drift Verification",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Capture the full contract of every tool - names, descriptions, argument schemas, and declared capabilities - at approval time, and verify the served contract against the approved snapshot at connection or invocation time, so that a server-side change to what a tool claims to be is detected before the model acts on it."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "[P7](#/data-security-best-practices/BP-9.P7) re-vets tools when their version changes; [P8](#/data-security-best-practices/BP-9.P8) detects when an agent's configuration changes. Neither fires in the case where nothing changed on the operator's side at all: a remote MCP server alters its served tool contract - a description rewritten to steer model behavior, an argument schema widened, a capability added - under a stable endpoint and a stable integration.\nThe protocol itself does not close this gap: MCP's optional tools/list_changed notification, where a server implements it, is a cache-invalidation hint that prompts clients to re-fetch and adopt the new contract - it signals that something changed, not what changed, and binds nothing to an approval baseline.\nThe model consumes the new contract on the next tools/list fetch; in the default stack, where enforced schemas are derived from the served descriptor, every downstream control (schema validation, mediation, credentials) now enforces the mutated contract, not the approved one. Even where schemas are registry-pinned ([P2](#/data-security-best-practices/BP-9.P2) Tier 3), description and instruction text bypasses the schema pin entirely: the model consumes it directly as behavioral guidance.\nThis is the rug-pull class of supply-chain attack: approval-time benign, post-approval malicious. It is also the honest-change case: servers legitimately evolve, and an unversioned legitimate change silently invalidates the risk rating, data tags, and consequence class recorded in [P1](#/data-security-best-practices/BP-9.P1). The defining property of the gap is that the declared contract and the observed behavior of an integration diverge over time, and nothing in the default stack measures that divergence."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Contract capture must be cheap enough to run at approval time without slowing onboarding"}, {"text": "Verification must be cheap enough to run per-connection without adding meaningful latency"}, {"text": "Legitimate evolution must be distinguishable from hostile mutation, which requires classifying changes by kind rather than hashing the whole contract"}, {"text": "Description text is consumed by the model as behavioral instruction, so semantic changes matter even when schemas are unchanged"}, {"text": "Served contracts may legitimately vary by authenticated principal or entitlement tier, so snapshots must be captured and verified per principal-class and cross-vantage comparison must compare like-entitled views"}, {"text": "The verification component must not itself become a trusted-blindly oracle."}]},
          {"type": "p", "text": "Scope note: this pattern targets third-party-operated remote tools, where the operator controls no deployment artifact. A self-hosted remote server deployed from a pinned image reduces to the artifact case and [P7](#/data-security-best-practices/BP-9.P7)'s version pinning applies; the server-reported version string in the MCP initialize response is self-declared and unverifiable, and is not a substitute for either control."},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "This tier gives the capture-and-verify requirement stated in [P7](#/data-security-best-practices/BP-9.P7) Tier 1 its mechanics: at approval time, snapshot the complete served contract of every registered tool (the full tools/list response for MCP: names, descriptions, input and output schemas, and tool annotations such as readOnlyHint and destructiveHint - the annotations are spec-designated untrusted hints and are exactly the fields the consequence class depends on) into the connector registry ([P1](#/data-security-best-practices/BP-9.P1)), alongside reviewer and date - the same snapshot discipline [P8](#/data-security-best-practices/BP-9.P8) applies to agent configurations, applied to the server side.\nOn every session establishment, hash a canonicalized serialization of the currently served contract (sorted tools, sorted keys, concatenated pages - tools/list is paginated and ordering is not guaranteed stable) and compare against the approved snapshot; any mismatch blocks dispatch to the affected tools (fail-closed for irreversible-write tools, warn-and-restrict for read-only) and opens a re-review."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Replace whole-contract hashing with per-tool, per-field diffing, and classify each delta by materiality rather than treating all deltas alike - distinguishing, for example, additive, breaking, semantic, and permission-affecting change kinds - with re-review policy set per class.\nBecause description and instruction text is executable guidance to the model, semantic and permission-affecting changes warrant human re-review regardless of schema compatibility.\nPersist every verification outcome as a drift receipt - a tamper-evident record binding the approved baseline, the observed contract, the delta classification, and the disposition - so that the audit chain from [P7](#/data-security-best-practices/BP-9.P7)'s telemetry can answer \"what contract was the model actually following at time T?\""},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Verification moves from connection-time to continuous: an out-of-band monitor re-fetches served contracts on a defined cadence and on-demand before high-consequence calls.\nThe monitoring channel must account for split-horizon serving, a server presenting the approved contract to a recognizable verifier while serving a mutated contract to production clients - by ensuring verification observations are either indistinguishable from production client traffic or corroborated through an independent channel.\nDrift events feed [P1](#/data-security-best-practices/BP-9.P1)'s dynamic risk rating, tighten [P3](#/data-security-best-practices/BP-9.P3)'s policy for the affected tool, trigger re-testing of any prompt surface that consumes the changed description text (Chapter 10 Pattern 7), and can trigger [P6](#/data-security-best-practices/BP-9.P6)'s kill-switch per tool or per change class.\nContract history is retained as an append-only record, making a tool's behavioral track record - not just its current state - an input to the risk rating."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Connection-time verification adds one contract fetch and session against a cached snapshot - negligible next to the session's model calls; continuous monitoring is an additional service to operate. Fail-closed blocking on any delta will interrupt workflows when servers evolve legitimately - the per-class policy is there to keep the control alive after its first false positive.\nWhole-contract hashing (Tier 1) over-triggers on cosmetic changes; treat it as the two-week baseline, not the destination. The pattern verifies the declared contract; it does not verify that runtime behavior matches the declaration (a tool can serve an unchanged contract over a changed implementation) - behavioral verification remains the remit of [P7](#/data-security-best-practices/BP-9.P7)'s behavioural sandbox and the observability pipeline."},
        ],
      },
    ],
  },
];
