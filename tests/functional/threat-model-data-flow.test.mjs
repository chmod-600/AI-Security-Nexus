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

test('Functional - Threat Model SAIF Risks Structure', (t) => {
  const saifContent = readFile('data_saif.ts');
  
  // Verify SAIF IDs range from SAIF-R01 to SAIF-R15
  const saifIds = [...saifContent.matchAll(/id:\s*["'](SAIF-R\d+)["']/g)].map(m => m[1]);
  assert.ok(saifIds.length >= 10, 'Expected at least 10 SAIF risk entries');
  assert.ok(saifIds.includes('SAIF-R01'), 'SAIF-R01 must exist');
  assert.ok(saifIds.includes('SAIF-R15'), 'SAIF-R15 must exist');

  assert.ok(saifContent.includes('OWASP_SAIF_THREATS_DATA'), 'Must export OWASP_SAIF_THREATS_DATA');
});
