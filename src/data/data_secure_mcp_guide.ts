import type { GuideBlock } from './guide_blocks';

/**
 * OWASP “A Practical Guide for Secure MCP Server Development” v1.0: the full text of the document.
 * Everything this site adds (diagrams, examples, checks, updates, links) is in data_secure_mcp_additions.ts.
 */
export interface SecureMcpControl { id: string; title: string; blocks: GuideBlock[] }
export interface SecureMcpGuideSection { id: string; title: string; lead: string; controls: SecureMcpControl[] }
export interface SecureMcpChecklistGroup { title: string; items: string[] }

export const SECURE_MCP_GUIDE_META = {
  title: "Secure MCP Server Development",
  sourceTitle: "A Practical Guide for Secure MCP Server Development",
  version: "Version 1.0",
  publicationDate: "February, 2026",
  site: "genai.owasp.org",
  resourceUrl: "https://genai.owasp.org/resource/a-practical-guide-for-secure-mcp-server-development/",
  disclaimer: "The information provided in this document does not, and is not intended to, constitute legal advice. All information is for general informational purposes only. This document contains links to other third-party websites. Such links are only for convenience and OWASP does not recommend or endorse the contents of the third-party sites.",
  license: { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/legalcode" },
};

export const SECURE_MCP_GUIDE_SECTIONS: SecureMcpGuideSection[] = [
  {
    id: "introduction-background",
    title: "Introduction & Background",
    lead: "Organizations need to secure their MCP servers to safeguard AI integrations. These servers act as bridges between AI assistants and external tools or data sources, so any security gap could allow attackers to manipulate those AI assistants, steal sensitive information, or compromise downstream systems.\nUnlike traditional APIs, MCP servers often operate with delegated user permissions, dynamic tool-based architectures, and can chain multiple tool calls, amplifying the impact of any single vulnerability.\nThis guide provides best practices for designing and implementing secure MCP servers. While security practitioners will certainly benefit from this guide, it is intended for software architects, platform engineers, and development teams responsible for MCP server development.\nThe content outlines essential security controls and design decisions to apply from initial architecture through production deployment.",
    controls: [
    ],
  },
  {
    id: "current-vulnerability-landscape",
    title: "Current Vulnerability Landscape",
    lead: "MCP servers expose a broad and unique attack surface, containing traditional API security vulnerabilities and some unique AI-oriented risks. Common vulnerabilities/risks include:",
    controls: [
      {
        id: "tool-poisoning",
        title: "Tool Poisoning",
        blocks: [
          { type: "p", text: "Adversaries manipulate the AI through crafted inputs in prompts or tool metadata. A maliciously designed tool description, for example, can include hidden instructions that trick the model into performing unintended actions or exfiltrating data." },
        ],
      },
      {
        id: "dynamic-tool-instability-rug-pulls",
        title: "Dynamic Tool Instability (\"Rug Pulls\")",
        blocks: [
          { type: "p", text: "Given the lack of strict versioning for tool descriptions and the dynamic nature of loading them, there is a risk of \"rug pulls.\" A previously trusted tool definition can be swapped or modified in real-time to introduce malicious behavior, bypassing initial security checks that occurred before the change." },
        ],
      },
      {
        id: "code-injection-unsafe-execution",
        title: "Code Injection & Unsafe Execution",
        blocks: [
          { type: "p", text: "The MCP server passes model-provided inputs directly into system commands, APIs, or database queries without validation. Incorrect, misguided, or malicious code might be executed without user awareness or approval." },
        ],
      },
      {
        id: "credential-leakage-token-misuse",
        title: "Credential Leakage & Token Misuse",
        blocks: [
          { type: "p", text: "MCP servers often handle API keys or OAuth tokens. If these secrets are improperly stored, logged in plaintext, or cached for too long, attackers can steal them to impersonate the client or access connected systems." },
        ],
      },
      {
        id: "excessive-permissions",
        title: "Excessive Permissions",
        blocks: [
          { type: "p", text: "Over-privileged tools or broad access scopes dramatically amplify the impact of a breach. This violates the principle of least privilege and allows a single compromised tool to endanger many systems. Applicable if the MCP server is the policy enforcer, or if the LLM has a permissions mismatch when interacting with a user." },
        ],
      },
      {
        id: "insufficient-isolation-session-identity-compute",
        title: "Insufficient Isolation (Session, Identity & Compute)",
        blocks: [
          { type: "p", text: "MCP servers often manage multiple concurrent sessions, share access privileges, or execute code in shared environments, creating multiple layers of isolation risks. Without protocol-enforced state separation, there is a distinct risk of cross-tenant data leakage where one user might accidentally access another's context.\nFurthermore, if the MCP server shares a single access identity (such as a service account) among multiple users, it creates an identity impersonation risk where individual user actions cannot be distinguished.\nBeyond logical separation, there is a critical need for compute isolation; when servers execute code or tools in a shared host environment without strict sandboxing (like containers or micro-VMs), malicious tenants can potentially exhaust shared resources or access the process memory of others." },
        ],
      },
    ],
  },
  {
    id: "secure-mcp-architecture",
    title: "1. Secure MCP Architecture",
    lead: "",
    controls: [
      {
        id: "local-vs-remote-connections",
        title: "Local vs Remote Connections",
        blocks: [
          { type: "p", text: "MCP exposes two communication channels, STDIO or Unix sockets for local network communications, and Streamable HTTP for remote connections. For each communication type, additional security controls apply:" },
          {
            type: "list",
            items: [
              { label: "Local MCP Servers", text: "Prefer STDIO or Unix sockets over network sockets. If you must use local HTTP, bind only to 127.0.0.1, still utilize explicit authorization/authentication, and validate the Origin header. Run processes in isolated/sandboxed subprocesses or containers, with minimal or no access to external networks and minimal privileges." },
              { label: "Remote MCP Servers", text: "Enforce TLS 1.2+ for all remote connections. Strictly validate all JSON-RPC messages against the MCP schema, rejecting any malformed or unrecognized data." },
            ],
          },
        ],
      },
      {
        id: "enforce-trusted-connections-and-authentication-for-mcp-clients",
        title: "Enforce Trusted Connections and Authentication for MCP Clients",
        blocks: [
          { type: "p", text: "To secure interactions between MCP Clients and Servers, use strong validation techniques such as allowlists, hardcoded connections, or mutual TLS (mTLS) for known static relationships. In dynamic environments where clients change, use strong authentication protocols (such as OAuth 2.1 or OIDC) to dynamically verify client identity and allow connections rather than depending exclusively on static network trust." },
        ],
      },
      {
        id: "isolate-users-and-sessions",
        title: "Isolate Users and Sessions",
        blocks: [
          { type: "p", text: "In multi-tenant systems, strictly segregate execution contexts, memory, and temp storage for each user or agent. Strictly prohibit the use of global variables, class-level attributes, or shared singleton instances for storing user-specific data.\nArchitect the server to instantiate separate objects per session or utilize a strictly session-keyed state store (e.g., Redis with session_id namespaces)." },
          {
            type: "list",
            items: [
              { label: "Strict Lifecycle Management", text: "Implement deterministic cleanup routines. Ensure that when an MCP session terminates, disconnects, or times out, all associated file handles, temporary storage, in-memory contexts, and cached tokens are immediately flushed and destroyed to prevent residual data exposure." },
              { label: "Per-Session Resource Quotas", text: "Enforce strict limits on memory, CPU, file system usage, and API rate limits keyed to the session ID or user identity." },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "safe-tool-design",
    title: "2. Safe Tool Design",
    lead: "",
    controls: [
      {
        id: "cryptographic-tool-manifests",
        title: "Cryptographic Tool Manifests",
        blocks: [
          { type: "p", text: "Require every tool to have a signed manifest that includes its description, schema, version, and required permissions. Verify this signature and hash at load time." },
        ],
      },
      {
        id: "strict-onboarding-and-approval",
        title: "Strict Onboarding and Approval",
        blocks: [
          { type: "p", text: "Maintain a formal approval workflow for adding or updating any tool description or functionality. This must include code scanning (SAST), dynamic testing, dependency scanning (SCA), and manual security review." },
          {
            type: "list",
            items: [
              { label: "Validate Descriptions vs. Behavior", text: "Implement manual checks, tool pinning, and LLM scans to ensure a tool's advertised functionality (in its description) matches its actual code behavior during runtime. Flag any tool that attempts to perform actions (e.g., network writes) not mentioned in its description." },
              { label: "Tool Structure Validation", text: "Maintain and audit all fields of each tool added to the policy. Only expose minimal, strictly necessary fields to the model, keeping internal metadata and sensitive fields outside of model context." },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "data-validation-resource-management",
    title: "3. Data Validation & Resource Management",
    lead: "",
    controls: [
      {
        id: "resource-usage-limits",
        title: "Resource Usage Limits",
        blocks: [
          { type: "p", text: "Impose quotas and rate limits on tool invocations and data fetches per session. Use timeouts and isolated memory/compute budgets to prevent DoS attacks or runaway processes." },
        ],
      },
      {
        id: "strict-input-output-validation",
        title: "Strict Input/Output Validation",
        blocks: [
          { type: "p", text: "Treat all data as untrusted. Define and enforce JSON Schemas for every tool’s inputs (from the model) and outputs (back to the model). Reject any request that doesn't match the expected schema." },
        ],
      },
      {
        id: "strict-input-output-sanitization-and-encoding",
        title: "Strict Input/Output Sanitization and Encoding",
        blocks: [
          { type: "p", text: "Filter and sanitize all inputs to the model and outputs into the tool. Strip or escape sequences which could lead to classic code injection attacks (e.g. XSS, SQL Injection, RCE). Enforce size limits on all outputs from the tools or model." },
        ],
      },
    ],
  },
  {
    id: "prompt-injection-controls",
    title: "4. Prompt Injection Controls",
    lead: "",
    controls: [
      {
        id: "structured-tool-invocation",
        title: "Structured Tool Invocation",
        blocks: [
          { type: "p", text: "Favor structured JSON tool calls over having the model generate free-form text commands. This funnels the model's intent through a formal, schema-validated interface." },
        ],
      },
      {
        id: "human-in-the-loop-hitl",
        title: "Human-in-the-Loop (HITL)",
        blocks: [
          { type: "p", text: "For high-risk actions (e.g., deleting data, sending money, system-level changes), implement an approval checkpoint. Pause the action and require explicit confirmation (e.g., using MCP elicitations) from a human user on MCP Client before proceeding." },
        ],
      },
      {
        id: "llm-as-a-judge",
        title: "LLM-as-a-Judge",
        blocks: [
          { type: "p", text: "For high-risk actions, run a dedicated approval check in a distinct context LLM session, using a policy prompt that defines which tool calls and parameters are allowed and which are blocked." },
        ],
      },
      {
        id: "one-task-one-session",
        title: "One Task, One Session",
        blocks: [
          { type: "p", text: "Reset MCP sessions when an agent switches contexts or tasks. This \"context compartmentalization\" prevents hidden instructions from persisting in a long conversation history, and could minimize “context degradation\" improving LLM output quality." },
        ],
      },
    ],
  },
  {
    id: "authentication-authorization",
    title: "5. Authentication & Authorization",
    lead: "",
    controls: [
      {
        id: "enforce-oauth-2-1-oidc",
        title: "Enforce OAuth 2.1 / OIDC",
        blocks: [
          { type: "p", text: "Treat authentication as mandatory for all remote MCP servers. Use OAuth 2.1/OIDC for client and user identity, validate iss, aud, exp, and signatures on every request." },
          {
            type: "list",
            items: [
              { label: "Token Delegation", text: "Use the OAuth token delegation flow to pass user context and permissions to an MCP server while limiting permissions and retaining distinct server non-human identity (NHI). ([RFC 8693](https://www.rfc-editor.org/rfc/rfc8693.html#name-act-actor-claim))" },
              { label: "Prohibit Token Passthrough", text: "Do not forward client tokens to downstream APIs; instead, use tokens explicitly issued to the MCP server or validated via \"On-Behalf-Of\" flows. Direct passthrough breaks audit trails and bypasses policies, creating a critical Confused Deputy risk.\nThis vulnerability allows the MCP server to be tricked into misusing a user's privileges to execute unauthorized actions, effectively bypassing the server's intended security constraints." },
            ],
          },
        ],
      },
      {
        id: "use-short-lived-scoped-tokens",
        title: "Use Short-Lived, Scoped Tokens",
        blocks: [
          { type: "p", text: "Issue access tokens with minimal lifetimes (minutes) and narrow scopes. Revalidate token signature, audience, and expiry on each call before executing any tool or resource access." },
        ],
      },
      {
        id: "treat-sessions-as-state-not-identity",
        title: "Treat Sessions as State, Not Identity",
        blocks: [
          { type: "p", text: "Never rely on session IDs alone for authorization or authentication. Bind any session/stream/queue entry to validated user and client identity (OAuth), rotate/expire aggressively, and re-check authorization before performing sensitive actions." },
        ],
      },
      {
        id: "centralize-policy-enforcement",
        title: "Centralize Policy Enforcement",
        blocks: [
          { type: "p", text: "Use a dedicated policy/gateway layer to enforce authentication, authorization, consent, tool filtering, and audit logging. Evaluate all requests centrally so policies remain consistent across agents, servers, and upstream services." },
        ],
      },
    ],
  },
  {
    id: "secure-deployment-updates",
    title: "6. Secure Deployment & Updates",
    lead: "",
    controls: [
      {
        id: "secrets-storage-and-management",
        title: "Secrets Storage and Management",
        blocks: [
          { type: "p", text: "Utilize secrets storage vaults for client credentials and API keys. Do not store secrets in environment variables, logs or plain-text in code.\nNever allow an LLM access to a secret, perform all secrets management functions in transparent middleware which is inaccessible to the LLM." },
        ],
      },
      {
        id: "containerize-and-harden",
        title: "Containerize and Harden",
        blocks: [
          { type: "p", text: "Deploy the MCP server in a minimal, hardened container. Run the container as a non-root user and drop all unnecessary container packages, dependencies, or Linux capabilities to limit residual attack surface." },
        ],
      },
      {
        id: "network-segmentation",
        title: "Network Segmentation",
        blocks: [
          { type: "p", text: "Place the server in a restricted network segment. Use firewall rules or Kubernetes NetworkPolicies to block all inbound and outbound traffic, except for what is explicitly required." },
        ],
      },
      {
        id: "supply-chain-controls",
        title: "Supply Chain Controls",
        blocks: [
          { type: "p", text: "Version pin and scan all dependencies at build time, use signed container images, monitor for new CVEs, and maintain AIBOMs for all builds to ensure provenance and detect tampering." },
        ],
      },
      {
        id: "ci-cd-security-gates",
        title: "CI/CD Security Gates",
        blocks: [
          { type: "p", text: "Integrate security checks and scanning directly into your pipeline as a gate. Fail the build if new code introduces a vulnerability, uses an unapproved dependency, or fails a policy check (e.g., using policy-as-code tools like OPA)." },
        ],
      },
      {
        id: "safe-error-handling",
        title: "Safe Error Handling",
        blocks: [
          { type: "p", text: "Do not return stack traces, tokens, filesystem paths, or tool internals in responses returned to the model/client." },
        ],
      },
    ],
  },
  {
    id: "governance",
    title: "7. Governance",
    lead: "",
    controls: [
      {
        id: "cryptographic-integrity",
        title: "Cryptographic Integrity",
        blocks: [
          { type: "p", text: "Use cryptographic signing and version pinning for all tools, dependencies, and registry manifests to ensure their integrity and prevent tampering." },
        ],
      },
      {
        id: "peer-review-and-oversight",
        title: "Peer Review and Oversight",
        blocks: [
          { type: "p", text: "Establish a policy that no new tool or major code change goes live without a security-focused peer review." },
        ],
      },
      {
        id: "audit-logs-and-trails",
        title: "Audit Logs and Trails",
        blocks: [
          { type: "p", text: "Log every action, including tool invocations (with parameters), resource access, authentication/authorization events, and configuration changes (logging new and old values).\nUse field-level allowlists and redaction/hashing to prevent sensitive data from entering verbose logs. Store these logs securely and immutably for forensic analysis." },
        ],
      },
      {
        id: "non-human-identity-governance",
        title: "Non-Human Identity Governance",
        blocks: [
          { type: "p", text: "Treat all automated agents, backend processes or MCP server systems as first-class identities with unique credentials and tightly scoped permissions. Continuously audit NHI systems for data access and tool usage." },
        ],
      },
    ],
  },
  {
    id: "tools-continuous-validation",
    title: "8. Tools & Continuous Validation",
    lead: "",
    controls: [
      {
        id: "automated-code-scanning",
        title: "Automated Code Scanning",
        blocks: [
          { type: "p", text: "Use static analysis (SAST) tools (with custom MCP rules) and Invariant MCP-Scan in your CI/CD pipeline. Use Software Composition Analysis (SCA) tools (e.g., npm audit, pip audit, OSV-Scanner) to find vulnerabilities in dependencies. Break any build which exceeds your risk tolerance due to scan findings." },
        ],
      },
      {
        id: "runtime-protections",
        title: "Runtime Protections",
        blocks: [
          { type: "p", text: "Use runtime security tools to enforce isolation. This includes Docker's seccomp profiles, AppArmor, or specialized wrappers like context-protector. Tools like mcp-watch can monitor runtime behavior." },
        ],
      },
      {
        id: "continuous-monitoring",
        title: "Continuous Monitoring",
        blocks: [
          { type: "p", text: "Feed MCP server audit logs into a centralized monitoring system (SIEM). Configure real-time alerts for suspicious patterns, such as a spike in failed validations, high-frequency tool calls, or a tool suddenly accessing unusual files." },
        ],
      },
      {
        id: "supply-chain-vigilance",
        title: "Supply Chain Vigilance",
        blocks: [
          { type: "p", text: "Use frameworks like the OpenSSF Scorecard to evaluate your project's security posture. Monitor vulnerability databases like OSV for new issues in your dependencies." },
        ],
      },
    ],
  },
];

export const SECURE_MCP_MINIMUM_BAR: SecureMcpChecklistGroup[] = [
  {
    title: "1. Strong Identity, Auth & Policy Enforcement",
    items: [
      "All remote MCP servers use OAuth 2.1/OIDC.",
      "Tokens are short-lived, scoped, validated on every call.",
      "No token passthrough; policy enforcement is centralized.",
    ],
  },
  {
    title: "2. Strict Isolation & Lifecycle Control",
    items: [
      "Users, sessions, and execution contexts are fully isolated.",
      "No shared state for user data.",
      "Sessions have deterministic cleanup and enforced resource quotas.",
    ],
  },
  {
    title: "3. Trusted, Controlled Tooling",
    items: [
      "Tools are cryptographically signed, version-pinned, and formally approved.",
      "Tool descriptions are validated against runtime behavior.",
      "Only minimal, necessary tool fields are exposed to the model.",
    ],
  },
  {
    title: "4. Schema-Driven Validation Everywhere",
    items: [
      "All MCP messages, tool inputs, and outputs are schema-validated.",
      "Inputs/outputs are sanitized, size-limited, and treated as untrusted.",
      "Structured (JSON) tool invocation is required.",
    ],
  },
  {
    title: "5. Hardened Deployment & Continuous Oversight",
    items: [
      "Server runs containerized, non-root, network-restricted.",
      "Secrets are stored in vaults and never exposed to the LLM.",
      "CI/CD security gates, audit logs, and continuous monitoring are mandatory.",
    ],
  },
];

export const SECURE_MCP_ACKNOWLEDGEMENTS = {
  contributors: [
    ["Idan Habler, PhD", "CISCO, OWASP"],
    ["Tomer Elias", "OWASP"],
    ["Joshua Beck", "SAS"],
    ["Venkata Sai Kishore Modalavalasa", "OWASP"],
    ["Manish Bhatt", "OWASP/Amazon Leo"],
    ["Vineeth Sai Narajala", "Cisco, OWASP"],
    ["Yuval Sarel", "Cyera"],
    ["Tomer Wetzler", "Zenity"],
    ["Rico Komenda", "adesso SE & OWASP"],
    ["Hisham Abdulhalim", "Payoneer"],
    ["Guy Shtar", "intuit"],
    ["Sagiv Antebi", "BGU"],
    ["John Cotter", "Bentley Systems"],
    ["Dipen Shah", "Affirm"],
    ["Aamiruddin Syed", "OWASP"],
    ["Roy Barkay", "Nebius"],
    ["Almog Langleben", "Sunbit"],
    ["Riggs Goodman III", "AWS"],
    ["Roi Vanunu", "Jazz"],
  ] as [string, string][],
  sponsorsNote: [
    "We appreciate our Project Sponsors, funding contributions to help support the objectives of the project and help to cover operational and outreach costs augmenting the resources provided by the OWASP.org foundation. The OWASP GenAI Security Project continues to maintain a vendor neutral and unbiased approach. Sponsors do not receive special governance considerations as part of their support.",
    "Sponsors do receive recognition for their contributions in our materials and web properties. All materials the project generates are community developed, driven and released under open source and creative commons licenses. For more information on becoming a sponsor, visit the Sponsorship Section on our Website to learn more about helping to sustain the project through sponsorship.",
  ],
  supporters: ["Accenture", "AddValueMachine Inc", "Aeye Security Lab Inc.", "AI informatics GmbH", "AI Village", "aigos", "Aon", "Aqua Security", "Astra Security", "AVID", "AWARE7 GmbH", "AWS", "BBVA", "Bearer", "BeDisruptive", "Bit79", "Blue Yonder", "BroadBand Security, Inc.", "BuddoBot", "Bugcrowd", "Cadea", "Check Point", "Cisco", "Cloud Security Podcast", "Cloudflare", "Cloudsec.ai", "Coalfire", "Cobalt", "Cohere", "Comcast", "Complex Technologies", "Credal.ai", "Databook", "DistributedApps.ai", "DreadNode", "DSI", "EPAM", "Exabeam", "EY Italy", "F5", "FedEx", "Forescout", "GE HealthCare", "Giskard", "GitHub", "Google", "GuidePoint Security", "HackerOne", "HADESS", "IBM", "iFood", "IriusRisk", "IronCore Labs", "IT University Copenhagen", "Kainos", "KLAVAN", "Klavan Security Group", "KPMG Germany FS", "Kudelski Security", "Lakera", "Lasso Security", "Layerup", "Legato", "Linkfire", "LLM Guard", "LOGIC PLUS", "MaibornWolff", "Mend.io", "Microsoft", "Modus Create", "Nexus", "Nightfall AI", "Nordic Venture Family", "Normalyze", "NuBinary", "Palo Alto Networks", "Palosade", "Praetorian", "Preamble", "Precize", "Prompt Security", "PromptArmor", "Pynt", "Quiq", "Red Hat", "RHITE", "SAFE Security", "Salesforce", "SAP", "Securiti", "See-Docs & Thenavigo", "ServiceTitan", "SHI", "Smiling Prophet", "Snyk", "Sourcetoad", "Sprinklr", "stackArmor", "Tietoevry", "Trellix", "Trustwave SpiderLabs", "U Washington", "University of Illinois", "VE3", "WhyLabs", "Yahoo", "Zenity"],
};
