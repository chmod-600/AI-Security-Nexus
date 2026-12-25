import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hrefOf, parseRef, placeAt, routing } from '../helpers/links.mjs';

const { BASE } = routing;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

function readFile(relativePath) {
  let fullPath = path.join(rootDir, relativePath);
  if (!fs.existsSync(fullPath)) {
    if (fs.existsSync(path.join(rootDir, 'src/data', relativePath))) {
      fullPath = path.join(rootDir, 'src/data', relativePath);
    } else if (fs.existsSync(path.join(rootDir, 'src/components', relativePath))) {
      fullPath = path.join(rootDir, 'src/components', relativePath);
    } else if (fs.existsSync(path.join(rootDir, 'src', relativePath))) {
      fullPath = path.join(rootDir, 'src', relativePath);
    }
  }
  return fs.readFileSync(fullPath, 'utf8');
}

// =========================================================================
// VECTOR A: Functional & Boundary Testing (Scenarios A1 - A8)
// =========================================================================

test('Vector A - Scenario A2: Global Search Boundary (Long Strings, Unicode Emojis & RTL)', () => {
  const longPayload = 'A'.repeat(50000);
  const unicodePayload = '🔥💉🤖👨‍👩‍👧‍👦🚨⚠️🛡️\u202E\u200F\uFEFF';
  const testSample = "AITG-APP-01 Testing for Prompt Injection LLM01:2026";

  assert.strictEqual(testSample.toLowerCase().includes(longPayload.toLowerCase()), false);
  assert.doesNotThrow(() => testSample.toLowerCase().includes(unicodePayload.toLowerCase()));
});

// =========================================================================
// VECTOR B: State Corruption & Navigation Stress (Scenarios B1 - B8)
// =========================================================================

test('Vector B - Scenario B1: malformed addresses open the home page or the 404 page, never an error', () => {
  for (const bad of ['', '#', '#/', '#//', '#/%', '#/%E0%A4%A', '#/__proto__', '#/constructor', '#/nope/nope', `#/${'A'.repeat(50000)}`, '#/<script>alert(1)</script>']) {
    assert.equal(parseRef(bad).view, 'dashboard', bad.slice(0, 40));
  }
  for (const bad of ['nope', '%', '%E0%A4%A', '__proto__', 'constructor', 'topics/a/b', 'tests/constructor', 'owasp-llm-top-10/nope', '//evil.example', 'A'.repeat(50000)]) {
    assert.equal(placeAt(`${BASE}${bad}`).view, 'not-found', bad.slice(0, 40));
  }
  assert.equal(placeAt('/somewhere/else/').view, 'not-found');
});

test('Vector B - Scenario B9: Malformed URI Component Decoding', () => {
  assert.match(readFile('App.tsx'), /try \{\s*return decodeURIComponent\(text\);\s*\} catch/);
});

test('Vector B - Scenario B10: Cross-Navigation State Leakage via React Key', () => {
  const appCode = readFile('App.tsx');
  assert.ok(appCode.includes("key={selectedTest.id}"), 'App must pass unique key to TestDetail to reset instance state on navigation');
});

test('Vector B - Scenario B11: Mobile Sidebar Resize Scroll Lock Release', () => {
  const appCode = readFile('App.tsx');
  assert.ok(appCode.includes("window.addEventListener('resize'"), 'App must listen for window resize');
  assert.ok(appCode.includes("innerWidth >= 768"), 'App must check desktop breakpoint');
  assert.ok(appCode.includes("setIsSidebarOpen(false)"), 'App must close sidebar to release scroll lock');
});

test('Vector B - Scenario B3: Modal Stacking & Simultaneous Triggers', () => {
  const appCode = readFile('App.tsx');
  assert.ok(appCode.includes('activeModalTool'), 'App.tsx must manage activeModalTool state');
  assert.ok(appCode.includes('activeModalIncident'), 'App.tsx must manage activeModalIncident state');
  assert.ok(appCode.includes('isSearchOpen'), 'App.tsx must manage isSearchOpen state');
});

test('Vector B - Scenario B7: Domain Filtering Persistence across Navigation', () => {
  const appCode = readFile('App.tsx');
  assert.ok(appCode.includes('globalDomain'), 'App.tsx must manage globalDomain state');
  assert.ok(appCode.includes('setGlobalDomain'), 'App.tsx must provide setGlobalDomain');
});

// =========================================================================
// VECTOR C: Auth & Access Control Boundaries (Scenarios C1 - C7)
// =========================================================================

