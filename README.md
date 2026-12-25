<p align="center">
  <img src="./public/icon.png" width="128" height="128" alt="AI Security Nexus Logo" />
</p>

<h1 align="center">AI Security Nexus</h1>
<p align="center"><b>Interactive AI Security Framework Navigator, Threat Modeling & Red-Teaming Test Bible</b></p>
<p align="center"><a href="https://ai-security-nexus.thatsabyte.com/"><b>ai-security-nexus.thatsabyte.com</b></a></p>

The **AI Security Nexus** is an interactive, graphical exploration of global AI security frameworks. It serves as a dynamic "Security Bible" for AI systems, transforming static documentation from OWASP and Google into a functional navigator for security professionals, auditors, and developers.

## 🌟 Key Features

### Start here, for beginners
Ten short lessons in plain English with exercises, a glossary, and a reading plan for six kinds of system (chatbot, document assistant, agent, MCP server, own model, AI tools made by others). Written by this project: [start here](https://ai-security-nexus.thatsabyte.com/start/).

### 1. Multi-Framework Intelligence
Navigate the most influential AI security standards through specialized, color-coded interfaces:
- **🧠 OWASP Top 10 for LLM Applications (2026)**: The updated OWASP GenAI/LLM risk list covering Prompt Injection, Sensitive Information Disclosure, Excessive Agency, Supply Chain, Data and Model Poisoning, Unbounded Consumption, Misinformation, Hidden Context Exposure, Vector and Embedding Weaknesses, and Improper Output Handling.
- **⚙️ OWASP Machine Learning Security Top 10**: Critical risks for traditional ML systems including Adversarial Evasion and Data Poisoning.
- **🤖 OWASP Agentic Top 10 — Applications and Skills**: Two coordinated views keep the frameworks distinct and complete. **ASI01-ASI10** covers application-wide risks such as goal hijack, tool misuse, identity abuse, agentic supply chains, RCE, poisoned memory, inter-agent communication, cascading failures, human trust, and rogue agents. **AST01-AST10** covers the reusable skill layer: malicious skills, supply-chain compromise, excessive permissions, metadata, external instructions, isolation, updates, scanning, governance, and cross-platform reuse.
- **🔗 OWASP MCP Top 10 (v0.1)**: Security risks for Model Context Protocol ecosystems, including tool poisoning and context injection.
- **🗄️ OWASP GenAI Data Security Risks and Mitigations 2026**: The full text of the document (DSGAI01-DSGAI21 and the 13 AI-DSPM capabilities), two pages for each risk: how it happens, with a four-step example attack, and what to do, with controls in three tiers. Diagrams, links to other lists and dated updates are ours and marked as such.
- **📘 Secure MCP Server Development Guide (v1.0)**: The full text of the document, one page per area of control, with diagrams, code examples, checks to try on your own server, dated notes on the July 2026 version of the protocol, and a readiness checklist you can tick off.
- **🛡️ Google SAIF (Secure AI Framework) Risks**: A holistic mapping of 15+ risks across the entire AI lifecycle.
- **🎯 OWASP GenAI Red Teaming Manual (October 2026, Version 1.0)**: The complete text of the 8-phase manual, with its 123 references and redrawn figures, covering planning, fingerprinting, surface mapping & trust boundaries, exploitation across 36 testing domains, persistence mechanisms (InjecMEM, worms, framework file overwrites), live Confusion Matrix & Rule of Three ($3/N$) statistical calculators, and paired Red–Blue remediation artifacts.
- **🛡️ OWASP Securing Agentic Applications V2 (October 2026, Version 2.0)**: The complete ASI builder & defender guide as a searchable, deep-linkable reader with 15 interactive labs — key components explorer, threat × component heatmap, Effective Scope calculator, Rule of Two / Lethal Trifecta checker, 18-hook explorer, circuit-breaker designer, capability composition matrix, OBO delegation chain, tool rug-pull lifecycle, and assurance chain.

### 2. Interactive Architecture & Threat Modelling
- **Visual Pipeline**: Explore the AI system layers (Application, Model, Data, Infrastructure) through an interactive dashboard.
- **SAIF Risk Flow Map**: A complex, SVG-based diagram that visualizes where specific threats are **Introduced**, **Exposed**, and **Mitigated** across the architectural components.
- **Business Impact Matrix**: Align technical vulnerabilities with high-level business consequences and ownership responsibilities.

### 3. Comprehensive Security Test Library
Access a curated database of **60+ structured AI security test cases**, each including:
- **Objectives**: Clear goals for what to verify.
- **Payloads & Test Vectors**: Actual attack strings, "DAN" prompts, and adversarial code snippets.
- **Indicators of Vulnerability**: What "success" looks like for an attacker.
- **Remediation & Mitigation**: Concrete architectural fixes and defensive strategies.

### 4. One Reader for the Long Documents
The Data Security risks, the Secure MCP guide, the Red Teaming Manual and Securing Agentic Applications all open in the same reader: a contents list, one readable page at a time, search across the whole document, a link for every section, and reading progress saved in the browser.

**OWASP GenAI Data Security Risks and Mitigations 2026**:
- **AI-DSPM Capability Map**: 13 posture-management capabilities covering discovery, classification, lineage, access governance, DLP, vector security, integrity, telemetry, third parties, lifecycle, training governance, resilience, and shadow AI.
- **DSGAI Risk Navigator**: 21 risks in six groups, filtered by group, or one tier of controls listed across all of them.
- **Tiered Controls**: Foundational, hardening, and advanced mitigations with Buy / Build / Buy and Build scope labels for planning implementation work.
- **Compare risks and controls**: Filter by risk theme, or list one tier of controls across every risk.

### 5. OWASP GenAI Red Teaming Manual
Reader pages for **OWASP GenAI Red Teaming Manual (Version 1.0, October 2026)**:
- **Complete text**: All eight phases and both appendices, split into short pages, with the figures redrawn and every citation linked.
- **Reference tables**: 36 testing domains, 10 refusal patterns, the surface map matrix, exfiltration channels and test cases with oracles.
- **Live Empirical Evaluator**: Dynamic Confusion Matrix simulator (calculating ASR, Recall, FPR, Precision, Accuracy) and Rule of Three sample size calculator.
- **Paired Red-Blue Artifact Studio**: Generates copyable, audit-ready engineering reproduction packages (Red Artifacts) and SOC detection rules (Blue Artifacts).

### 6. Securing Agentic Applications V2
Reader pages for **OWASP Securing Agentic Applications V2 — A Builder & Defender's Guide (Version 2.0, October 2026)**:
- **All 9 chapters + credits**: architectures, developer lifecycle, architecture-specific actions, operational capabilities, supply chain, assurance, deployments, and runtime hardening — each section searchable and with an address of its own.
- **15 Interactive Labs** embedded where the guide introduces each concept (hooks, circuit breakers, Rule of Two, Effective Scope, capability composition, OBO delegation, tool lifecycle, assurance chain, …).
- **Reading progress** stored locally with strict whitelist validation, plus cross-links into the OWASP Agentic Top 10, MCP Top 10, Secure MCP Guide, and Red Teaming Manual.

### 7. Security Tooling Database
Each threat and test case is mapped to recommended security tools. The database includes:
- **Metadata**: Classification by **Cost** (Free to Premium) and **Deployment Type** (Local vs. Third-party).
- **Tool Categories**: Scanners (Garak, Promptfoo), Sanitizers (DOMPurify, Presidio), and Robustness libraries (ART, Foolbox).

## 📚 Data Sources & References

This application is built upon the following authoritative sources:
1. **OWASP AI Exchange & AI Testing Guide v1.0**
2. **Google Secure AI Framework (SAIF)**
3. **OWASP Top 10 for Large Language Model Applications (2026), Version 2026**, OWASP GenAI Security Project: https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
4. **OWASP Machine Learning Security Top 10**
5. **OWASP Top 10 for Agentic Applications for 2026 (ASI01-ASI10)**: https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/
6. **OWASP Agentic Skills Top 10 (AST01-AST10), August 2026**: https://owasp.org/www-project-agentic-skills-top-10/
7. **OWASP MCP Top 10 (v0.1)**
8. **OWASP GenAI Data Security Risks and Mitigations 2026, Version 1.0 (March 2026)**, OWASP GenAI Security Project: https://genai.owasp.org/resource/owasp-genai-data-security-risks-mitigations-2026/
9. **Secure MCP Server Development, Version 1.0 (February 2026)**, OWASP GenAI Security Project: https://genai.owasp.org/resource/a-practical-guide-for-secure-mcp-server-development/
10. **OWASP GenAI Red Teaming Manual, Version 1.0 (October 2026)**, OWASP GenAI Security Project: https://genai.owasp.org/resource/genai-red-teaming-manual-version-1-0/
11. **Securing Agentic Applications V2 — A Builder & Defender's Guide, Version 2.0 (October 2026)**, OWASP GenAI Security Project: https://genai.owasp.org/resource/securing-agentic-applications-v2/
12. **GenAI Data Security Best Practices v2.0, parts 1 to 4 (October to November 2026)**, OWASP GenAI Security Project: https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part1/
13. **EU AI Act & NIST AI RMF**

### Attribution for OWASP Securing Agentic Applications V2 (Version 2.0, October 2026)

The dedicated **Securing Agentic Applications V2** application section adapts content from **Securing Agentic Applications V2: A Builder & Defender's Guide (Version 2.0, October 2026)**, published under Creative Commons CC BY-SA 4.0 by the OWASP GenAI Security Project at https://genai.owasp.org/resource/securing-agentic-applications-v2/.

Changes made: the 106-page guide has been restructured into searchable, deep-linkable sections with 15 interactive explorers; text has been lightly edited for clarity; and cross-reference errors in the source are corrected and listed as editorial notes inside the app.

### Attribution for OWASP GenAI Red Teaming Manual (Version 1.0, October 2026)

The dedicated **GenAI Red Teaming Manual** application section adapts content from **GenAI Red Teaming Manual: A Practical Guide for Adversarial Testing of Generative AI Models & Systems (Version 1.0, October 2026)**, published under Creative Commons CC BY-SA 4.0 by the OWASP GenAI Security Project at https://genai.owasp.org/resource/genai-red-teaming-manual-version-1-0/.

Changes made: the full text is split into linked pages, long paragraphs are divided, wide tables are shown as entries, eight figures are redrawn, typing slips are corrected, and diagrams, calculators, report templates, a page of published cases and short glossary definitions are added by this project. Every change is listed in the editorial notes of the guide.

### Attribution for OWASP GenAI Data Security Best Practices v2 (parts 1 to 4, October to November 2026)

The dedicated **GenAI Data Security Best Practices v2** application section adapts content from the first four parts of **GenAI Data Security Best Practices v2.0**, published under Creative Commons CC BY-SA 4.0 by the OWASP GenAI Security Project at https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part1/.

Changes made: the four parts are joined and split into linked pages, one for each of the 48 patterns, long paragraphs are divided, six pattern maps are redrawn, slips and cross-references are corrected, and plain-word openings, examples, diagrams and dated updates are added by this project. Every change is listed in the editorial notes of the guide.

### Attribution for OWASP GenAI Data Security Risks and Mitigations 2026

The separate **OWASP GenAI Data Security** application section adapts content from **OWASP GenAI Data Security Risks and Mitigations 2026, Version 1.0, March 2026**, published by the OWASP GenAI Security Project at https://genai.owasp.org/resource/owasp-genai-data-security-risks-mitigations-2026/.

Referenced asset named in the source license notice: **OWASP Top 10 for LLMs - GenAI Red Teaming Guide**.

Changes made: the full text is split into linked pages, long paragraphs are divided, the risks are put in named groups, typing slips and old cross-references are corrected, and diagrams, example attacks, links and dated updates are added by this project. Every change is listed in the editorial notes of the guide.

### Attribution for Secure MCP Server Development

The separate **Secure MCP Guide** application section adapts content from **Secure MCP Server Development, Version 1.0, February 2026**, published by the OWASP GenAI Security Project at https://genai.owasp.org/resource/a-practical-guide-for-secure-mcp-server-development/.

Referenced asset named in the source license notice: **OWASP Top 10 for LLMs - GenAI Red Teaming Guide**.

Changes made: the full text is split into linked pages, long paragraphs are divided, the review checklist can be ticked, and diagrams, code examples, checks, links and dated updates are added by this project. Every change is listed in the editorial notes of the guide.

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js 22.18 or higher
- npm

### Installation
1. Clone the repository.
2. Install the dependencies, development ones included:
   ```bash
   npm ci
   ```
3. Start the development server and open `http://127.0.0.1:5173/`:
   ```bash
   npm run dev
   ```

### Tests
```bash
npm run build         # writes every page of the site in dist/
npm test              # unit, functional, security and build tests
npm run test:browser  # opens every built page in a real browser
```

## 🌐 Hosting

The site is a [Cloudflare Worker](https://developers.cloudflare.com/workers/static-assets/) that only serves files, on a subdomain of its own: `https://ai-security-nexus.thatsabyte.com/`. The settings are in `cloudflare.config.ts`.

- **Every page is complete HTML.** `npm run build` writes more than 1,000 pages, one for each risk, test, technique, tool, incident and guide page, then `sitemap.xml`, `robots.txt` and `llms.txt`. Search engines and AI assistants read the same text as people, without running scripts.
- **Deploy from your computer:** sign in once with `npx cf auth login`, then `npm run deploy`.
- **Deploy from GitHub:** each push to `main` runs all the tests. It also deploys if the repository has a `CLOUDFLARE_API_TOKEN` secret, with permission to edit Workers and the routes of the zone.
- **Old addresses still work.** GitHub Pages holds only a redirect (`old-site/`), `thatsabyte.com/ai-security-nexus/` redirects too, and links such as `#/LLM01:2026` open the right page.

To host a copy elsewhere, change `SITE_ORIGIN` and `BASE` in `src/site.ts`, the addresses in `index.html` and `old-site/`, and the account and domain in `cloudflare.config.ts`.

## 🛠 Tech Stack
- **Framework**: React 18 with TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS (via PostCSS build)
- **Icons**: Lucide React
- **Visualization**: Custom Interactive SVG Components

---

**License**: Content adapted from open-source OWASP and Google documentation. Provided for educational and security testing purposes.

## 🧩 Troubleshooting

### vite: command not found
This project relies on Vite as a devDependency. If you see:

sh: vite: command not found

Run:

```bash
npm ci --include=dev
npm run dev
```

Ensure you are using Node.js 22.18 or higher and that you did not install with `--omit=dev` or `--production`.

### Using other package managers
If you prefer yarn or pnpm:

```bash
yarn install
yarn dev
```

or

```bash
pnpm install
pnpm dev
```
