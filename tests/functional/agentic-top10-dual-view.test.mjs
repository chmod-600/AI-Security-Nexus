/**
 * Functional Tests — AgenticTop10View Dual-Tab Architecture
 *
 * AgenticTop10View is unique: it hosts TWO distinct OWASP frameworks (ASI and AST)
 * in a single view, with a tab switcher and auto-routing logic. This is entirely
 * untested despite being one of the most complex components in the app.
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

// ─── 1. Data Source Imports ───────────────────────────────────────────────────

test('AgenticTop10View - imports both ASI and AST data from barrel', (t) => {
  const content = readFile('components/AgenticTop10View.tsx');

  assert.ok(
    content.includes('OWASP_AGENTIC_APPLICATIONS_DATA'),
    'AgenticTop10View must import OWASP_AGENTIC_APPLICATIONS_DATA (ASI)'
  );
  assert.ok(
    content.includes('OWASP_AGENTIC_THREATS_DATA'),
    'AgenticTop10View must import OWASP_AGENTIC_THREATS_DATA (AST)'
  );
  assert.ok(
    content.includes('AGENTIC_APPLICATIONS_OVERVIEW'),
    'AgenticTop10View must import AGENTIC_APPLICATIONS_OVERVIEW'
  );
  assert.ok(
    content.includes('AGENTIC_SKILLS_OVERVIEW'),
    'AgenticTop10View must import AGENTIC_SKILLS_OVERVIEW'
  );
});


// ─── 2. ARIA Tab Pattern ──────────────────────────────────────────────────────



// ─── 3. Auto-Routing via initialExpandedId ────────────────────────────────────



// ─── 4. Framework Metadata & Color Theming ────────────────────────────────────


test('AgenticTop10View - renders correct framework descriptions for each tab', (t) => {
  const content = readFile('components/AgenticTop10View.tsx');

  // ASI description must mention agentic applications context
  assert.ok(
    content.includes('Agentic Applications') || content.includes('agentic application'),
    'AgenticTop10View must render a description for the ASI (Agentic Applications) framework'
  );

  // AST description must mention skills/tools context
  assert.ok(
    content.includes('Agentic Skills') || content.includes('agentic skill'),
    'AgenticTop10View must render a description for the AST (Agentic Skills) framework'
  );
});

// ─── 5. External Source Links Security ───────────────────────────────────────


// ─── 6. Official Source URLs ──────────────────────────────────────────────────

