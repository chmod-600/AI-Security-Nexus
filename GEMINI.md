# Antigravity & Gemini Agent Operations Manual

> **Workspace**: `chmod-600/AI-Security-Nexus`  
> **Agent Engine**: Antigravity / Gemini 3.7+  
> **Purpose**: Antigravity specialized directives, quick-navigation indexes, subagent delegation patterns, and UI state routing.

---

## 🧭 Fast Reference Navigation

### State Management & Primary Views in [`App.tsx`](src/App.tsx)
Every page is written as HTML at build time, then React takes over. `src/routing.ts` turns the address into a view and a pillar:

| `currentView` | `activePillar` | Component Rendered | Description |
| :--- | :--- | :--- | :--- |
| `'dashboard'` | `'ALL'` | `src/components/HomeView.tsx` | Home: search, topics, frameworks, guides |
| `'topics'` | `'ALL'` | `src/components/TopicView.tsx`, `SectionIndexView.tsx` | Topic index and topic pages (`/topics/<id>/`) |
| `'frameworks'`, `'guides'` | `'ALL'` | `src/components/SectionIndexView.tsx` | Section indexes |
| `'threat-model'` | Any | [`ThreatModelling.tsx`](src/components/ThreatModelling.tsx) | Interactive SVG architecture pipeline & SAIF threat flow |
| `'owasp-top10'` | `'TOP10'` | [`OwaspTop10View.tsx`](src/components/OwaspTop10View.tsx) | OWASP LLM Applications Top 10 (2026 Edition) |
| `'owasp-ml-top10'` | `'MLTOP10'` | [`OwaspTop10View.tsx`](src/components/OwaspTop10View.tsx) | OWASP Machine Learning Top 10 |
| `'owasp-agent-top10'`| `'AGENTTOP10'`| [`AgenticTop10View.tsx`](src/components/AgenticTop10View.tsx) | Dual view: ASI01-ASI10 & AST01-AST10 |
| `'owasp-saif-top10'` | `'SAIFTOP10'` | [`OwaspTop10View.tsx`](src/components/OwaspTop10View.tsx) | Google SAIF Threat Matrix |
| `'owasp-mcp-top10'` | `'MCPTOP10'` | [`OwaspTop10View.tsx`](src/components/OwaspTop10View.tsx) | OWASP MCP Top 10 (v0.1) |
| `'secure-mcp-guide'` | `'SECUREMCPGUIDE'` | [`SecureMcpGuideView.tsx`](src/components/SecureMcpGuideView.tsx) | Secure MCP Server Hardening Guide v1.0 |
| `'genai-data-security'`| `'GENAIDATASECURITY'`| [`GenAiDataSecurityView.tsx`](src/components/GenAiDataSecurityView.tsx) | DSGAI01-DSGAI21 & AI-DSPM capabilities |
| `'audit-checklist'` | Any | [`AuditChecklistView.tsx`](src/components/AuditChecklistView.tsx) | Interactive audit tracking, scoring & JSON/MD report export |
| `'securing-agentic-apps'` | `'SECUREAGENTICAPPS'` | [`SecuringAgenticAppsView.tsx`](src/components/SecuringAgenticAppsView.tsx) | OWASP Securing Agentic Applications V2 (9 chapters, 15 interactive labs, hooks, circuit breakers, Rule of Two, OBO delegation) |
| `'red-teaming-manual'` | `'REDTEAMINGMANUAL'` | [`RedTeamingManualView.tsx`](src/components/RedTeamingManualView.tsx) | OWASP GenAI Red Teaming Manual (8 phases, refusal heuristics, confusion matrix simulator, exfiltration & persistence chains) |
| `'tools'` | Any | [`ToolsDirectoryView.tsx`](src/components/ToolsDirectoryView.tsx) | Consolidated security tools directory & posture filtering |
| `'incidents'` | Any | [`IncidentsDirectoryView.tsx`](src/components/IncidentsDirectoryView.tsx) | Real-world AI security incidents & CVE explorer |
| `'tests'` | `Pillar \| 'ALL'` | [`TestList.tsx`](src/components/TestList.tsx) | Filterable security test catalog (60+ tests) with keyword search |
| `'detail'` | `Pillar` | [`TestDetail.tsx`](src/components/TestDetail.tsx) | Test drill-down with payloads, copy button, and remediations |

---

## ⚡ Antigravity Subagent Directives

When delegating tasks to subagents:
1. **Data Curation Agent**:
   - Focus: Updating `data_*.ts`, verifying taxonomy references, adding test cases, managing incident/tool citations.
   - Requirement: Must run `npm run test:data`, `npm run test:links`, and `npm run docs:sync` upon completion.
2. **Frontend UI/UX Agent**:
   - Focus: Styling components, updating SVG diagrams, enhancing micro-interactions, maintaining dark mode aesthetics.
   - Requirement: Keep bundle size in check; ensure `npm run build` succeeds with zero TypeScript errors.
3. **Security Reviewer Agent**:
   - Focus: Verifying CSP compliance in `vite.config.ts`, ensuring payloads in test cases are safely handled without XSS risks, validating `target="_blank"` and `rel="noopener noreferrer"` on all external links.

---

## 🛠️ Automated Operations & Knowledge Hooks

- **Automated Validation**: Whenever modifying data catalogs, run `npm run test:data`.
- **Live Link Verification**: Whenever modifying or adding external URLs, run `npm run test:links` to ensure 100% resolution with HTTP 200 OK.
- **Dynamic Stats & Project Map**: Auto-generated into `docs/PROJECT_MAP.md` and `docs/AUTO_GENERATED_STATS.json`.
- **Pre-commit / CI**: `.github/workflows/agent-docs-sync.yml` guarantees documentation freshness on every push and weekly cron.
- **Deployment**: `.github/workflows/deploy.yml` tests every push to `main` and deploys to Cloudflare Workers (`https://ai-security-nexus.thatsabyte.com/`) when the `CLOUDFLARE_API_TOKEN` secret exists; otherwise run `npm run deploy`. GitHub Pages only redirects.
- **Process & Shell Lifecycle**: When spawning test environments, dev servers, or debugging shells, always terminate them cleanly upon test completion to avoid lingering background processes that waste system resources.


