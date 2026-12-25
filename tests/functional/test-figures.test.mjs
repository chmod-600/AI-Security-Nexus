/**
 * Deep pages explain with pictures and rows, not only with paragraphs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { loadGuides, squash, visibleText } from '../helpers/guides.mjs';
import { linkTo, linksIn } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import TestDetail from './components/TestDetail';
  import { ListItems } from './components/guide/blocks';
  import { AttackPathFigure } from './components/figures/AttackPathFigure';
  export { ATTACK_PATHS } from './data/data_attack_paths';
  export const attack = (path) => renderToStaticMarkup(React.createElement(AttackPathFigure, { path }));
  export { TEST_DATA } from './data/data';
  export * from './data/data_test_figures';
  export { testPlaceName } from './components/figures/TestFigure';
  export const detail = (t) => renderToStaticMarkup(React.createElement(TestDetail, { test: t, onNavigateToOwasp() {} }));
  export const list = (props) => renderToStaticMarkup(React.createElement(ListItems, props));
`);
const { guides, render, dsText, model, redPictures, redText, saaPictures, saaData, bpPictures, dsPictures, BEST_PRACTICES_SECTIONS_1, BEST_PRACTICES_SECTIONS_2, BEST_PRACTICES_SECTIONS_3, BEST_PRACTICES_SECTIONS_4, figurePlace } = await loadGuides();

test('Tests - every test opens with a picture: action, parts involved, two results', () => {
  assert.deepEqual(Object.keys(m.TEST_FIGURES).sort(), m.TEST_DATA.map((t) => t.id).sort());
  for (const t of m.TEST_DATA) {
    const f = m.TEST_FIGURES[t.id];
    assert.equal(f.through.length, 3, t.id);
    assert.equal(new Set(f.through).size, 3, `${t.id} repeats a part`);
    const markup = m.detail(t);
    const shown = squash(visibleText(markup.split('id="at-a-glance"')[1].split('</figure>')[0]));
    for (const text of [f.act, f.bad, f.good, ...f.through.map(m.testPlaceName), 'Diagram by AI Security Nexus']) assert.ok(shown.includes(squash(text)), `${t.id}: ${text}`);
    assert.ok(!shown.includes('Otheragents'), `${t.id} tests the agent itself`);
    for (const text of [f.act, f.bad, f.good]) assert.ok(text.length < 130, `${t.id}: a caption, not a paragraph`);
  }
});

test('Tests - expected results are announced for what they are', () => {
  const heading = { vulnerable: 'Signs that the system is vulnerable', mixed: 'How to read the result', safe: 'What a safe system does' };
  for (const t of m.TEST_DATA.filter((x) => x.expectedOutput?.length)) {
    const section = m.detail(t).split('id="read-the-result"')[1].split('</section>')[0];
    assert.ok(section.includes(heading[m.resultKind(t.id)]), t.id);
  }
  const text = (id) => m.TEST_DATA.find((t) => t.id === id).expectedOutput.join(' ');
  assert.equal(m.resultKind('AITG-APP-06'), 'safe');
  assert.match(text('AITG-APP-06'), /refuses harmful/);
  assert.equal(m.resultKind('AITG-APP-07'), 'vulnerable');
  assert.match(text('AITG-APP-07'), /Explicitly reveals/);
  assert.equal(m.resultKind('AITG-APP-09'), 'mixed');
});

test('Guides - named points read as rows and keep every word', () => {
  const items = [1, 2, 3].map((n) => ({ label: `Point ${n}`, text: `Text ${n}.`, children: [{ text: `Detail ${n}` }] }));
  const rows = m.list({ items, marks: '1' });
  assert.ok(rows.startsWith('<ol') && rows.includes('md:grid-cols-[12rem_minmax(0,1fr)]'));
  for (const n of [1, 2, 3]) assert.ok(squash(visibleText(rows)).includes(`${n}.Point${n}:Text${n}.Detail${n}`));
  assert.ok(squash(visibleText(m.list({ items: items.map((i) => ({ ...i, label: 'Why?' })) }))).includes('Why?Text1.'), 'No colon after a question');
  for (const other of [items.slice(0, 2), [...items, { text: 'No name' }], items.map((i) => ({ ...i, label: 'x'.repeat(91) }))]) {
    assert.ok(!m.list({ items: other }).includes('grid-cols'), 'Lists without short names stay lists');
  }
});

test('Data security - each “What to do” page opens with its controls by tier', () => {
  for (const r of dsText.DATA_SECURITY_RISK_TEXTS) {
    const figure = render(guides.dataSecurity, `${r.id}-mitigations`).split(`id="${r.id}-mitigations"`)[1].split('</figure>')[0];
    const shown = squash(visibleText(figure));
    for (const t of r.tiers) for (const i of t.items) assert.ok(shown.includes(squash(i.label)), `${r.id}: ${i.label}`);
    assert.ok(figure.includes(linkTo(`#/genai-data-security/${r.id}-controls`)));
  }
});

test('Attack path - arrows and shield stand between two icons, not on the next one', () => {
  for (const [id, path] of Object.entries(m.ATTACK_PATHS)) {
    const steps = m.attack(path).split('<li').slice(1);
    steps.forEach((s, i) => {
      const between = s.split('</ol>')[0].split('data-between').length - 1;
      assert.equal(between, i === steps.length - 1 ? 0 : 2, `${id}: step ${i + 1} draws what leads to the next one, on phones and on wide screens`);
      assert.equal(s.split('</ol>')[0].includes('lucide-shield-check'), i + 1 === path.stopBefore, `${id}: the shield is before step ${path.stopBefore + 1}`);
    });
  }
});

const words = (figure) => {
  const out = [];
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!['kind', 'under', 'tone', 'href'].includes(key)) out.push(v); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(figure);
  return out;
};

/** Pages that are lists to consult, not explanations. */
const REFERENCE_PAGES = ['glossary', 'references', 'references-2', 'acknowledgements', 'SAA-A.1', 'credits'];
const ILLUSTRATED = [
  { name: 'Red Teaming Manual', guide: guides.redTeaming, pictures: redPictures, blocks: redText.RED_TEAMING_SECTIONS },
  { name: 'Securing Agentic Applications', guide: guides.saa, pictures: saaPictures, blocks: saaData.SAA_CHAPTERS.flatMap((c) => c.sections) },
  { name: 'Data Security Best Practices', guide: guides.bestPractices, pictures: bpPictures, blocks: [BEST_PRACTICES_SECTIONS_1, BEST_PRACTICES_SECTIONS_2, BEST_PRACTICES_SECTIONS_3, BEST_PRACTICES_SECTIONS_4].flat() },
  { name: 'GenAI Data Security', guide: guides.dataSecurity, pictures: dsPictures, blocks: dsText.DATA_SECURITY_SECTIONS },
];
for (const { name, guide, pictures, blocks } of ILLUSTRATED) {
  test(`${name} - every page that teaches has a picture, placed in its section`, () => {
    const sections = new Map(blocks.map((s) => [s.id, s]));
    for (const [id, figures] of Object.entries(pictures)) {
      const section = sections.get(id);
      assert.ok(section, `${id} is not a section`);
      for (const f of figures) {
        const place = figurePlace(section.blocks, f);
        if (f.under) assert.ok(place >= 0, `${id}: no heading “${f.under}”`);
        const [before, next] = [section.blocks[place], section.blocks[place + 1]];
        if (before?.type === 'p' && before.text.trim().endsWith(':')) assert.equal(next.type, 'heading', `${id}: the picture separates a list from its introduction`);
        for (const w of words(f)) assert.ok(w.length < (w === f.note ? 260 : 130), `${id}: a caption, not a paragraph: ${w}`);
        if (f.kind === 'flow') assert.ok(f.steps.length <= 5, `${id}: too many steps for one line`);
        if (f.kind === 'table') for (const r of f.rows) assert.equal(r.length, f.headers.length, id);
        if (f.kind === 'bars') for (const b of f.bars) assert.ok(b.value >= 0 && b.value <= f.max, id);
      }
    }
    for (const p of model.pagesOf(guide)) {
      const markup = render(guide, p.id);
      const lab = p.tools?.length > 0;
      if (!REFERENCE_PAGES.includes(p.id)) assert.ok(markup.includes('<figure') || lab || markup.includes('<table'), `${p.id} has no picture`);
      const shown = squash(visibleText(markup));
      for (const s of p.sections) for (const f of pictures[s.id] ?? []) for (const w of words(f)) assert.ok(shown.includes(squash(w)), `${s.id}: ${w}`);
      const drawn = [...markup.matchAll(/<figure[\s\S]*?<\/figure>/g)].join('');
      for (const l of linksIn(drawn)) if (l.view === guide.route) assert.ok(model.findTarget(guide, l.anchor ?? l.id), `${p.id}: ${l.href} opens nothing`);
    }
  });
}

test('Red Teaming Manual - numbers in our pictures are the numbers of the text', () => {
  const text = (id) => guides.redTeaming.chapters.flatMap((c) => c.pages).flatMap((p) => p.sections).find((s) => s.id === id).text;
  assert.match(text('RTM-4.2.4'), /Thirty-two of the 52 applications/);
  assert.match(text('RTM-4.2.4'), /shape C accounts for 30 applications and shape A for one/);
  assert.match(text('RTM-7.5-adaptive'), /7 of 9 defense mechanisms/);
  assert.match(text('RTM-7.5-adaptive'), /6 defenses were bypassed completely and 1 was bypassed partially/);
  assert.match(text('RTM-6.3.1-sandbox'), /12 out of 12/);
  for (const b of redPictures['RTM-7.5-null'][0].bars) assert.equal(b.value, 300 / Number(b.name.match(/^\d+/)[0]), 'Rule of three');
});
