/**
 * Functional Tests — In-Page Navigation & Hash Routing Resilience
 *
 * Guide navigation itself is tested by rendering it in guide-reader.test.mjs. This file
 * ensures App.tsx hands the address to each guide (addresses are tested in tests/unit/routing.test.mjs).
 */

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

// ─── 3. App.tsx and the address ──────────────────────────────────────────────

test('App.tsx - passes the routed id to every guide and keeps the guide mounted between pages', () => {
  const content = readFile('App.tsx');
  for (const view of ['SecureMcpGuideView', 'GenAiDataSecurityView', 'DataSecurityPracticesView', 'RedTeamingManualView', 'SecuringAgenticAppsView']) {
    assert.ok(content.includes(`<${view} targetId={targetId} />`), `App.tsx must pass targetId to ${view}`);
  }
  assert.ok(content.includes('SELF_PAGED_VIEWS.has(currentView) ? currentView :'), 'Guide pages must not remount the reader');
});

test('Navigation - open windows close when the address changes', () => {
  const app = fs.readFileSync(path.join(rootDir, 'src/App.tsx'), 'utf8');
  const handler = app.match(/const read = \(\) => \{([\s\S]*?)\n    \};/)[1];
  for (const close of ['setActiveModalTool(null)', 'setActiveModalIncident(null)', 'setIsSearchOpen(false)']) {
    assert.ok(handler.includes(close), `${close} must run on Back, Forward and links`);
  }
});
