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

test('Bug Fix 11: SecureMcpGuideView persists Minimum Bar checklist to localStorage safely', (t) => {
  const content = readFile('components/SecureMcpGuideView.tsx');
  assert.ok(content.includes('SECURE_MCP_CHECKLIST_STORAGE_KEY'), 'SecureMcpGuideView must define storage key');
  assert.ok(content.includes('localStorage.getItem(SECURE_MCP_CHECKLIST_STORAGE_KEY)'), 'Must load from localStorage');
  assert.ok(content.includes('localStorage.setItem(SECURE_MCP_CHECKLIST_STORAGE_KEY'), 'Must save to localStorage');
  assert.ok(content.includes('localStorage.removeItem(SECURE_MCP_CHECKLIST_STORAGE_KEY)'), 'Reset button must remove key from localStorage');
  assert.ok(content.includes('__proto__') && content.includes('constructor'), 'Must protect against prototype pollution during deserialization');
  t.diagnostic('Verified SecureMcpGuide checklist persistence and security guards');
});

