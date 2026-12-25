/**
 * Functional tests — MITRE ATLAS: the index, one page per technique and the reader of its markup.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { visibleText, squash } from '../helpers/guides.mjs';
import { linkTo, linksIn } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import MitreAtlasView, { findTechnique, findTactic } from './components/MitreAtlasView';
  import AtlasText from './components/AtlasText';
  export { findTechnique, findTactic };
  export { parseAtlasText } from './utils/atlasText';
  export { MITRE_ATLAS_TACTICS as tactics, MITRE_ATLAS_TECHNIQUES as techniques } from './data/data_mitre_atlas';
  export { TEST_DATA } from './data';
  export const view = (id) => renderToStaticMarkup(React.createElement(MitreAtlasView, { initialTechniqueId: id }));
  export const text = (t, references) => renderToStaticMarkup(React.createElement(AtlasText, { text: t, references }));
`);

const letters = (s) => s.replace(/[^\p{L}\p{N}]+/gu, '');
const untag = (s) => s.replace(/<\/?(?:atlas-example|atlas-technique|span)[^>]*>/g, '').replace(/<br\s*\/?>/g, '')
  .replace(/&#58;/g, ':').replace(/&#47;/g, '/').replace(/&(lt|gt|amp|quot);/g, '');
/** The source without its markup: what a reader must be able to read. Code and examples stay as written. */
const plain = (s) => letters(s.split(/(<atlas-example>[\s\S]*?<\/atlas-example>|```[\s\S]*?```|`[^`]+`)/).map((part, i) => (i % 2 ? untag(part) : untag(part
  .replace(/\[\[[^\]\s]+\]\]/g, '')
  .replace(/\]\(\s*(?:\/[a-z]+\/AML\.[A-Z0-9.]+|https?:[^\s)]+)\)/g, '')
  .replace(/^\s*\d+\.\s/gm, '')))).join(''));
const shown = (html) => letters(visibleText(html.replace(/<sup>.*?<\/sup>/g, '')).replace(/Prompt used, with the technique behind each part/g, ''));
const pages = m.techniques.map((t) => ({ t, markup: m.view(t.id) }));

test('ATLAS texts - nothing is lost and no markup shows through', () => {
  const texts = new Set(m.techniques.flatMap((t) => [t.description, ...t.procedureExamples.map((p) => p.description), ...t.mitigations.flatMap((x) => [x.description, x.useDescription])]).filter(Boolean));
  assert.ok(texts.size > 800);
  for (const s of texts) {
    const html = m.text(s, []);
    assert.equal(shown(html), plain(s), s.slice(0, 120));
    assert.ok(!/\[\[|\]\(|atlas-technique|&amp;#/.test(html.replace(/<(pre|figure|code)[\s\S]*?<\/\1>/g, '')), s.slice(0, 120));
  }
});

test('ATLAS texts - markup inside a source text is never executed', () => {
  const html = m.text('A `<img src=x onerror=alert(1)>` and <script>alert(1)</script> and [x](javascript:alert(1))', []);
  assert.ok(!html.includes('<img') && !html.includes('<script') && !html.includes('href="javascript'));
});

test('ATLAS texts - notes link to the reference they name', () => {
  const t = m.techniques.find((x) => /\[\[/.test(x.description) && x.references.some((r) => x.description.includes(`[[${r.externalId}]]`)));
  assert.match(m.text(t.description, t.references), /<sup><a href="https?:[^>]*aria-label="Reference \d+: /);
});

test('ATLAS technique pages - description, facts, mitigations, cases and references are all there', () => {
  assert.ok(pages.length >= 240);
  for (const { t, markup } of pages) {
    const text = squash(visibleText(markup));
    const body = shown(markup);
    for (const x of [t.id, t.name, t.maturity, ...t.platforms, ...t.tactics.map((x) => x.name), ...t.mitigations.map((x) => x.name), ...(t.subtechniques ?? []).map((x) => x.name), ...t.references.map((r) => r.sourceName)]) assert.ok(text.includes(squash(x)), `${t.id}: ${x}`);
    assert.ok(body.includes(plain(m.parseAtlasText(t.description)[0].t === 'p' ? t.description.split('\n')[0] : t.id)), `${t.id}: description`);
    for (const x of t.mitigations) for (const d of [x.description, x.useDescription].filter(Boolean)) assert.ok(body.includes(plain(d.split('\n')[0]).slice(0, 80)), `${t.id} ${x.id}`);
    for (const p of t.procedureExamples.slice(0, 4)) assert.ok(text.includes(squash(p.caseStudyName)), `${t.id} ${p.caseStudyId}`);
    if (t.procedureExamples.length > 4) assert.ok(markup.includes(`Show all ${t.procedureExamples.length}`), t.id);
    assert.ok(markup.includes(`href="${t.url}"`), `${t.id}: source link`);
    if (t.parentTechniqueId) assert.ok(markup.includes(linkTo(`#/${t.parentTechniqueId}`)), `${t.id}: parent`);
    for (const x of m.TEST_DATA.filter((x) => x.mitreAtlasRef === t.id)) assert.ok(markup.includes(linkTo(`#/detail/${x.id}`)), `${t.id}: ${x.id}`);
  }
});

test('ATLAS technique pages - structure and links hold', () => {
  const ids = new Set([...m.techniques, ...m.tactics].map((x) => x.id));
  for (const { t, markup } of pages) {
    assert.equal(markup.match(/<h1/g).length, 1, t.id);
    for (const l of linksIn(markup)) if (l.view === 'mitre-atlas' && l.id) assert.ok(ids.has(l.id), `${t.id} links to ${l.id}`);
    for (const [tag] of markup.matchAll(/<a [^>]*href="https?:[^>]*>/g)) assert.ok(tag.includes('target="_blank"') && tag.includes('rel="noopener noreferrer"'), tag);
    for (const [tag] of markup.matchAll(/<button [^>]*>/g)) assert.ok(tag.includes('type="button"'), tag);
  }
});

test('ATLAS index - every tactic has an address, a description and its techniques', () => {
  const index = m.view(null);
  for (const t of m.tactics) {
    assert.ok(index.includes(linkTo(`#/${t.id}`)), t.id);
    const markup = m.view(t.id);
    assert.ok(shown(markup).includes(plain(t.description.split('\n')[0])), t.id);
    assert.ok([...markup.matchAll(/<a [^>]*>/g)].some(([a]) => a.includes(linkTo(`#/${t.id}`)) && a.includes('aria-current="page"')), t.id);
    for (const x of t.techniques) assert.ok(markup.includes(linkTo(`#/${x.id}`)), `${t.id}: ${x.id}`);
  }
});

test('ATLAS addresses - codes work in any case, with or without the prefix', () => {
  for (const id of ['AML.T0051', 'aml.t0051', 'T0051']) assert.equal(m.findTechnique(id)?.id, 'AML.T0051', id);
  assert.equal(m.findTactic('aml.ta0002')?.id, 'AML.TA0002');
  assert.equal(m.findTechnique('nonsense'), undefined);
  assert.equal(m.findTechnique(null), undefined);
});
