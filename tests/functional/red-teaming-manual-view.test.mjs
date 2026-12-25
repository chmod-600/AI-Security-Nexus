/**
 * Functional Tests — RedTeamingManualView Component Structure & Completeness
 *
 * The OWASP GenAI Red Teaming Manual is a comprehensive 144-page framework
 * covering 8 methodology phases, 36 testing domains, refusal heuristics,
 * surface mapping & 2026 threat overlays, exfiltration channels, persistence chains,
 * empirical statistical evaluators (Confusion Matrix, Rule of Three, Wilson score),
 * and paired Red-Blue remediation artifacts.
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

test('data_red_teaming_manual - covers all required real-world CVEs and case studies', (t) => {
  const dataContent = readFile('src/data/data_red_teaming_manual.ts');

  const requiredIncidents = [
    'CVE-2025-32711', // EchoLeak
    'ShadowLeak',
    'ForcedLeak',
    'AgentFlayer',
    'CVE-2025-68664', // LangGrinch
    'CVE-2026-25592', // Semantic Kernel
    'CVE-2026-21858', // Ni8mare (n8n)
  ];

  for (const incident of requiredIncidents) {
    assert.ok(
      dataContent.includes(incident),
      `data_red_teaming_manual must contain case study/CVE "${incident}"`
    );
  }
  // Versions and scores as published in the GitHub Advisory Database.
  for (const fact of ['before 0.3.81, and 1.0.0 to 1.2.4', '1.65.0 to before 1.121.0', 'fixed in 1.121.3', 'before 1.71.0']) assert.ok(dataContent.includes(fact), fact);
  t.diagnostic(`Verified all ${requiredIncidents.length} CVEs/case studies in data catalog`);
});

test('data_red_teaming_manual - cites the official version 1.0 publication', () => {
  assert.ok(readFile('src/data/data_red_teaming_manual.ts').includes('https://genai.owasp.org/resource/genai-red-teaming-manual-version-1-0/'));
});