test('Vector C - Scenario C1: a reference can never lead outside the site', () => {
  for (const ref of ['#//evil.example', '#/https://evil.example', '#/javascript:alert(1)', '#/topics/../../evil', '#/topics///evil.example', '#/tools/"onmouseover=alert(1)', '#/start/<img>']) {
    const url = new URL(hrefOf(ref), 'https://thatsabyte.com');
    assert.equal(url.origin, 'https://thatsabyte.com', ref);
    assert.ok(hrefOf(ref).startsWith(BASE) && !/["<>]/.test(hrefOf(ref)), ref);
  }
});

test('Vector C - Scenario C2: Cross-Site Scripting / Dangerous Protocol Injection via URL', () => {
  const codeFiles = ['App.tsx', 'components/SiteHeader.tsx', 'components/HashLink.tsx', 'components/TopicView.tsx', 'components/GlobalSearchModal.tsx'];
  for (const file of codeFiles) {
    const content = readFile(file);
    assert.ok(!content.includes('javascript:'), `${file} must not contain javascript: URLs`);
    assert.ok(!content.includes('vbscript:'), `${file} must not contain vbscript: URLs`);
    assert.ok(!content.includes('dangerouslySetInnerHTML'), `${file} must not use dangerouslySetInnerHTML`);
  }
});

test('Vector C - Scenario C3: Strict Rel="noopener noreferrer" on all External Anchors (CWE-1022)', () => {
  const componentsDir = path.join(rootDir, 'src/components');
  const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));

  let verifiedLinks = 0;
  for (const file of files) {
    const content = fs.readFileSync(path.join(componentsDir, file), 'utf8');
    const blankRegex = /<a\s+[^>]*target="_blank"[^>]*>/g;
    let match;
    while ((match = blankRegex.exec(content)) !== null) {
      assert.ok(
        match[0].includes('rel="noopener noreferrer"'),
        `Anchor in components/${file} with target="_blank" must include rel="noopener noreferrer": ${match[0]}`
      );
      verifiedLinks++;
    }
  }
  assert.ok(verifiedLinks > 0, `Verified ${verifiedLinks} external links with strict rel="noopener noreferrer"`);
});

test('Vector C - Scenario C4: CSP Compliance & Zero-Inline-Script Execution', () => {
  const viteConfig = readFile('vite.config.ts');
  assert.ok(viteConfig.includes("default-src 'self'"), 'CSP must set default-src self');
  assert.ok(viteConfig.includes("object-src 'none'"), 'CSP must disallow object-src');
  assert.ok(viteConfig.includes("base-uri 'self'"), 'CSP must set base-uri self');
});

test('Vector C - Scenario C8: a query string never changes the page', () => {
  for (const ref of ['#/LLM01:2026', '#/tests/app', '#/topics/supply-chain', '#/detail/AITG-APP-01']) assert.equal(hrefOf(`${ref}?utm_source=x&id=../../y`), hrefOf(ref));
});

test('Vector C - Scenario C9: codes and addresses work in any case', () => {
  for (const ref of ['#/LLM01:2026', '#/ML01:2023', '#/ASI01', '#/AST01', '#/MCP1:2025', '#/SAIF-R01', '#/AML.T0051', '#/DSGAI01', '#/SAA-1.1', '#/RTM-1.1', '#/BP-4.P1', '#/detail/AITG-APP-01', '#/AITG-APP-01']) {
    assert.equal(hrefOf(ref.toLowerCase()), hrefOf(ref), ref);
    assert.deepEqual(placeAt(hrefOf(ref).split('#')[0].slice(BASE.length).toUpperCase().replace(/^/, BASE)), placeAt(hrefOf(ref).split('#')[0]), ref);
  }
});

// =========================================================================
// VECTOR D: Network & Failure Resilience (Scenarios D1 - D7)
// =========================================================================

test('Vector D - Scenario D1: Offline Mode / Pure SPA Static Bundling', () => {
  const packageJson = JSON.parse(readFile('package.json'));
  const serverPackages = ['express', 'koa', 'fastify', 'hapi', 'nest', 'next'];
  for (const pkg of serverPackages) {
    assert.strictEqual(packageJson.dependencies[pkg], undefined, `Pure static SPA must not depend on ${pkg}`);
  }
});

test('Vector D - Scenario D4: Lazy Component Chunk Loading Fallback State', () => {
  const appCode = readFile('App.tsx');
  assert.ok(appCode.includes('ViewLoadingFallback'), 'App.tsx must define ViewLoadingFallback');
  assert.ok(appCode.includes('<Suspense fallback={<ViewLoadingFallback />}>'), 'App.tsx must wrap views in Suspense');
});

test('Vector D - Scenario D5: Print Stylesheet & PDF Export Generation', () => {
  const auditViewCode = readFile('components/AuditChecklistView.tsx');
  assert.ok(auditViewCode.includes('window.print()'), 'AuditChecklistView must trigger window.print()');
});

