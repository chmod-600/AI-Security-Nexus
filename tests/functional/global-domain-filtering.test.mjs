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

test('Global Domain Filtering - Type Definition', (t) => {
  const content = readFile('types.ts');
  assert.ok(content.includes('export type GlobalDomain'), 'types.ts must define GlobalDomain type');
  assert.ok(content.includes("'ALL'"), 'GlobalDomain must include ALL');
  assert.ok(content.includes("'LLM'"), 'GlobalDomain must include LLM');
  assert.ok(content.includes("'ML'"), 'GlobalDomain must include ML');
  assert.ok(content.includes("'AGENT'"), 'GlobalDomain must include AGENT');
  assert.ok(content.includes("'MCP'"), 'GlobalDomain must include MCP');
});

test('Global Domain Filtering - State & Prop Drilling in App.tsx', (t) => {
  const content = readFile('App.tsx');
  
  // State declaration
  assert.ok(
    content.includes('const [globalDomain, setGlobalDomain] = useState<GlobalDomain>(\'ALL\');') ||
    content.includes('const [globalDomain, setGlobalDomain] = useState<GlobalDomain>("ALL");'), 
    'App.tsx must declare globalDomain state'
  );

  // Prop drilling
  const propCount = (content.match(/globalDomain={globalDomain}/g) || []).length;
  // SectionNav + ThreatModelling + AuditChecklist + ToolsDirectory + IncidentsDirectory = 5
  assert.ok(propCount >= 5, 'App.tsx must pass globalDomain prop to at least 5 core child components');
  assert.ok(content.includes('onSelectDomain={setGlobalDomain}'), 'App.tsx must pass setGlobalDomain to SectionNav');
  
  // Data array filtering
  assert.ok(content.includes('testInDomain(t, globalDomain)'), 'App.tsx must filter the tests by system');
});

test('Global Domain Filtering - Section navigation UI', (t) => {
  const content = readFile('components/SiteHeader.tsx');
  
  assert.ok(content.includes('globalDomain: GlobalDomain'), 'SectionNavProps must include globalDomain');
  assert.ok(content.includes('onSelectDomain: (domain: GlobalDomain) => void'), 'SectionNavProps must include onSelectDomain');
  assert.ok(content.includes('<select'), 'SectionNav must render a select dropdown for domain filtering');
  assert.ok(content.includes('onChange={(e) => onSelectDomain'), 'SectionNav select must trigger onSelectDomain on change');
});

test('Global Domain Filtering - Multi-Domain Transition Data Integrity Simulation', (t) => {
  const testsContent = readFile('data_tests.ts');
  const agenticTestsContent = readFile('data_agentic.ts');
  const fullTestsContent = testsContent + '\n' + agenticTestsContent;

  const testIds = [...fullTestsContent.matchAll(/id:\s*['"](AITG-[A-Z]+-\d+|AGT-\d+)['"]/g)].map(m => m[1]);
  assert.ok(testIds.length >= 42, 'Must have at least 42 total test items');

  const llmTests = [...fullTestsContent.matchAll(/owaspTop10Ref:\s*['"]LLM\d{2}/g)];
  const mlTests = [...fullTestsContent.matchAll(/owaspMlTop10Ref:\s*['"]ML\d{2}/g)];
  const agentTests = [...fullTestsContent.matchAll(/owaspAgenticRef:\s*['"]AS[IT]\d{2}/g)];
  const mcpTests = [...fullTestsContent.matchAll(/owaspMcpTop10Ref:\s*['"]MCP\d+/g)];

  assert.ok(llmTests.length > 0, 'LLM domain must match tests');
  assert.ok(mlTests.length > 0, 'ML domain must match tests');
  assert.ok(agentTests.length > 0, 'AGENT domain must match tests');
  assert.ok(mcpTests.length > 0, 'MCP domain must match tests');
});
