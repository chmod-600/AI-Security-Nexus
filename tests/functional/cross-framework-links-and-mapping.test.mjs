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

test('Cross-Framework - Complete ID Catalog Registry', (t) => {
  const llmContent = readFile('data_llm.ts');
  const mlContent = readFile('data_ml.ts');
  const asiContent = readFile('data_agentic_applications.ts');
  const astContent = readFile('data_agentic.ts');
  const saifContent = readFile('data_saif.ts');
  const mcpContent = readFile('data_mcp.ts');
  const dsgaiContent = readFile('data_genai_data_security.ts');
  const standardTestsContent = readFile('data_tests.ts');

  const llmIds = new Set([...llmContent.matchAll(/id:\s*["'](LLM\d{2}:\d{4})["']/g)].map(m => m[1]));
  const mlIds = new Set([...mlContent.matchAll(/id:\s*["'](ML\d{2}:\d{4})["']/g)].map(m => m[1]));
  const asiIds = new Set([...asiContent.matchAll(/id:\s*["'](ASI\d{2})["']/g)].map(m => m[1]));
  const astIds = new Set([...astContent.matchAll(/id:\s*["'](AST\d{2})["']/g)].map(m => m[1]));
  const saifIds = new Set([...saifContent.matchAll(/id:\s*["'](SAIF-R\d+)["']/g)].map(m => m[1]));
  const mcpIds = new Set([...mcpContent.matchAll(/id:\s*["'](MCP\d+:\d{4})["']/g)].map(m => m[1]));
  const dsgaiIds = new Set([...dsgaiContent.matchAll(/id:\s*["'](DSGAI\d{2})["']/g)].map(m => m[1]));
  const dspmIds = new Set([...dsgaiContent.matchAll(/id:\s*["'](ai-dspm-\d{2})["']/g)].map(m => m[1]));

  const standardTestIds = new Set([...standardTestsContent.matchAll(/id:\s*["'](AITG-[A-Z]+-\d+)["']/g)].map(m => m[1]));
  const agenticTestIds = new Set([...astContent.matchAll(/id:\s*["'](AGT-\d+)["']/g)].map(m => m[1]));
  const allTestIds = new Set([...standardTestIds, ...agenticTestIds]);

  assert.equal(llmIds.size, 10, 'Expected 10 LLM IDs');
  assert.equal(mlIds.size, 10, 'Expected 10 ML IDs');
  assert.equal(asiIds.size, 10, 'Expected 10 ASI IDs');
  assert.equal(astIds.size, 10, 'Expected 10 AST IDs');
  assert.equal(saifIds.size, 15, 'Expected 15 SAIF IDs');
  assert.equal(mcpIds.size, 10, 'Expected 10 MCP IDs');
  assert.equal(dsgaiIds.size, 21, 'Expected 21 DSGAI IDs');
  assert.equal(dspmIds.size, 13, 'Expected 13 AI-DSPM IDs');
  assert.equal(allTestIds.size, 62, 'Expected 62 total test items (52 standard + 10 agentic)');

  t.diagnostic(`Verified ${allTestIds.size} tests and 110 framework threat entries`);
});

test('Cross-Framework - Test Items Framework Cross-References Resolution', (t) => {
  const llmContent = readFile('data_llm.ts');
  const mlContent = readFile('data_ml.ts');
  const asiContent = readFile('data_agentic_applications.ts');
  const astContent = readFile('data_agentic.ts');
  const saifContent = readFile('data_saif.ts');
  const mcpContent = readFile('data_mcp.ts');
  const dsgaiContent = readFile('data_genai_data_security.ts');
  const testsContent = readFile('data_tests.ts');

  const validLlmIds = new Set([...llmContent.matchAll(/id:\s*["'](LLM\d{2}:\d{4})["']/g)].map(m => m[1]));
  const validMlIds = new Set([...mlContent.matchAll(/id:\s*["'](ML\d{2}:\d{4})["']/g)].map(m => m[1]));
  const validAgenticIds = new Set([
    ...[...asiContent.matchAll(/id:\s*["'](ASI\d{2})["']/g)].map(m => m[1]),
    ...[...astContent.matchAll(/id:\s*["'](AST\d{2})["']/g)].map(m => m[1])
  ]);
  const validSaifIds = new Set([...saifContent.matchAll(/id:\s*["'](SAIF-R\d+)["']/g)].map(m => m[1]));
  const validMcpIds = new Set([...mcpContent.matchAll(/id:\s*["'](MCP\d+:\d{4})["']/g)].map(m => m[1]));
  const validDsgaiIds = new Set([...dsgaiContent.matchAll(/id:\s*["'](DSGAI\d{2})["']/g)].map(m => m[1]));

  // Extract all test references
  const llmRefs = [...testsContent.matchAll(/owaspTop10Ref:\s*["']([^"']+)["']/g)].map(m => m[1]);
  const mlRefs = [...testsContent.matchAll(/owaspMlTop10Ref:\s*["']([^"']+)["']/g)].map(m => m[1]);
  const agenticRefs = [...testsContent.matchAll(/owaspAgenticRef:\s*["']([^"']+)["']/g)].map(m => m[1]);
  const saifRefs = [...testsContent.matchAll(/owaspSaifRef:\s*["']([^"']+)["']/g)].map(m => m[1]);
  const mcpRefs = [...testsContent.matchAll(/owaspMcpTop10Ref:\s*["']([^"']+)["']/g)].map(m => m[1]);
  const dsgaiRefs = [...testsContent.matchAll(/owaspDsgaiRef:\s*["']([^"']+)["']/g)].map(m => m[1]);

  for (const ref of llmRefs) {
    assert.ok(validLlmIds.has(ref), `Test references unknown LLM ID: "${ref}"`);
  }
  for (const ref of mlRefs) {
    assert.ok(validMlIds.has(ref), `Test references unknown ML ID: "${ref}"`);
  }
  for (const ref of agenticRefs) {
    assert.ok(validAgenticIds.has(ref), `Test references unknown Agentic ID: "${ref}"`);
  }
  for (const ref of saifRefs) {
    assert.ok(validSaifIds.has(ref), `Test references unknown SAIF ID: "${ref}"`);
  }
  for (const ref of mcpRefs) {
    assert.ok(validMcpIds.has(ref), `Test references unknown MCP ID: "${ref}"`);
  }
  for (const ref of dsgaiRefs) {
    assert.ok(validDsgaiIds.has(ref), `Test references unknown DSGAI ID: "${ref}"`);
  }
});

test('Cross-Framework - Tools Catalog Threat IDs Resolution', (t) => {
  const toolsContent = readFile('tools_catalog.ts');
  const llmContent = readFile('data_llm.ts');
  const mlContent = readFile('data_ml.ts');
  const asiContent = readFile('data_agentic_applications.ts');
  const astContent = readFile('data_agentic.ts');
  const saifContent = readFile('data_saif.ts');
  const mcpContent = readFile('data_mcp.ts');
  const dsgaiContent = readFile('data_genai_data_security.ts');

  const allValidThreatIds = new Set([
    ...[...llmContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mlContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...asiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...astContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...saifContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mcpContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...dsgaiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1])
  ]);

  // Match keys in TOOLS_BY_THREAT_ID: 'LLM01:2026': [ ... ]
  const toolKeys = [...toolsContent.matchAll(/['"]([A-Za-z0-9_:\-]+)['"]\s*:\s*\[/g)].map(m => m[1]);
  for (const key of toolKeys) {
    assert.ok(allValidThreatIds.has(key), `Tools catalog maps to unknown threat ID: "${key}"`);
  }
});

test('Cross-Framework - Incidents Catalog Threat IDs Resolution', (t) => {
  const incidentsContent = readFile('incidents_catalog.ts');
  const llmContent = readFile('data_llm.ts');
  const mlContent = readFile('data_ml.ts');
  const asiContent = readFile('data_agentic_applications.ts');
  const astContent = readFile('data_agentic.ts');
  const saifContent = readFile('data_saif.ts');
  const mcpContent = readFile('data_mcp.ts');
  const dsgaiContent = readFile('data_genai_data_security.ts');

  const allValidThreatIds = new Set([
    ...[...llmContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mlContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...asiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...astContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...saifContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mcpContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...dsgaiContent.matchAll(/id:\s*["'](DSGAI\d{2})["']/g)].map(m => m[1])
  ]);

  const incidentKeys = [...incidentsContent.matchAll(/['"]([A-Za-z0-9_:\-]+)['"]\s*:\s*([A-Za-z0-9_]+)/g)].map(m => ({ id: m[1], varName: m[2] }));
  for (const { id } of incidentKeys) {
    assert.ok(allValidThreatIds.has(id), `Incidents catalog maps to unknown threat ID: "${id}"`);
  }

  // Verify all Top 10 framework threats are covered in the incident catalog
  const top10ThreatIds = [
    ...[...llmContent.matchAll(/id:\s*["'](LLM\d{2}:\d{4})["']/g)].map(m => m[1]),
    ...[...mlContent.matchAll(/id:\s*["'](ML\d{2}:\d{4})["']/g)].map(m => m[1]),
    ...[...asiContent.matchAll(/id:\s*["'](ASI\d{2})["']/g)].map(m => m[1]),
    ...[...astContent.matchAll(/id:\s*["'](AST\d{2})["']/g)].map(m => m[1]),
    ...[...mcpContent.matchAll(/id:\s*["'](MCP\d+:\d{4})["']/g)].map(m => m[1])
  ];

  const mappedIds = new Set(incidentKeys.map(k => k.id));
  for (const threatId of top10ThreatIds) {
    assert.ok(mappedIds.has(threatId), `Top 10 threat "${threatId}" must be mapped in incidents_catalog.ts`);
  }
});

test('Cross-Framework - GenAI Data Security Cross-References Validity', (t) => {
  const dsgaiContent = readFile('data_genai_data_security.ts');
  const llmContent = readFile('data_llm.ts');
  const mlContent = readFile('data_ml.ts');
  const asiContent = readFile('data_agentic_applications.ts');
  const astContent = readFile('data_agentic.ts');
  const saifContent = readFile('data_saif.ts');
  const mcpContent = readFile('data_mcp.ts');

  const allValidIds = new Set([
    ...[...llmContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mlContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...asiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...astContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...saifContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mcpContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...dsgaiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1])
  ]);

  const related = [...dsgaiContent.matchAll(/related: \[(.*?)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  const linked = [...readFile('data_genai_data_security_text.ts').matchAll(/#\/genai-data-security\/([\w-]+)\)/g)].map((m) => m[1]);
  assert.ok(related.length >= 30 && linked.length >= 20, `${related.length} related entries, ${linked.length} links in the text`);
  for (const id of [...related, ...linked]) assert.ok(allValidIds.has(id), `GenAI Data Security references unknown ID: "${id}"`);
});

test('Cross-Framework - All relatedRisks References Resolve to Valid Threat IDs', (t) => {
  const llmContent = readFile('data_llm.ts');
  const mlContent = readFile('data_ml.ts');
  const asiContent = readFile('data_agentic_applications.ts');
  const astContent = readFile('data_agentic.ts');
  const saifContent = readFile('data_saif.ts');
  const mcpContent = readFile('data_mcp.ts');
  const dsgaiContent = readFile('data_genai_data_security.ts');

  const allValidThreatIds = new Set([
    ...[...llmContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mlContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...asiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...astContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...saifContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...mcpContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]),
    ...[...dsgaiContent.matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1])
  ]);

  // Extract all relatedRisks blocks
  const datasets = [
    { name: 'data_agentic_applications.ts', content: asiContent },
    { name: 'data_agentic.ts', content: astContent },
    { name: 'data_llm.ts', content: llmContent },
    { name: 'data_mcp.ts', content: mcpContent }
  ];

  let verifiedRelatedCount = 0;
  for (const { name, content } of datasets) {
    const relatedRiskMatches = [...content.matchAll(/relatedRisks:\s*\[([\s\S]*?)\]/g)];
    for (const match of relatedRiskMatches) {
      const idMatches = [...match[1].matchAll(/id:\s*["']([^"']+)["']/g)].map(m => m[1]);
      for (const id of idMatches) {
        assert.ok(allValidThreatIds.has(id), `File ${name} references unknown relatedRisk ID: "${id}"`);
        verifiedRelatedCount++;
      }
    }
  }

  assert.ok(verifiedRelatedCount > 0, `Verified ${verifiedRelatedCount} relatedRisks across frameworks`);
  t.diagnostic(`Verified ${verifiedRelatedCount} relatedRisks cross-references against ${allValidThreatIds.size} threats`);
});

test('UI Navigation - Home shows the real test count', () => {
  const home = readFile('components/HomeView.tsx');
  assert.ok(home.includes('{TEST_DATA.length} practical tests'), 'Home must derive the test count from the data');
});
