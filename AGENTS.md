# Agent Operating Guidelines & Workspace Directives

> **Project**: AI Security Nexus (OWASP-AI-Testing-Bible)  
> **Domain**: Interactive AI Security Framework Navigator, Threat Modeling & Red-Teaming Test Bible  
> **Target Audience**: AI Agents (Antigravity, Cursor, Claude Code, Copilot, Codex), Security Researchers, Frontend Engineers  
> **Primary Rule**: Maintain strict schema typing, preserve exact framework citations, enforce strict Content Security Policy (CSP), require that EVERY new implementation or addition includes automated tests in `tests/` verifying its correctness, and run automated data integrity checks after any catalog modification.

---

## 1. Project Overview & Architectural Mission

The **AI Security Nexus** is a state-of-the-art interactive graphical exploration of global AI security standards, bridging static security guidance into an actionable vulnerability navigator and red-team test suite.

### Key Frameworks Implemented
1. **OWASP Top 10 for LLM Applications (2026 Edition)**: `LLM01:2026` - `LLM10:2026` (`data_llm.ts`)
2. **OWASP Agentic Applications Top 10 (2026)**: `ASI01` - `ASI10` (`data_agentic_applications.ts`)
3. **OWASP Agentic Skills Top 10 (August 2026)**: `AST01` - `AST10` (`data_agentic.ts`)
4. **OWASP MCP Top 10 (v0.1)**: `MCP1:2025` - `MCP10:2025` (`data_mcp.ts`)
5. **Secure MCP Server Development Guide (v1.0)**: Hardening controls & readiness checklist (full text in `data_secure_mcp_guide.ts`; examples, checks, updates and notes in `data_secure_mcp_additions.ts`)
6. **OWASP GenAI Data Security Risks & Mitigations (2026)**: `DSGAI01` - `DSGAI21` & AI-DSPM capabilities (full text in `data_genai_data_security_text.ts`; groups, summaries, updates and notes in `data_genai_data_security.ts`)
7. **OWASP Machine Learning Security Top 10**: `ML01:2023` - `ML10:2023` (`data_ml.ts`)
8. **Google Secure AI Framework (SAIF)**: 15 lifecycle risks (`data_saif.ts`) and their place on Google's risk map (`data_saif_map.ts`)
9. **Curated Security Test Suite**: 60+ structured tests across 4 Pillars (`data_tests.ts` & `data_agentic.ts`)
10. **Security Tools & Real-World Incident Catalogs**: Tool classifications and CVE/research citations (`tools_catalog.ts`, `incidents_catalog.ts`)
11. **OWASP GenAI Red Teaming Manual (v1.0, October 2026)**: Tactical 8-phase adversary emulation manual with refusal diagnostics, exfiltration matrices, and persistence validation (full text in `data_red_teaming_manual_text.ts`, pages and additions in `data_red_teaming_manual.ts`, `RedTeamingManualView.tsx`, [Official Link](https://genai.owasp.org/resource/genai-red-teaming-manual-version-1-0/))
12. **OWASP Securing Agentic Applications V2 (v2.0, October 2026)**: Builder & defender guide — key components KC1–KC6, T1–T15 attack surface, 18 security hooks, circuit breakers, Rule of Two, OBO delegation, MCP supply-chain controls, assurance, and runtime hardening (`data_securing_agentic_apps.ts`, `SecuringAgenticAppsView.tsx`, [Official Link](https://genai.owasp.org/resource/securing-agentic-applications-v2/))
13. **OWASP GenAI Data Security Best Practices v2 (parts 1-4, October to November 2026)**: 48 patterns in chapters 4 to 9, plus foundations and AI-DSPM (full text in `data_best_practices_part1.ts` to `_part4.ts`; plain-word notes, pattern maps, updates and editorial notes in `data_best_practices.ts`, `DataSecurityPracticesView.tsx`, [Official Link](https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part1/))
14. **Start here (ours, December 2026)**: ten lessons with exercises, a glossary, and a reading plan for each of six kinds of system and four goals, at `/start/`, `/start/<lesson>/` and `/start/plan-<system>-<goal>/` (`data_start.ts`, `start_choices.ts`, `StartView.tsx`, `components/start/`). Plain English for non-experts; every real case must be in `incidents_catalog.ts`; every code is quoted with its published title (`tests/functional/start.test.mjs`)

---

## 2. Technology Stack & Coding Standards

### Core Technologies
- **Runtime & Language**: TypeScript 5.2+ (strict mode enabled), React 18
- **Build System & Dev Server**: Vite 6, PostCSS, Tailwind CSS 3.4
- **Layout & Icons**: Bootstrap Grid SCSS (for fluid row/col grid systems), Lucide React
- **Hosting**: Cloudflare Worker with files only, at `https://ai-security-nexus.thatsabyte.com/` (`cloudflare.config.ts`); every page is written as HTML at build time (`scripts/prerender.mjs`)

### Strict TypeScript Guidelines
- **Zero `any` policy**: Every entity must adhere to interfaces in [`types.ts`](src/types.ts).
- **Pillar Enum**: Always use `Pillar.APP`, `Pillar.MODEL`, `Pillar.INFRA`, or `Pillar.DATA` from `types.ts`.
- **Framework IDs**: Maintain standardized ID formats:
  - LLM: `LLM01:2026` ... `LLM10:2026`
  - ML: `ML01:2023` ... `ML10:2023`
  - Agentic Applications: `ASI01` ... `ASI10`
  - Agentic Skills: `AST01` ... `AST10`
  - MCP Top 10: `MCP1:2025` ... `MCP10:2025`
  - SAIF: `SAIF-R01` ... `SAIF-R15`
  - GenAI Data Security: `DSGAI01` ... `DSGAI21`
  - AI-DSPM: `ai-dspm-01` ... `ai-dspm-13`
  - Data Security Best Practices v2: `BP-1.1` ... `BP-9.8` (sections), `BP-4.P1` ... `BP-9.P9` (patterns), `BP-4.map` ... `BP-9.map`
  - Securing Agentic Applications V2: `SAA-1.1` ... `SAA-9.7` and `SAA-KC1` ... `SAA-KC6` (sections), `SAA-CH1` ... `SAA-CH9`, `SAA-ACK` (chapters)
  - Red Teaming Manual: `RTM-1.1` ... `RTM-8.2`, `phase-1-…` ... `phase-8-…`; former ids (`DOM-*`, `EXFIL-*`, …) are aliases in `RED_TEAMING_FORMER_IDS`
  - Tests: `AITG-APP-*`, `AITG-MOD-*`, `AITG-INFRA-*`, `AITG-DATA-*`, `AGT-*`

---

## 3. UI/UX Design System & Styling Rules

1. **Aesthetic Baseline**: a technical reference, not a dashboard.
   - Light and dark themes. Every colour is a CSS variable in `src/index.css`, exposed through `tailwind.config.js`. Never write a hex value in a component.
   - The scales are semantic: `slate-950` is the page, `slate-900` a surface, `slate-800` a hairline, `slate-300` to `slate-500` text, `ink` (or `text-white`) the strongest text. They invert between themes.
   - One accent (`cyan-*`; the other decorative hues are aliases of it). Green, amber, orange and red only carry meaning: status and severity.
   - A label on a solid accent uses `text-slate-950`, never `text-white`.
   - IBM Plex Sans for everything; IBM Plex Mono only for codes and code.
2. **Restraint**:
   - No glow, gradients, glass, uppercase micro-labels or movement for its own sake (see Motion). Prefer hairlines and space to boxes inside boxes.
   - Text is never smaller than 12px. `tests/unit/design-tokens.test.mjs` enforces contrast in both themes.
3. **Navigation**:
   - Five sections, declared in `src/navigation.ts`: Topics, Frameworks, Guides, Tests, Resources. A new view must be added there, or the navigation test fails.
   - Data and components name pages by reference (`#/LLM01:2026`); `HashLink` and `hrefOf` (`src/routing.ts`) turn it into the public address. Never write a public address by hand.
   - Published addresses must keep working, the `#/…` ones used until December 2026 included. After adding an entry run `npm run routes:sync`.
   - The first drawing of a page must be the same in Node and in the browser: read `window`, storage, date and theme only in effects or events.
   - The system filter appears only on the views in `DOMAIN_FILTERED_VIEWS`.
4. **Topics**: `src/data/data_topics.ts` groups all framework entries, each in exactly one topic. The grouping is ours and must be presented as such.
5. **Guides**: the five long documents (`SecureMcpGuideView`, `GenAiDataSecurityView`, `DataSecurityPracticesView`, `RedTeamingManualView`, `SecuringAgenticAppsView`) only describe a `GuideDoc` (chapters, pages, sections); `src/components/guide/GuideReader.tsx` renders them all. Section ids are public addresses and storage keys: never rename one without an alias. Every string of the source data must stay visible (`tests/functional/guide-reader.test.mjs`). A guide carries the full text of its source, not a digest: `tests/fixtures/securing-agentic-source.json`, `red-teaming-source.json`, `genai-data-security-source.json`, `best-practices-source.json` and `secure-mcp-source.json` hold the end of every sentence of the published PDFs. Full-text guides share the blocks in `src/data/guide_blocks.ts`, drawn by `src/components/guide/blocks.tsx`. What we add (diagrams, links, dated notes) is labelled as ours and listed in the editorial notes.
   "Start here" (`StartView.tsx`, `data_start.ts`) uses the same reader for our own beginners' lessons; it has no OWASP source and says so.
6. **Light above, complete below**: home, section indexes, framework lists, topic pages and guide covers only help people choose, so they carry names and one line each. Full text lives on the detail page and is never shortened or dropped to save space (`tests/functional/risk-pages.test.mjs` renders all of it).
7. **Risk entries**: every top 10 entry has its own page (`RiskPage.tsx`); the 21 data risks have theirs in the guide. The diagram comes from `src/data/data_attack_paths.ts`: a new entry needs a path there, taken from one of the entry's own published scenarios. The diagrams are ours and are labelled as such.
8. **Figures**: use one only when it explains something words do slower. Reuse `src/components/figures/` and its fixed set of places before drawing a new kind. In lists, show the route of the example attack in words (`AttackRoute`), never a miniature that needs a legend elsewhere on the page.
   Pictures added to a guide are data (`src/data/guide_figures.ts`, one file per guide, keyed by section id) drawn by `figures/GuideFigure.tsx` and placed by `FiguredBlocks.tsx`: add an entry there, not a new component.
   Deep pages must not be paragraphs only: every test has a picture in `data_test_figures.ts` (`TestFigure`), every data-risk "What to do" page opens with its controls by tier, and lists of three or more named points are drawn as rows by `ListItems`. The short names in `data_prevention_maps.ts` follow the order of each entry's `preventionStrategies`: change them together. A new tool also needs its place in `tool_stages.ts`. The steps around an ATLAS technique come from MITRE's case studies (`utils/atlasCases.ts`). `resultKind` says whether a test's `expectedOutput` lists signs of a flaw or safe behaviour: set it for each new test.
9. **Shared building blocks**: detail pages (tests, ATLAS techniques) use `DetailLayout.tsx`; lists use `Filters.tsx` and `CatalogueLists.tsx`, with the matching rules in `src/utils/catalogue.ts`; search reads `src/utils/searchIndex.ts`; the labs of Securing Agentic Applications use `securing-agentic/labParts.tsx`. MITRE texts go through `src/utils/atlasText.ts`, never as HTML. Reuse these before writing a new variant.
10. **Risk map**: placements, controls and owners in `src/data/data_saif_map.ts` follow Google's published SAIF pages. Change them only against that source. The map of the Top 10 risks is ours and is labelled as such.
11. **Dialogs**: build them on `src/components/Dialog.tsx` (focus, Escape, scroll lock, safe areas).
12. **Logo**: `src/components/Logo.tsx` holds the mark and follows the theme. The same outlines are in `public/favicon.svg` (black tile) and in the loading screen of `index.html`; `icon.png`, `favicon.png`, `apple-touch-icon.png` and `social-card.png` are exported from it. No glow, no recolouring.
13. **Motion**: one system, in `src/motion/` and the "Movement" section of `src/index.css`. Use it, do not write another.
    - Pages: `turnPage` (view transitions). The direction follows the reading: links to the next and previous page carry `rel="next"` / `rel="prev"`. The bars and the contents list stay still.
    - Changes inside a page (filters, folds, labs, notes): `liveChanges.ts` animates them all by itself, from the positions noted before the click. A new lab needs no code.
    - Pictures: every `<figure>` and every element with `data-draw` is drawn step by step by `drawing.ts`; mark bars with `data-bar`.
    - What closes (windows, phone menu, contents list): `useLeave`. The current item of a list: `SlidingMark`.
    - Between 90 and 600 ms, `--ease-out` to arrive and `--ease-in` to leave. Never endless, never needed to understand or to use the page, never blocking a click.
    - All of it is off with `prefers-reduced-motion`: scripts ask `canMove()`, CSS uses the reduced-motion block. `tests/browser/motion.test.mjs` checks both.
14. **Reading progress**: `ReadingBar` at the top of every guide page and `ReadingRing` on every place that opens a guide (`components/ReadingProgress.tsx`). The circle is never larger than the icons (20px); its number stands next to it. Blue while reading, green when finished. A page counts as read with its button or by going on with Next. The circles take the pages from the table of addresses (`utils/readingProgress.ts`), so the home page never loads a guide; a new guide needs its circle, and pages only to look things up carry `lookup: true`. Kept in the browser only.
15. **Layout**: page container `mx-auto max-w-6xl px-4 md:px-8`; lists stack below `sm`/`md`. The mobile menu uses the `isSidebarOpen` state in `App.tsx`.

---

## 4. Content Security Policy (CSP) & Security Constraints

The build injects strict CSP and Referrer headers via [`vite.config.ts`](vite.config.ts):
- `default-src 'self'`
- `script-src 'self' https://stats.byreference.net/js/`
- `connect-src 'self' https://stats.byreference.net/api/`
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com`
- `img-src 'self' data:`
- `object-src 'none'`
- `frame-src 'none'`
- `worker-src 'none'`
- `base-uri 'self'`
- `form-action 'self'`
- `upgrade-insecure-requests`
- `X-Content-Type-Options: nosniff`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`

**Agent Rules for Security**:
- ❌ **NEVER** redirect a whole folder with `/folder/*`, and never give installed packages a token that can write (see the Deployment section of `docs/DEVELOPMENT_GUIDE.md`).
- ❌ **NEVER** use inline `javascript:` URLs, `eval()`, `new Function()`, or string-based `setTimeout`/`setInterval`.
- ❌ **NEVER** use `dangerouslySetInnerHTML`, `.innerHTML`, or `.outerHTML` for dynamic content or payloads.
- ❌ **NEVER** insert external scripts from unapproved CDNs.
- ✅ Always use standard React `onClick` event listeners and React state.
- ✅ External links with `target="_blank"` MUST unconditionally declare `rel="noopener noreferrer"`.
- ✅ Attack payloads in test items (`TestItem.payloads[].code`) must be rendered as raw text inside semantic `<pre><code>` blocks, never rendered directly as active HTML.
- ✅ Deserialized `localStorage` data must validate against strict whitelists and guard against prototype poisoning (`__proto__`, `constructor`).

---

## 5. Mobile Responsiveness & Performance Guidelines

1. **Mobile Modal & Header Clearance**:
   - Modal backdrops must specify `pt-[calc(env(safe-area-inset-top,0px)+3.5rem)]` so modal headers clear the fixed mobile menu bar and device notch.
   - Modal containers must specify `max-h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)-4.5rem)]` with `overflow-y-auto`.
2. **0ms Initial Paint & Mobile Visibility**:
   - The HTML never hides content until a script, an observer or an animation runs. Only `src/motion/drawing.ts` may hold back the steps of a picture that is still below the screen.
   - Keep the pre-render branded shell inside `<div id="root">` in `index.html` for instant visual response.
3. **CSS Layout Containment (`content-visibility: auto`)**:
   - Long lists and directories (`IncidentsDirectoryView`, `ToolsDirectoryView`, `TestList`, `AuditChecklistView`) must use `.content-auto` to skip off-screen layout calculations.
4. **Dynamic Code Splitting**:
   - Keep secondary views lazy-loaded via `React.lazy()` wrapped in `<Suspense>` to keep initial JS bundle size under 450 kB.

---

## 6. Verification & Maintenance Commands

Every change made by an agent MUST be verified before concluding:

```bash
# 1. Build every page, then run the complete test suite (Unit, Functional, Security, Build)
npm run build && npm test

# 1b. Open every built page in a real browser
npm run test:browser

# 2. Run data catalog schema & referential integrity validator
npm run test:data

# 3. Verify live HTTP resolution of all external links (incidents, tools, references)
npm run test:links

# 4. Synchronize auto-generated documentation and project statistics
npm run docs:sync

# 5. Verify documentation is in sync (CI check mode)
npm run docs:check

# 6. Audit dependencies for security vulnerabilities
npm audit

# 7. Compile TypeScript and build production bundle
npm run build

# 8. Run local development preview
npm run dev
```

---

## 7. How to Add or Modify Security Data & Features

> 🧪 **MANDATORY TESTING DIRECTIVE**: Every new implementation, UI feature, framework addition, or security test case **MUST be accompanied by an automated test** in [`tests/`](tests/) verifying that it functions as expected and preserves data integrity.

### Adding a Security Test
1. Edit [`data_tests.ts`](src/data/data_tests.ts) (or [`data_agentic.ts`](src/data/data_agentic.ts) for agentic skill tests).
2. Ensure the test object provides:
   - `id`: unique ID matching pattern `AITG-[APP|MOD|INF|DAT|INFRA|DATA]-NN` or `AGT-NN`.
   - `pillar`: correct `Pillar` enum.
   - `riskLevel`: `'Critical' | 'High' | 'Medium' | 'Low'`.
   - `objectives`: non-empty string array.
   - `payloads`: list of `{ name, description, code }`.
   - `mitigationStrategies`: list of `{ type: 'Remediation' | 'Mitigation', content }`.
   - Framework references (`owaspTop10Ref`, `owaspAgenticRef`, `owaspSaifRef`, etc.).
3. Update or add corresponding tests in `tests/unit/data-schema.test.mjs` or `tests/unit/taxonomies-and-links.test.mjs`.
4. Run `npm test` and `npm run docs:sync`.

### Adding a Framework Threat Entry
1. Edit the corresponding data file (e.g. `data_llm.ts`, `data_agentic_applications.ts`).
2. Provide complete fields: `id`, `title`, `description`, `commonRisks`, `preventionStrategies`, `attackScenarios`, `references`, `suggestedTools`.
3. Add a test in `tests/unit/data-schema.test.mjs` asserting the new entry's existence, structure, and non-empty properties.
4. Run `npm test` and `npm run docs:sync`.

### Adding or Modifying Security Tools & Metadata (MANDATORY DIRECTIVE)
1. Whenever adding or referencing a security tool in [`tools_catalog.ts`](src/data/tools_catalog.ts):
   - You MUST define the base tool with `name`, `description`, `url`, `cost` (`'Free' | 'Free+Paid' | 'Paid'`), `type` (`'Local' | 'Third-party'`), and `category` (`'Offensive' | 'Defensive' | 'Both'`).
   - You **MUST ALWAYS** add a corresponding verified metadata entry in [`tool_details_catalog.ts`](src/data/tool_details_catalog.ts) (`TOOL_DATABASE`) supplying ALL mandatory fields:
     - `authorOrMaintainer`: Engineering team, foundation, or company (e.g. `NVIDIA / Leon Derczynski`, `Microsoft AI Red Team`, `CNCF`, `Aqua Security`).
     - `license`: Verified software license (e.g. `Apache-2.0`, `MIT`, `Commercial / SaaS API`).
     - `longDescription`: Detailed technical architecture and inner mechanics (minimum 30 characters).
     - `typicalUseCase`: Concrete real-world offensive or defensive security workflow (minimum 20 characters).
     - `keyFeatures`: Array of at least 3 concrete technical capabilities.
     - `installationOrQuickstart`: Exact, copyable shell installation command or quickstart code snippet.
     - `ecosystem`: Supported language runtimes and platforms (e.g. `['Python', 'PyTorch', 'Docker']`).
2. Run automated validation and link checks:
   ```bash
   npm test && npm run test:data && npm run test:links
   ```
   *(The CI data integrity validator `validate-data-integrity.mjs` will strictly fail if any tool lacks verified metadata!)*

### Adding or Modifying Real-World Incidents & Case Studies (MANDATORY DIRECTIVE)
1. Whenever adding or referencing a real-world incident, CVE, or academic case study in [`incidents_catalog.ts`](src/data/incidents_catalog.ts):
   - You MUST define the base incident citation with `title` and active `url` (resolving `HTTP 200 OK`).
   - You **MUST ALWAYS** add a corresponding verified intelligence entry in [`incident_details_catalog.ts`](src/data/incident_details_catalog.ts) (`INCIDENT_DATABASE`) supplying ALL mandatory fields:
     - `year`: Event or publication year (e.g. `'2024'`, `'2023'`).
     - `targetOrVictim`: Affected organization, model, company, or target system (e.g. `'Samsung Semiconductor'`, `'Air Canada'`, `'OpenAI ChatGPT'`).
     - `cveOrAdvisoryId`: Official CVE ID, advisory number, or arXiv code (e.g. `'CVE-2024-5184'`, `'arXiv:2302.12173'`).
     - `severity`: Severity classification (`'Critical' | 'High' | 'Medium' | 'Low'`).
     - `attackVector`: Detailed technical breakdown of exploit methodology and delivery mechanics.
     - `impact`: Concrete business, data, system, or operational damage.
     - `recoveryTime`: Documented time to patch, isolate, or resolve.
     - `repercussions`: Legal, regulatory, financial, or corporate fallout (FTC/GDPR investigations, civil suits, bans).
     - `remediation`: Specific technical controls, architectural patterns, and defensive guardrails.
     - `lessonsLearned`: Practical takeaway for AI security engineers and system architects.
2. Run automated validation and link checks:
   ```bash
   npm test && npm run test:data && npm run test:links
   ```
   *(The CI data integrity validator `validate-data-integrity.mjs` will strictly fail if any incident lacks verified intelligence!)*

### Adding or Modifying External Incident / Tool Links
1. When adding or updating incident citations (`incidents_catalog.ts`), security tools (`tools_catalog.ts`), or framework references (`data_*.ts`):
   - **Mandatory Live Verification**: Run `npm run test:links` to execute live HTTP `GET` requests against all external endpoints and confirm `HTTP 200 OK`.
   - **No Bot-Challenged Paywalls / Broken 404s**: Never use paywalled news links or anti-bot portals that return 401/403/404. Prefer permanent, open-access scholarly/official records (arXiv.org, NVD/NIST, CISA advisories, US DOJ, FTC, EDPB, US Copyright Office, verified Wikipedia).
   - **Security Attributes**: External links rendered in React components must strictly specify `target="_blank"` and `rel="noopener noreferrer"`.
   - Run `npm test && npm run test:data && npm run test:links` before concluding.

---

## 8. Automated Synchronization & CI/CD Pipeline

The project includes an automated GitHub Actions workflow ([`.github/workflows/agent-docs-sync.yml`](.github/workflows/agent-docs-sync.yml)) that:
- Runs data integrity assertions and security static analysis on every push and PR.
- Runs a scheduled scan every Monday at 03:00 UTC.
- Enforces strict read-only least-privilege permissions and concurrency controls.

---

## 9. Hosting & Continuous Operability Mandate

> ⚠️ **CRITICAL DIRECTIVE**: The site is live at `https://ai-security-nexus.thatsabyte.com/` on Cloudflare Workers. It **MUST CONTINUE TO DEPLOY AND RUN WITHOUT DEFECTS AFTER EVERY CHANGE**.

1. **Only files**: no backend in production. The Worker in [`cloudflare.config.ts`](cloudflare.config.ts) serves `dist/`; use the `cf` CLI, never a Wrangler file.
2. **A subdomain of a shared domain**: the rest of `thatsabyte.com` belongs to other projects. Never widen the routes, never change settings of the zone.
3. **Base path**: the site is at the root of its subdomain; `BASE` in `src/site.ts` is the only place to change that. Use Vite imports or `hrefOf`; never write `/assets/…` by hand.
4. **Search engines and AI assistants**: every page needs one `h1`, a unique title and description, a canonical address, structured data that says only what the page shows, and its full text in the HTML. `tests/build/published-pages.test.mjs` enforces it. Claim no licence, author or endorsement that the source does not state.
5. **Deploying**: `npm run deploy` from a signed-in computer, or a push to `main` when the `CLOUDFLARE_API_TOKEN` secret exists ([`deploy.yml`](.github/workflows/deploy.yml)). Afterwards open the live site.
6. **GitHub Pages holds only the redirect** in `old-site/`. Do not publish the site there again: it would be duplicate content.

---

## 10. Process Lifecycle, Debugging Shells & Resource Cleanup Mandate

> 🧹 **PROCESS LIFECYCLE DIRECTIVE**: If testing, debugging, or verification requires spawning background processes, dev servers, local test environments, child processes, or debugging shells, **they MUST be cleanly terminated and shut down upon completion** to prevent zombie processes from lingering and consuming system resources (CPU, RAM, or occupied ports).

### Mandatory Process Hygiene Rules:
1. **Explicit Termination**:
   - Always terminate background tasks, dev servers (`npm run dev`), preview servers (`npm run preview`), or spawned subprocesses when testing concludes.
   - For agent task runners, always issue kill / cleanup commands for background task IDs before completing turns.
2. **No Orphan Background Jobs**:
   - Do not leave detached background `node`, `vite`, or shell processes running after automated verification.
   - In test scripts and test fixtures, ensure `beforeEach` / `afterEach` and `after` hooks cleanly close all streams, servers, and child processes.
3. **Port Hygiene**:
   - Ensure default ports (e.g., `5173`, `4173`) are released immediately after test execution.


