# System Architecture & Technical Design

> **Project**: AI Security Nexus (OWASP-AI-Testing-Bible)  
> **Type**: Static site, every page written as HTML at build time, then taken over by React  
> **Framework**: React 18, TypeScript, Tailwind CSS, Bootstrap Grid SCSS, Vite 6

---

## 1. High-Level Architecture Topology

AI Security Nexus is engineered as a zero-latency, client-side security command center. It unifies static security standards from OWASP and Google into an interactive exploration engine without requiring a backend API server.

```mermaid
graph TD
    subgraph Data Layer
        D1[data_llm.ts - OWASP LLM Top 10 2026]
        D2[data_ml.ts - OWASP ML Top 10]
        D3[data_agentic_applications.ts - ASI01-ASI10]
        D4[data_agentic.ts - AST01-AST10 & Agentic Tests]
        D5[data_mcp.ts & data_secure_mcp_guide.ts - MCP Top 10 & Hardening Guide]
        D6[data_genai_data_security.ts - DSGAI01-DSGAI21 & AI-DSPM]
        D7[data_saif.ts - Google SAIF Threat Model]
        D8[data_tests.ts - AITG Security Tests]
        D9[tools_catalog.ts & incidents_catalog.ts]
        DHub[data.ts - Central Re-export Hub]
        D1 --> DHub
        D2 --> DHub
        D3 --> DHub
        D4 --> DHub
        D5 --> DHub
        D6 --> DHub
        D7 --> DHub
        D8 --> DHub
        D9 --> DHub
    end

    subgraph State & Orchestration Layer
        App[App.tsx - Router, State & Layout Orchestrator]
        DHub --> App
    end

    subgraph UI View Components
        V1[HomeView.tsx - Search, Topics, Frameworks, Guides]
        V2[ThreatModelling.tsx - SAIF risk map and Top 10 map]
        V3[OwaspTop10View.tsx - Framework list and risk pages]
        V4[AgenticTop10View.tsx - Dual Mode ASI & AST Navigator]
        V5[guide/GuideReader.tsx - Shared reader for the four long documents]
        V6[GenAiDataSecurityView.tsx - DSGAI & AI-DSPM Navigator]
        V7[TestList.tsx - Filterable Test Case Library]
        V8[TestDetail.tsx - One page per test]
        V10[MitreAtlasView.tsx - ATLAS index and technique pages]
        V9[SiteHeader.tsx - Five-section Navigation]

        App --> V9
        App --> V1
        App --> V2
        App --> V3
        App --> V4
        App --> V5
        App --> V6
        App --> V7
        App --> V8
        App --> V10
    end
```

---

## 2. Component Hierarchy & Navigation Routing

Every page has a real address, such as `/owasp-llm-top-10/llm01-2026-prompt-injection/`.

- [`routing.ts`](../src/routing.ts): turns a reference (`#/LLM01:2026`, used by data and components) into the public address, and an address into a `Place` (view, pillar, id). References were the addresses of the site until December 2026, so old links go through the same code.
- [`routes.generated.ts`](../src/routes.generated.ts): the table of addresses, written by `npm run routes:sync`. An entry keeps its address when its title changes.
- [`navigate.ts`](../src/utils/navigate.ts): moves between pages without a reload and remembers the scroll position for Back.
- [`App.tsx`](../src/App.tsx): draws the view of the current `Place`, and sets title and canonical address.
- [`navigation.ts`](../src/navigation.ts): the views and the five sections of the menu.

---

## 3. Risk Map

[`ThreatModelling.tsx`](../src/components/ThreatModelling.tsx) shows two maps:
- **Google SAIF risk map**: 16 parts of a system in 4 layers (application, model, infrastructure, data). For each of the 15 risks it shows where the risk starts, where it shows and where to stop it, with Google's controls and owners. Data: [`data_saif_map.ts`](../src/data/data_saif_map.ts). Figure: [`SaifMap.tsx`](../src/components/figures/SaifMap.tsx), also used on each SAIF risk page. Shown only when no system filter is set.
- **Top 10 risks on one system**: every Top 10 entry placed on our own system diagram, from [`data_attack_paths.ts`](../src/data/data_attack_paths.ts). This map is ours and is labelled as such.

---

## 4. Build, Packaging & Performance Optimization

- **Bundling**: Vite 6 transforms React JSX/TSX and PostCSS/Tailwind styles into static assets under `dist/`.
- **Content Security Policy (CSP)**: Handled at build-time in `vite.config.ts`, injecting strict CSP meta headers to prevent XSS and data exfiltration.
- **Pages**: `scripts/prerender.mjs` draws every page with [`server/render.tsx`](../src/server/render.tsx) and writes complete HTML with title, description, canonical address and structured data (schema.org), then `sitemap.xml`, `robots.txt`, `llms.txt`, `_redirects`, `404.html` and `_headers`.
- **Base Path**: `BASE` in [`site.ts`](../src/site.ts), used by Vite, the addresses and the Worker.
- **Hosting**: a Cloudflare Worker with files only ([`cloudflare.config.ts`](../cloudflare.config.ts)).
