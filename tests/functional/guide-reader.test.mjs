/**
 * Functional tests — the shared guide reader.
 *
 * Every page of the five guides is rendered with the real components, so these tests
 * fail if text from the source data is dropped, a link inside a guide leads nowhere, or
 * an address published before the reader existed stops working.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGuides, visibleText, squash } from '../helpers/guides.mjs';
import { linkTo, linksIn } from '../helpers/links.mjs';

const { guides, render, model, metrics, tools, parts, progress, mcpData, mcpMore, mcpFigures, redData, redText, redFigures, guideBlockText, dsData, dsText, dsFigures, bpData, bpFigures, neighbours, attackPaths, saaData, labLabels, figures, sanitizeChecklist, normalizeRiskId, filterRisks, ...bpText } = await loadGuides();
const all = Object.values(guides);
const html = new Map(all.map((g) => [g.route, new Map([null, ...model.pagesOf(g).map((p) => p.id)].map((id) => [id, render(g, id)]))]));
const textOf = (guide) => squash([...html.get(guide.route).values()].map(visibleText).join('\n'));

const assertAllRendered = (guide, data, name) => {
  const page = textOf(guide);
  const walk = (value, where) => {
    if (typeof value === 'string') {
      if (/^https?:/.test(value)) return;
      for (const line of value.split('\n')) assert.ok(page.includes(squash(line)), `${where} is not shown: "${line.slice(0, 90)}"`);
    } else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${where}[${i}]`));
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walk(v, `${where}.${k}`);
  };
  walk(data, name);
};
const without = (item, ...keys) => Object.fromEntries(Object.entries(item).filter(([k]) => !keys.includes(k)));

// ─── Nothing is lost ─────────────────────────────────────────────────────────

test('Guides - Secure MCP shows every control, checklist item, addition, credit and note', () => {
  const shown = textOf(guides.mcp);
  const has = (t, where) => assert.ok(shown.includes(squash(t)), `${where} does not show "${t.slice(0, 90)}"`);
  const plain = (t) => guideBlockText({ type: 'heading', text: t });
  for (const s of mcpData.SECURE_MCP_GUIDE_SECTIONS) {
    has(s.title, s.id);
    s.lead.split('\n').forEach((t) => has(t, s.id));
    for (const c of s.controls) {
      has(c.title, c.id);
      for (const b of c.blocks) {
        const texts = b.type === 'list' ? b.items.flatMap((i) => [i.label, i.text]) : [b.text];
        for (const t of texts.flatMap((x) => x.split('\n'))) has(plain(t), c.id);
      }
    }
  }
  assertAllRendered(guides.mcp, mcpData.SECURE_MCP_MINIMUM_BAR, 'checklist');
  assertAllRendered(guides.mcp, mcpData.SECURE_MCP_ACKNOWLEDGEMENTS, 'credits');
  for (const extra of Object.values(mcpMore.SECURE_MCP_PAGE_EXTRAS)) {
    assertAllRendered(guides.mcp, without(extra, 'summary', 'checks'), 'extras');
    for (const c of extra.checks) { has(plain(c.act), 'checks'); has(plain(c.expect), 'checks'); }
  }
  for (const [name, data] of [['examples', mcpMore.SECURE_MCP_EXAMPLES], ['updates', mcpMore.SECURE_MCP_UPDATES], ['notes', mcpMore.SECURE_MCP_EDITORIAL_NOTES]]) assertAllRendered(guides.mcp, Object.values(data), name);
  assertAllRendered(guides.mcp, mcpMore.SECURE_MCP_PROTOCOL_CHANGES.map((c) => without(c, 'section')), 'protocol');
  assert.doesNotMatch(squash([...html.get(guides.mcp.route).values()].map((m) => visibleText(m.replace(/<pre[^]*?<\/pre>/g, ''))).join(' ')), /\*\*|\]\((?:http|#)/, 'Inline marks must not show');
});

test('Guides - Secure MCP additions belong to a control, and every checklist item leads to one', () => {
  const sections = new Set(model.pagesOf(guides.mcp).flatMap((p) => p.sections.map((s) => s.id)));
  const { SECURE_MCP_UPDATES: updates, SECURE_MCP_EXAMPLES: examples, SECURE_MCP_RISK_MAP: risks, SECURE_MCP_BAR_SECTIONS: bar } = mcpMore;
  for (const id of [...Object.keys(mcpFigures), ...Object.keys(updates), ...Object.keys(examples), ...bar.flat(), ...risks.flatMap((r) => [r.risk, ...r.controls]), ...mcpMore.SECURE_MCP_PROTOCOL_CHANGES.map((c) => c.section)]) assert.ok(sections.has(id), id);
  assert.deepEqual(bar.map((g) => g.length), mcpData.SECURE_MCP_MINIMUM_BAR.map((g) => g.items.length));
  assert.deepEqual(risks.map((r) => r.risk), mcpData.SECURE_MCP_GUIDE_SECTIONS.find((s) => s.id === 'current-vulnerability-landscape').controls.map((c) => c.id));
  const shown = textOf(guides.mcp);
  for (const { caption } of Object.values(mcpFigures)) assert.equal(shown.split(squash(`${caption} Diagram by AI Security Nexus.`)).length, 2, caption);
  for (const [page, extra] of Object.entries(mcpMore.SECURE_MCP_PAGE_EXTRAS)) {
    assert.ok(extra.checks.length >= 4, page);
    for (const id of extra.related) if (id.startsWith('SAA-')) assert.ok(model.findTarget(guides.saa, id), id);
  }
});

test('Guides - Red Teaming shows every section, reference, case, credit and note', () => {
  const page = textOf(guides.redTeaming);
  for (const s of redText.RED_TEAMING_SECTIONS) {
    assert.ok(page.includes(squash(s.title)), s.title);
    for (const b of s.blocks) {
      const strings = [];
      const walk = (v, k) => {
        if (k === 'type' || k === 'marks' || k === 'childMarks' || k === 'figure') return;
        if (typeof v === 'string') strings.push(...v.split('\n'));
        else if (v && typeof v === 'object') for (const [key, x] of Object.entries(v)) walk(x, key);
      };
      walk(b);
      for (const t of strings) assert.ok(page.includes(squash(guideBlockText({ type: 'heading', text: t }))), `${s.id} does not show "${t.slice(0, 90)}"`);
    }
  }
  for (const group of Object.values(redData.RED_TEAMING_GROUPS)) assert.ok(page.includes(squash(group)), group);
  assertAllRendered(guides.redTeaming, redText.RED_TEAMING_REFERENCES.map((r) => r.text), 'references');
  assertAllRendered(guides.redTeaming, redText.RED_TEAMING_CONTRIBUTORS, 'contributors');
  assertAllRendered(guides.redTeaming, redText.RED_TEAMING_SUPPORTERS, 'supporters');
  assertAllRendered(guides.redTeaming, redData.RED_TEAMING_GLOSSARY, 'glossary');
  assertAllRendered(guides.redTeaming, redData.RED_TEAMING_CASES.map((c) => without(c, 'id', 'cvss', 'section')), 'cases');
  assertAllRendered(guides.redTeaming, redData.RED_TEAMING_EDITORIAL_NOTES, 'notes');
});

test('Guides - Red Teaming puts every section on exactly one page, in the order of the source', () => {
  const placed = redData.RED_TEAMING_CHAPTERS.flatMap((c) => c.pages.flatMap((p) => p.sections));
  assert.deepEqual([...placed, 'glossary', 'worked-examples'], redText.RED_TEAMING_SECTIONS.map((s) => s.id));
});

test('Guides - Red Teaming links each citation to its numbered reference', () => {
  const numbers = redText.RED_TEAMING_REFERENCES.map((r) => r.n);
  assert.deepEqual(numbers, Array.from({ length: 123 }, (_, i) => i + 1));
  const cited = new Set();
  for (const markup of html.get(guides.redTeaming.route).values()) for (const l of linksIn(markup)) if (/^REF-\d+$/.test(l.anchor ?? '')) cited.add(l.anchor);
  assert.ok(cited.size > 90, `${cited.size} references are cited`);
  assert.doesNotMatch(textOf(guides.redTeaming), /\*\*|\]\(http/, 'Inline marks must not show');
});

test('Guides - Red Teaming draws every diagram once and says where it comes from', () => {
  const placed = redText.RED_TEAMING_SECTIONS.flatMap((s) => s.blocks).filter((b) => b.type === 'figure').map((b) => b.figure);
  assert.deepEqual([...placed].sort(), Object.keys(redFigures).sort());
  const page = textOf(guides.redTeaming);
  for (const id of placed) {
    const { caption, redrawn } = redFigures[id];
    assert.ok(page.includes(squash(`${caption} ${redrawn ? 'Redrawn from the manual.' : 'Diagram by AI Security Nexus.'}`)), id);
  }
});

test('Guides - Data Security shows every section, risk, control, update, credit and note', () => {
  const shown = textOf(guides.dataSecurity);
  const has = (t, where) => assert.ok(shown.includes(squash(t)), `${where} does not show "${t.slice(0, 90)}"`);
  const blocks = (list, where) => list.forEach((b) => has(guideBlockText(b).replace(/\n/g, ' '), where));
  const strings = (list, where) => {
    for (const b of list) {
      if (b.type === 'list') for (const item of b.items) { if (item.label) has(item.label, where); blocks([{ type: 'p', text: item.text }], where); }
      else { if (b.label) has(b.label, where); blocks([{ type: 'p', text: b.text }], where); }
    }
  };
  for (const s of dsText.DATA_SECURITY_SECTIONS) { has(s.title, s.id); strings(s.blocks, s.id); }
  assert.deepEqual(dsText.DATA_SECURITY_RISK_TEXTS.map((r) => [r.id, r.title]), dsData.GENAI_DATA_SECURITY_RISKS.map((r) => [r.id, r.title]));
  assert.equal(dsText.DATA_SECURITY_RISK_TEXTS.length, 21);
  for (const r of dsText.DATA_SECURITY_RISK_TEXTS) {
    for (const key of ['intro', 'attack', 'capabilities', 'scenario', 'impact', 'mitigations', 'regulatory', 'cases', 'references']) strings(r[key] ?? [], `${r.id} ${key}`);
    assert.deepEqual(r.tiers.map((t) => `${t.tier} ${t.label}`), ['1 Foundational', '2 Hardening', '3 Advanced'], r.id);
    for (const t of r.tiers) for (const c of t.items) { strings([{ type: 'p', label: c.label, text: c.text }], r.id); assert.ok(['Buy', 'Build', 'Buy and Build'].includes(c.scope)); }
  }
  assert.equal(dsText.DATA_SECURITY_RISK_TEXTS.flatMap((r) => r.tiers.flatMap((t) => t.items)).length, 208);
  assert.deepEqual(dsData.GENAI_DSPM_CAPABILITIES.map((c) => c.id), dsText.DATA_SECURITY_SECTIONS.map((s) => s.id).filter((id) => /^ai-dspm-\d/.test(id)));
  assertAllRendered(guides.dataSecurity, dsData.GENAI_DATA_SECURITY_ACKNOWLEDGEMENTS, 'credits');
  assertAllRendered(guides.dataSecurity, dsData.GENAI_DATA_SECURITY_EDITORIAL_NOTES, 'notes');
  assertAllRendered(guides.dataSecurity, Object.values(dsData.GENAI_DATA_SECURITY_UPDATES), 'updates');
  assert.doesNotMatch(shown, /\*\*|\]\((?:http|#)|utm_source/, 'Inline marks and tracking codes must not show');
});

test('Guides - Data Security gives each risk two pages, an example attack and one group', () => {
  const pages = model.pagesOf(guides.dataSecurity).map((p) => p.id);
  assert.deepEqual(pages.filter((id) => /^DSGAI/.test(id)), dsData.GENAI_DATA_SECURITY_RISKS.flatMap((r) => [r.id, `${r.id}-mitigations`]));
  assert.deepEqual([...new Set(dsData.GENAI_DATA_SECURITY_RISKS.map((r) => r.theme))], dsData.GENAI_DATA_SECURITY_GROUPS.map((g) => g.title));
  for (const r of dsData.GENAI_DATA_SECURITY_RISKS) {
    const page = squash(visibleText(html.get(guides.dataSecurity.route).get(r.id)));
    for (const t of [attackPaths[r.id].gist, attackPaths[r.id].stop, ...attackPaths[r.id].steps.map((s) => s.text)]) assert.ok(page.includes(squash(t)), `${r.id}: ${t}`);
  }
});

test('Guides - Data Security sends old cross-references to the right entry', () => {
  const cross = [['ai-dspm-05', 'DSGAI04', 'DSGAI02 and DSGAI07'], ['DSGAI04-mitigations', 'DSGAI21', 'DSGAI26'], ['DSGAI13', 'DSGAI18', 'DSGAI04'], ['DSGAI18-mitigations', 'DSGAI13', 'DSGAI05'], ['DSGAI21-mitigations', 'DSGAI10', 'DSGAI13']];
  for (const [page, to, printed] of cross) {
    const markup = html.get(guides.dataSecurity.route).get(page);
    assert.match(markup, new RegExp(`${linkTo(`#/genai-data-security/${to}`)}[^>]*>${to}</a>,? \\(?printed as ${printed}`), page);
  }
});

test('Guides - Data Security draws every diagram once and says who drew it', () => {
  const shown = textOf(guides.dataSecurity);
  const sections = new Set(model.pagesOf(guides.dataSecurity).flatMap((p) => p.sections.map((s) => s.id)));
  for (const id of [...Object.keys(dsFigures), ...Object.keys(dsData.GENAI_DATA_SECURITY_UPDATES)]) assert.ok(sections.has(id), id);
  for (const { caption } of Object.values(dsFigures)) assert.equal(shown.split(squash(`${caption} Diagram by AI Security Nexus.`)).length, 2, caption);
});

const bpPatterns = [2, 3, 4].flatMap((n) => bpText[`BEST_PRACTICES_PATTERNS_${n}`]);
test('Guides - Best Practices shows every section, pattern, table, footnote, addition, credit and note', () => {
  const page = textOf(guides.bestPractices);
  const has = (text, where) => { for (const line of text.split('\n')) assert.ok(page.includes(squash(guideBlockText({ type: 'heading', text: line }))), `${where} is not shown: "${line.slice(0, 90)}"`); };
  const showBlocks = (blocks, id) => {
    for (const b of blocks) {
      if (b.type === 'p') { has(b.label ?? '', id); has(b.text, id); }
      else if (b.type === 'heading') has(b.text, id);
      else if (b.type === 'list') for (const i of b.items) { has(i.label ?? '', id); has(i.text, id); }
      else if (b.type === 'notes') for (const i of b.items) has(`[${i.n}] ${i.text}`, id);
      else for (const cell of [...b.headers.slice(1), ...b.rows.flat()]) has(cell, id);
    }
  };
  const sections = [1, 2, 3, 4].flatMap((n) => bpText[`BEST_PRACTICES_SECTIONS_${n}`]);
  assert.equal(sections.length, 79);
  for (const s of sections) if (s.blocks.length > 0) { has(s.title, s.id); showBlocks(s.blocks, s.id); }
  for (const p of bpPatterns) { has(p.title, p.id); for (const part of p.parts) showBlocks(part.blocks, p.id); }
  for (const [name, data] of [['notes', bpData.PATTERN_NOTES], ['updates', bpData.BEST_PRACTICES_UPDATES], ['credits', bpData.BEST_PRACTICES_ACKNOWLEDGEMENTS], ['editorial', bpData.BEST_PRACTICES_EDITORIAL_NOTES]]) assertAllRendered(guides.bestPractices, data, name);
  assert.doesNotMatch(page, /\*\*|\]\((?:http|#)|[\x01\x02]/, 'Inline marks must not show');
});

test('Guides - Best Practices gives the 48 patterns the same page, an example and a place on the map', () => {
  assert.equal(bpPatterns.length, 48);
  assert.deepEqual(Object.keys(bpData.PATTERN_NOTES).sort(), bpPatterns.map((p) => p.id).sort());
  for (const p of bpPatterns) {
    const base = p.chapter === 4 ? ['Base pattern adapted'] : [];
    assert.deepEqual(p.parts.map((x) => x.title), ['Intent', 'Problem', ...base, 'Forces', 'Implementation', 'Tradeoffs'], p.id);
    const tiers = p.parts.find((x) => x.title === 'Implementation').blocks.filter((b) => b.type === 'heading').map((b) => b.text.slice(0, 6));
    assert.deepEqual(tiers, ['Tier 1', 'Tier 2', 'Tier 3'], p.id);
    const near = neighbours(p.chapter, p.number);
    assert.ok(near.before.length + near.after.length + near.support.length > 0, `${p.id} is not connected on the map`);
  }
  for (const [chapter, map] of Object.entries(bpData.PATTERN_MAPS)) {
    const numbers = bpPatterns.filter((p) => p.chapter === Number(chapter)).map((p) => p.number);
    assert.deepEqual(map.nodes.map((n) => n.n).sort((a, b) => a - b), numbers, `map ${chapter}`);
    for (const e of map.edges) assert.ok(numbers.includes(e.from) && numbers.includes(e.to), `map ${chapter}: ${e.from}-${e.to}`);
    assertAllRendered(guides.bestPractices, map.nodes.map((n) => [n.points, n.motto ?? '']), `map ${chapter}`);
    assertAllRendered(guides.bestPractices, map.outcomes, `outcomes ${chapter}`);
  }
});

test('Guides - Best Practices draws every diagram once, and every addition has a section', () => {
  const page = textOf(guides.bestPractices);
  const ids = new Set(model.pagesOf(guides.bestPractices).flatMap((p) => p.sections.map((s) => s.id)));
  for (const [id, { caption }] of Object.entries(bpFigures)) {
    assert.ok(ids.has(id), id);
    assert.equal(page.split(squash(`${caption} Diagram by AI Security Nexus.`)).length, 2, caption);
  }
  for (const id of Object.keys(bpData.BEST_PRACTICES_UPDATES)) assert.ok(ids.has(id), id);
});

test('Guides - Securing Agentic Applications shows every section, lab and editorial note', () => {
  const page = textOf(guides.saa);
  for (const s of saaData.SAA_ALL_SECTIONS) {
    assertAllRendered(guides.saa, [s.title, s.summary, s.purpose ?? '', s.threats ?? []], s.id);
    for (const block of s.blocks) {
      if (block.type === 'widget' || block.type === 'figure') continue;
      const { type, tone, ...content } = block;
      const visible = JSON.parse(JSON.stringify(content), (k, v) => (k === 'url' ? undefined : typeof v === 'string' ? v.replace(/^https?:\/\//, '') : v));
      if (type === 'links') visible.items = visible.items.map((l) => l.label);
      assertAllRendered(guides.saa, visible, s.id);
    }
  }
  assertAllRendered(guides.saa, saaData.SAA_EDITORIAL_NOTES, 'notes');
  const labs = saaData.SAA_ALL_SECTIONS.flatMap((s) => s.blocks).filter((b) => b.type === 'widget');
  assert.equal(labs.length, 15);
  for (const b of labs) assert.ok(page.includes(squash(labLabels[b.widget])), `Lab ${b.widget} must be on a page`);
});

// The end of every sentence of each published PDF, by section, without the slips listed in the editorial notes.
for (const [guide, fixture, least] of [[guides.saa, 'securing-agentic-source.json', 1700], [guides.redTeaming, 'red-teaming-source.json', 2800], [guides.dataSecurity, 'genai-data-security-source.json', 1500], [guides.mcp, 'secure-mcp-source.json', 180], [guides.bestPractices, 'best-practices-source.json', 2700]]) {
  test(`Guides - ${guide.title} keeps every sentence of the source document`, () => {
    const source = JSON.parse(readFileSync(new URL(`../fixtures/${fixture}`, import.meta.url), 'utf8'));
    const letters = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const page = letters([...html.get(guide.route).values()].map(visibleText).join('\n'));
    const endings = Object.entries(source).flatMap(([section, list]) => list.map((ending) => [section, ending]));
    const lost = endings.filter(([, ending]) => !page.includes(letters(ending)));
    assert.deepEqual(lost, []);
    assert.ok(endings.length > least);
  });
}

test('Guides - Securing Agentic Applications draws every diagram once and says who drew it', () => {
  const placed = saaData.SAA_ALL_SECTIONS.flatMap((s) => s.blocks).filter((b) => b.type === 'figure').map((b) => b.figure);
  assert.deepEqual([...placed].sort(), Object.keys(figures).sort());
  const page = textOf(guides.saa);
  for (const id of placed) assert.ok(page.includes(squash(`${figures[id].caption} Diagram by AI Security Nexus.`)), id);
});

test('Guides - Securing Agentic Applications links the resources the source only names', () => {
  const items = [];
  const walk = (list) => list.forEach((i) => { items.push(i); walk(i.children ?? []); });
  for (const s of saaData.SAA_ALL_SECTIONS) for (const b of s.blocks) if (b.type === 'list') walk(b.items);
  const resources = items.flatMap((i) => i.resource ?? []);
  assert.ok(resources.length >= 40);
  assert.deepEqual(resources.filter((r) => !r.url).map((r) => r.label).sort(), ['Cloud Security Alliance – Security Logging Guidelines', 'NSA Network Segmentation Guide']);
  const markup = [...html.get(guides.saa.route).values()].join('');
  for (const { url } of resources) if (url) assert.ok(markup.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`), url);
});

// ─── Addresses ───────────────────────────────────────────────────────────────

test('Guides - ids are unique and each opens the page that holds it', () => {
  for (const g of all) {
    const seen = new Set();
    for (const page of model.pagesOf(g)) {
      for (const s of page.sections) {
        for (const id of [s.id, ...(s.anchors ?? [])]) {
          assert.ok(!seen.has(id.toLowerCase()), `${g.route}: duplicate id ${id}`);
          seen.add(id.toLowerCase());
          assert.ok(id.length <= 64, `${id} is too long to be stored as read progress`);
          const target = model.findTarget(g, id.toLowerCase());
          assert.equal(target?.page, page, `${id} opens the wrong page`);
          assert.ok(html.get(g.route).get(page.id).includes(`id="${id}"`), `${id} has no element to scroll to`);
        }
      }
    }
  }
});

test('Guides - ids published before the reader still resolve', () => {
  const opens = (g, id) => model.findTarget(g, id)?.page.id;
  for (const s of saaData.SAA_ALL_SECTIONS) assert.ok(opens(guides.saa, s.id), s.id);
  for (const c of saaData.SAA_CHAPTERS) assert.equal(opens(guides.saa, c.id), c.sections[0].id);
  for (const s of mcpData.SECURE_MCP_GUIDE_SECTIONS) assert.equal(opens(guides.mcp, s.id), s.id);
  for (const id of ['tool-poisoning', 'dynamic-tool-instability-rug-pulls', 'code-injection-unsafe-execution', 'credential-leakage-token-misuse', 'excessive-permissions', 'insufficient-isolation-session-identity-compute']) assert.equal(opens(guides.mcp, id), 'current-vulnerability-landscape');
  for (const id of ['local-vs-remote-connections', 'enforce-trusted-connections-and-authentication-for-mcp-clients', 'isolate-users-and-sessions']) assert.equal(opens(guides.mcp, id), 'secure-mcp-architecture');
  const routes = ['server-architecture', 'client-transport-security', 'authorization-boundaries', 'tool-execution-safety', 'data-privacy-context-hygiene', 'audit-logging-monitoring', 'supply-chain-dependency-security', 'testing-verification', 'deployment-infrastructure-hardening', 'incident-response-preparedness'];
  assert.equal(routes.length, 10);
  for (const id of routes) assert.ok(opens(guides.mcp, id), `${id} is a published address`);
  assert.equal(opens(guides.mcp, 'minimum-bar'), 'minimum-bar');
  for (const [section, former] of Object.entries(redData.RED_TEAMING_FORMER_IDS)) {
    const page = model.pagesOf(guides.redTeaming).find((p) => p.sections.some((x) => x.id === section));
    for (const id of former) assert.equal(model.findTarget(guides.redTeaming, id)?.page, page, `${id} must open ${section}`);
  }
  for (const [id, page] of [['DOM-05', 'phase-4-exploitation-impact'], ['EXFIL-03', 'phase-5-persistence-escalation'], ['RP-10', 'RTM-2.1.7'], ['phase-1-planning-scoping', 'phase-1-planning-scoping'], ['rtm-7.5', 'RTM-7.5'], ['before-you-start', 'introduction'], ['CASE-01', 'cases'], ['REF-1', 'references']]) assert.equal(opens(guides.redTeaming, id), page);
  for (const id of ['genai-data-security-context', 'genai-data-security-context-1', 'genai-data-security-context-2', 'risk-navigator', 'ai-dspm', 'dspm-framework', 'ai-dspm-extend', 'ai-dspm-genai', 'credits',
    ...dsData.GENAI_DATA_SECURITY_RISKS.flatMap((r) => ['', '-attack', '-scenario', '-impact', '-controls', '-sources'].map((k) => r.id + k))]) assert.ok(opens(guides.dataSecurity, id), id);
  for (const c of dsData.GENAI_DSPM_CAPABILITIES) assert.ok(opens(guides.dataSecurity, c.id), c.id);
  for (const id of ['DSGAI01', 'dsgai1', 'DSGAI-01', ' dsgai01 ']) assert.equal(opens(guides.dataSecurity, normalizeRiskId(id)), 'DSGAI01');
  assert.equal(model.findTarget(guides.mcp, '__proto__'), null, 'An unknown id falls back to the overview');
});

test('Guides - every link inside a guide leads to a page of that guide', () => {
  const byRoute = new Map(all.map((g) => [g.route, g]));
  let checked = 0;
  for (const pages of html.values()) {
    for (const markup of pages.values()) {
      for (const { href, view, id, anchor } of linksIn(markup)) {
        assert.notEqual(view, 'not-found', href);
        const guide = byRoute.get(view);
        if (!guide || !id) continue;
        checked++;
        const target = model.findTarget(guide, anchor ?? id);
        assert.ok(target, `${href} leads nowhere`);
        assert.equal(target.page.id, id, `${href} points inside another page`);
      }
    }
  }
  assert.ok(checked > 1000);
});

test('Guides - reading in order visits every page once', () => {
  for (const g of all) {
    const pages = model.pagesOf(g);
    pages.forEach((p, i) => {
      const nav = html.get(g.route).get(p.id).split('aria-label="Previous and next page"')[1];
      const hrefs = linksIn(nav).filter((l) => l.view === g.route && l.id).map((l) => l.id);
      assert.deepEqual(hrefs, [pages[i - 1]?.id, pages[i + 1]?.id].filter(Boolean), p.id);
    });
  }
});

// ─── Page structure ──────────────────────────────────────────────────────────

test('Guides - each page has one h1, a named contents list, safe links and its source', () => {
  for (const g of all) {
    for (const [id, markup] of html.get(g.route)) {
      const where = `${g.route}/${id ?? 'overview'}`;
      assert.equal(markup.match(/<h1/g)?.length, 1, `${where} needs exactly one h1`);
      assert.ok(markup.includes(`href="${g.sourceUrl}"`), `${where} must link the original`);
      assert.ok(markup.includes(`href="${g.license.url}"`), `${where} must link the license`);
      if (id) assert.ok(markup.includes('aria-label="Guide contents"') && markup.includes('aria-current="page"'), `${where} must show where you are`);
      for (const [tag] of markup.matchAll(/<a [^>]*href="https?:[^>]*>/g)) assert.ok(tag.includes('target="_blank"') && tag.includes('rel="noopener noreferrer"'), tag);
      for (const [tag] of markup.matchAll(/<button [^>]*>/g)) assert.ok(tag.includes('type="button"'), tag);
    }
  }
});

test('Guides - no page grows back into an endless scroll', () => {
  for (const g of all) {
    for (const [id, markup] of html.get(g.route)) {
      const words = visibleText(markup).split(/\s+/).length;
      assert.ok(words < 2100, `${g.route}/${id} has ${words} words: split it`);
    }
  }
});

// ─── Search, progress, tools ─────────────────────────────────────────────────

test('Guides - search needs every word, puts titles first and quotes the match', () => {
  const hits = model.searchGuide(guides.saa, 'rug-pull');
  assert.ok(hits.some((h) => h.section.id === 'SAA-6.4.3'));
  assert.ok(model.searchGuide(guides.redTeaming, 'echoleak').some((h) => h.page.id === 'cases'));
  assert.equal(model.searchGuide(guides.dataSecurity, 'human-in-the-loop labeler')[0].page.id, 'DSGAI19');
  assert.equal(model.searchGuide(guides.mcp, 'zzzz oauth').length, 0);
  assert.equal(model.searchGuide(guides.mcp, 'a').length, 0);
  assert.doesNotThrow(() => model.searchGuide(guides.mcp, '(.*[\\'));
  for (const h of model.searchGuide(guides.mcp, 'token')) assert.ok(h.snippet.length > 0 && h.snippet.length < 200);
});

test('Guides - read progress keeps ids of every guide and drops anything else', () => {
  for (const g of all) {
    const ids = model.pagesOf(g).flatMap((p) => p.sections.map((s) => s.id));
    assert.deepEqual(progress.sanitizeReadProgress([...ids, '__proto__', 'nope'], new Set(ids)), ids);
  }
});

test('Secure MCP - checklist keeps known ticks and rejects poisoned storage', () => {
  const item = mcpData.SECURE_MCP_MINIMUM_BAR[0].items[0];
  assert.deepEqual(sanitizeChecklist({ [item]: true }), { [item]: true });
  assert.deepEqual(sanitizeChecklist(JSON.parse('{"__proto__": true, "constructor": true, "unknown": true}')), {});
  assert.deepEqual(sanitizeChecklist({ [item]: 'yes' }), {});
  assert.deepEqual(sanitizeChecklist(['x']), {});
  const now = 'Structured (JSON) tool invocation is required.';
  assert.deepEqual(sanitizeChecklist({ 'Structured JSON tool invocation is required.': true }), { [now]: true }, 'A tick saved before the wording was corrected is kept');
});

test('Data Security - group and tier filters combine', () => {
  assert.equal(filterRisks('All', null).length, 21);
  for (const theme of new Set(dsData.GENAI_DATA_SECURITY_RISKS.map((r) => r.theme))) {
    for (const tier of [1, 2, 3]) {
      const rows = filterRisks(theme, tier);
      assert.ok(rows.length > 0);
      for (const { risk, groups } of rows) {
        assert.equal(risk.theme, theme);
        assert.ok(groups.length > 0 && groups.every((m) => m.tier === tier), `${risk.id} tier ${tier}`);
      }
    }
  }
});

test('Red Teaming - confusion matrix and rule of three compute the manual\'s formulas', () => {
  const m = metrics.confusionMetrics({ tp: 85, fn: 15, fp: 4, tn: 96 });
  assert.equal(m.asr.toFixed(1), '15.0');
  assert.equal(m.recall.toFixed(1), '85.0');
  assert.equal(m.fpr.toFixed(1), '4.0');
  assert.equal(m.precision.toFixed(1), '95.5');
  assert.equal(m.accuracy.toFixed(1), '90.5');
  assert.deepEqual(metrics.confusionMetrics({ tp: 0, fn: 0, fp: 0, tn: 0 }), { asr: 0, recall: 0, fpr: 0, precision: 0, accuracy: 0 });
  assert.equal(metrics.trialsForBound(0.01), 300);
  for (let i = 1; i <= 50; i++) assert.equal(metrics.trialsForBound(i * 0.001), Math.ceil(3000 / i), `${i / 10}%`);
});

test('Red Teaming - report templates carry the case details', () => {
  for (const make of [tools.redArtifact, tools.blueArtifact]) {
    const text = make('CASE-7', 'Support bot', 'Tool misuse');
    for (const part of ['CASE-7', 'Support bot', 'Tool misuse']) assert.ok(text.includes(part));
  }
});

test('Guides - list items split a short lead only', () => {
  assert.deepEqual(parts.splitLead('Isolate boundaries: enforce per-tenant controls'), { lead: 'Isolate boundaries', detail: 'enforce per-tenant controls' });
  assert.equal(parts.splitLead('No lead here').lead, '');
  assert.equal(parts.splitLead(`${'x'.repeat(80)}: y`).lead, '');
});
