import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

test('Functional - App Router View Transitions', (t) => {
  const appContent = readFile('App.tsx');

  // Verify all views are supported in currentView state type
  const expectedViews = [
    'dashboard',
    'tests',
    'detail',
    'threat-model',
    'mitre-atlas',
    'owasp-top10',
    'owasp-ml-top10',
    'owasp-agent-top10',
    'owasp-saif-top10',
    'owasp-mcp-top10',
    'secure-mcp-guide',
    'genai-data-security',
    'data-security-best-practices',
    'start',
    'red-teaming-manual',
    'securing-agentic-apps',
    'audit-checklist',
    'tools',
    'incidents'
  ];

  for (const view of expectedViews) {
    assert.ok(appContent.includes(`'${view}'`), `App.tsx should support view '${view}'`);
  }
});

test('Functional - Pillar Filtering Algorithm', (t) => {
  const testsContent = readFile('data_tests.ts');
  const agenticContent = readFile('data_agentic.ts');

  // Extract test items roughly
  const standardAppTests = (testsContent.match(/pillar:\s*Pillar\.APP/g) || []).length;
  const standardModelTests = (testsContent.match(/pillar:\s*Pillar\.MODEL/g) || []).length;
  const standardInfraTests = (testsContent.match(/pillar:\s*Pillar\.INFRA/g) || []).length;
  const standardDataTests = (testsContent.match(/pillar:\s*Pillar\.DATA/g) || []).length;

  const agenticAppTests = (agenticContent.match(/pillar:\s*Pillar\.APP/g) || []).length;
  const agenticInfraTests = (agenticContent.match(/pillar:\s*Pillar\.INFRA/g) || []).length;

  assert.ok(standardAppTests + agenticAppTests > 0, 'APP pillar must contain tests');
  assert.ok(standardModelTests > 0, 'MODEL pillar must contain tests');
  assert.ok(standardInfraTests + agenticInfraTests > 0, 'INFRA pillar must contain tests');
  assert.ok(standardDataTests > 0, 'DATA pillar must contain tests');
});

test('Functional - Page Views Render At Once & Modal Animation System', (t) => {
  const indexCss = readFile('index.css');
  const appContent = readFile('App.tsx');
  const agenticViewContent = readFile('components/AgenticTop10View.tsx');
  const toolModalContent = readFile('components/Dialog.tsx');
  const incidentModalContent = readFile('components/Dialog.tsx');

  // 1. CSS Keyframes and Animation Classes
  assert.ok(indexCss.includes('@keyframes modal-backdrop-enter'), 'index.css must define @keyframes modal-backdrop-enter');
  assert.ok(indexCss.includes('@keyframes modal-card-enter'), 'index.css must define @keyframes modal-card-enter');
  assert.ok(indexCss.includes('.animate-modal-backdrop'), 'index.css must define .animate-modal-backdrop class');
  assert.ok(indexCss.includes('.animate-modal-card'), 'index.css must define .animate-modal-card class');

  // 2. Accessibility & Reduced Motion
  assert.ok(indexCss.includes('@media (prefers-reduced-motion: reduce)'), 'index.css must declare prefers-reduced-motion media query');
  assert.ok(indexCss.includes('animation: none !important;'), 'Reduced motion must disable modal animations');

  // 3. Views are visible immediately: no entrance animation can leave a page faded
  for (const code of [indexCss, appContent, agenticViewContent]) {
    assert.ok(!code.includes('page-enter') && !code.includes('page-view-transition'), 'Page views must not fade in');
  }
  assert.ok(appContent.includes(': `${currentView}-${activePillar}-'), 'App.tsx must bind the view key to route state');

  // 5. Modal Dialog animations across all modal components
  assert.ok(toolModalContent.includes('animate-modal-backdrop'), 'ToolDetailModal must use animate-modal-backdrop');
  assert.ok(toolModalContent.includes('animate-modal-card'), 'ToolDetailModal must use animate-modal-card');

  assert.ok(incidentModalContent.includes('animate-modal-backdrop'), 'IncidentDetailModal must use animate-modal-backdrop');
  assert.ok(incidentModalContent.includes('animate-modal-card'), 'IncidentDetailModal must use animate-modal-card');


});

test('Functional - Footer Signature', (t) => {
  const dashboardContent = readFile('components/SiteFooter.tsx');
  assert.ok(dashboardContent.includes('Made with'), 'Dashboard footer must render author signature');
  assert.ok(dashboardContent.includes('Gabriele Mossino'), 'Dashboard footer must credit Gabriele Mossino');
  assert.ok(dashboardContent.includes('❤️'), 'Dashboard footer must include the heart emoticon');
});
