# Developer & Agent Operations Guide

> **Project**: AI Security Nexus (OWASP-AI-Testing-Bible)  
> **Target**: Human Developers, CI Systems & Autonomous AI Agents

---

## 1. Prerequisites & Environment Setup

- **Node.js**: `v18+` or `v20.x` (see [`.nvmrc`](../.nvmrc))
- **Package Manager**: `npm` (v10+)

### Clean Installation
To install dependencies (including Vite and TypeScript devDependencies):
```bash
npm install --include=dev
```

---

## 2. Available Scripts & Workflows

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts the development server on `http://127.0.0.1:5173/` |
| `npm test` | Runs the complete automated test suite (Unit, Functional, Security, Build) |
| `npm run test:unit` | Runs unit & schema tests (`tests/unit/`) |
| `npm run test:functional` | Runs functional and routing tests (`tests/functional/`) |
| `npm run test:security` | Runs CSP and payload security tests (`tests/security/`) |
| `npm run test:build` | Checks the built pages (HTML, titles, links, sitemap) and the hosting (`tests/build/`) |
| `npm run test:browser` | Opens every built page in a real browser, then links, history, old addresses and search (`tests/browser/`) |
| `npm run test:data` | Executes data schema & referential integrity validation |
| `npm run docs:sync` | Updates `docs/PROJECT_MAP.md` and `docs/AUTO_GENERATED_STATS.json` |
| `npm run docs:check`| CI verification that dynamic documentation matches data catalogs |
| `npm run build` | Checks addresses and types, bundles, then writes every page as HTML in `dist/` |
| `npm run routes:sync` | Gives an address to new entries (`src/routes.generated.ts`); published addresses never change |
| `npm run deploy` | Builds and publishes on Cloudflare Workers |
| `npm run preview` | Previews the production build locally |

---

## 3. Application Architecture & Global Domain Filtering

The AI Security Nexus acts as a consolidated browser for multiple distinct AI frameworks (LLM, ML, Agentic, MCP, etc.). 
To provide a focused user experience, the application implements a **Global Domain Filtering** pattern.

- **State Management**: The central state `globalDomain` of type `GlobalDomain` (defined in `types.ts`) is maintained in `App.tsx`.
- **Prop Drilling Contract**: Any view component that renders aggregated cross-domain data (e.g., `AuditChecklistView`, `ToolsDirectoryView`, `ThreatModelling`) MUST accept the `globalDomain: GlobalDomain` prop.
- **Local Filtering**: View components MUST use `useMemo` hooks to filter their respective data structures based on the `globalDomain` (e.g., `if (globalDomain === 'LLM') return ...`).
- **Testing Requirement**: New cross-domain views MUST be added to the assertions in `tests/functional/global-domain-filtering.test.mjs` to ensure the filter propagates without regression.

---

## 4. Mandatory Testing Policy for New Code & Implementations

> 🧪 **DEVELOPMENT MANDATE**: Every new component, route, framework threat entry, or security test case **must include a corresponding automated test** in `tests/` before being finalized.

1. **Feature Verification**: Verify that the new code behaves as intended through unit or functional tests.
2. **Schema & Integrity**: Ensure any new data item passes validation checks (`npm run test:unit` and `npm run test:data`).
3. **Continuous Regression Prevention**: Run `npm test` prior to submitting changes to guarantee zero regressions across the codebase.

---

## 5. Local Development & Live Reloading

1. Run `npm run dev`.
2. Open `http://127.0.0.1:5173/` in a modern browser.
3. Fast-Refresh / HMR will automatically reload React components and SCSS/Tailwind styling changes.

---

## 6. Addresses, Hosting & Deployment

The site is a Cloudflare Worker that only serves files, at `https://ai-security-nexus.thatsabyte.com/`. Settings: [`cloudflare.config.ts`](../cloudflare.config.ts). The rest of `thatsabyte.com` belongs to other projects: never widen its routes.

### 6.1 Adding a page

1. Data and components name a page by reference: `#/LLM01:2026`, `#/tools/garak`. Draw links with `HashLink`, which writes the public address. Never write a public address by hand.
2. After adding an entry, a test or a guide page, run `npm run routes:sync` and commit `src/routes.generated.ts`. The build stops if the table is out of date.
3. Titles come from `src/pageTitle.ts`. Descriptions, breadcrumbs, sources and dates come from `src/server/catalogue.ts` and `src/server/render.tsx`.
4. Update `CONTENT_DATE` in `src/site.ts` when the contents have been reviewed: it is the date search engines see.

### 6.2 HTML written at build time

`scripts/prerender.mjs` draws each page with the same components as the browser. The first drawing must be the same on both sides:
- Read `window`, `localStorage`, the date or the theme only inside an effect or an event.
- Pass a locale to `localeCompare` and `toLocaleString`.
- Hide the rest of a long list with `useFold`, which leaves every item in the HTML.

`npm run test:browser` fails if a page differs from its HTML.

### 6.3 Deployment

- **From a computer**: `npx cf auth login` once, then `npm run deploy`. `npx cf deploy ./dist --dry-run` checks without publishing.
- **From GitHub**: [`deploy.yml`](../.github/workflows/deploy.yml) builds, runs all the tests and deploys on every push to `main`, if the repository has a `CLOUDFLARE_API_TOKEN` secret. Without it, the run ends with a warning and the site stays as it is.
- **GitHub Pages** publishes only [`old-site/`](../old-site/index.html), which sends visitors and old links to the new address.
- **Content Security Policy**: written in every page by `vite.config.ts`. Inline scripts are allowed only by hash. `scripts/prerender.mjs` repeats it in the `_headers` file, with `frame-ancestors` (only gabrielemossino.com and thatsabyte.com may show the site in a frame) and the cache rules.
- **Redirects**: `_redirects` has one rule for each folder. Never write `/ai-security-nexus/*`: `/ai-security-nexus//another-site.com` would send visitors to that site.
- **Workflows**: actions are pinned to a commit and updated by Dependabot. Jobs that install packages can only read the repository; the two jobs that save changes install nothing. The ATLAS data is checked by `scripts/atlas-safety.mjs` before it is written.

---

## 7. Process Lifecycle, Debugging Shells & Resource Cleanup

> 🧹 **PROCESS HYGIENE DIRECTIVE**: When spawning background test environments, dev servers, preview servers, child processes, or debugging subshells, **they must be explicitly and cleanly shut down after testing concludes**.

### Guidelines for Developers & Agents:
1. **Never Leave Orphan Daemons**:
   Always kill dev servers (`npm run dev`) and preview servers (`npm run preview`) after verifying changes.
2. **Release Network Ports**:
   Ensure ports (`5173`, `4173`) are freed immediately to avoid conflicts with subsequent test runs.
3. **Agent Task Cleanup**:
   When using agentic tools to execute background commands, always cancel or kill background tasks upon task completion.