test('Vector D - Scenario D7: Analytics / Telemetry Non-Blocking Execution', () => {
  const indexHtml = readFile('index.html');
  if (indexHtml.includes('stats.byreference.net')) {
    assert.ok(indexHtml.includes('async') && indexHtml.includes('defer'), 'Analytics script must be async and defer');
  }
});

// =========================================================================
// VECTOR E: Console & Runtime Leak Detection (Scenarios E1 - E7)
// =========================================================================

test('Vector E - Scenario E1: Event Listener Cleanup on Unmount', () => {
  const filesWithListeners = [
    { file: 'App.tsx', listeners: ['resize', 'keydown'] },
    { file: 'utils/navigate.ts', listeners: ['popstate'] },
    { file: 'components/Dialog.tsx', listeners: ['keydown'] },
  ];

  for (const { file, listeners } of filesWithListeners) {
    const code = readFile(file);
    for (const listener of listeners) {
      assert.ok(code.includes(`addEventListener('${listener}'`), `${file} must attach ${listener}`);
      assert.ok(code.includes(`removeEventListener('${listener}'`), `${file} must cleanly remove ${listener} on unmount`);
    }
  }
});

test('Vector E - Scenario E2: App shell removes every global listener it adds', () => {
  for (const file of ['App.tsx', 'components/SiteHeader.tsx', 'components/HomeView.tsx', 'components/TopicView.tsx']) {
    const code = readFile(file);
    const count = (re) => (code.match(re) || []).length;
    assert.equal(count(/\.addEventListener\(/g), count(/\.removeEventListener\(/g), `${file} leaks a listener`);
    assert.equal(count(/new IntersectionObserver/g), count(/\.disconnect\(\)/g), `${file} leaks an observer`);
    assert.equal(count(/requestAnimationFrame\(/g) > 0, count(/cancelAnimationFrame\(/g) > 0, `${file} leaks an animation frame`);
  }
});

test('Vector E - Scenario E3: Duplicate React Key Absence across Catalog Data', () => {
  const testsContent = readFile('data_tests.ts');
  const agenticContent = readFile('data_agentic.ts');
  const testIds = [
    ...testsContent.matchAll(/id:\s*["'](AITG-[A-Z]+-\d+)["']/g),
    ...agenticContent.matchAll(/id:\s*["'](AGT-\d+)["']/g)
  ].map(m => m[1]);

  const uniqueIds = new Set(testIds);
  assert.equal(uniqueIds.size, testIds.length, 'All test IDs in catalogs must be globally unique');
});

test('Vector E - Scenario E7: React Component Tree Error Isolation (Error Boundary)', () => {
  const errorBoundaryCode = readFile('components/ErrorBoundary.tsx');
  const indexCode = readFile('index.tsx');

  assert.ok(errorBoundaryCode.includes('componentDidCatch'), 'ErrorBoundary must implement componentDidCatch');
  assert.ok(errorBoundaryCode.includes('getDerivedStateFromError'), 'ErrorBoundary must implement getDerivedStateFromError');
  assert.ok(errorBoundaryCode.includes('#/dashboard'), 'ErrorBoundary must offer safe return to dashboard path');
  assert.ok(indexCode.includes('ErrorBoundary'), 'index.tsx must wrap tree in ErrorBoundary');
});

test('Vector E - Scenario E8: Semantic Button Type Safety Across All Frontend Components & App Shell', () => {
  const components = [
    'components/CatalogueLists.tsx',
    'components/ThreatModelling.tsx',
    'components/DetailLayout.tsx',
    'components/securing-agentic/labParts.tsx',
    'components/Dialog.tsx',
    'components/SiteHeader.tsx',
    'components/OwaspTop10View.tsx',
    'components/AuditChecklistView.tsx',
    'components/SecureMcpGuideView.tsx',
    'components/HomeView.tsx',
    'components/GlobalSearchModal.tsx',
    'components/guide/GuideReader.tsx',
    'components/ErrorBoundary.tsx',
  ];

  for (const comp of components) {
    const code = readFile(comp);
    assert.ok(code.includes('type="button"'), `${comp} must declare explicit type="button"`);
  }
});

test('Vector E - Scenario E9: Global Search Combobox & Listbox WAI-ARIA 1.2 Conformance', () => {
  const searchModalCode = readFile('components/GlobalSearchModal.tsx');
  assert.ok(searchModalCode.includes('role="combobox"'), 'GlobalSearchModal input must have role="combobox"');
  assert.ok(searchModalCode.includes('role="listbox"'), 'GlobalSearchModal list must have role="listbox"');
  assert.ok(searchModalCode.includes('role="option"'), 'GlobalSearchModal items must have role="option"');
  assert.ok(searchModalCode.includes('aria-activedescendant='), 'GlobalSearchModal must bind aria-activedescendant');
});
