/**
 * "Start here": lessons, exercises, glossary and reading plans, rendered with the real components.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadSource, rootDir } from '../helpers/load-ts.mjs';
import { loadGuides, visibleText, squash } from '../helpers/guides.mjs';
import { isKnown, linkTo, linksIn } from '../helpers/links.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import StartView, { GUIDE } from './components/StartView';
  import HomeView from './components/HomeView';
  import SectionIndexView from './components/SectionIndexView';
  import { QuizQuestion } from './components/start/Quiz';
  export { layersOutcome, START_FIGURES } from './components/start/StartFigures';
  export { parsePlan } from './components/start/StartPlan';
  export * from './data/data_start';
  export * from './data/start_choices';
  export * as model from './components/guide/model';
  export { findCatalogueEntry, FRAMEWORKS } from './data/frameworks';
  export { TOPICS } from './data/data_topics';
  export { TEST_DATA } from './data/data';
  export { ATTACK_PATHS, PLACES } from './data/data_attack_paths';
  export { getSearchIndex, search } from './utils/searchIndex';
  export { NAV_SECTIONS } from './navigation';
  export { GUIDE };
  const html = (el) => renderToStaticMarkup(el);
  export const view = (targetId) => html(React.createElement(StartView, { targetId }));
  export const home = () => html(React.createElement(HomeView, { onOpenSearch() {} }));
  export const guidesIndex = () => html(React.createElement(SectionIndexView, { kind: 'guides' }));
  export const answered = (question, initial) => html(React.createElement(QuizQuestion, { question, initial }));
`);
const { guides, model } = await loadGuides();

const lessons = m.LESSON_GROUPS.flatMap((g) => g.lessons);
const plans = m.START_CHOICES.flatMap((c) => m.GOALS.map((g) => [c.id, g.id]));
const pages = new Map([[null, m.view(null)], ...lessons.map((l) => [l.id, m.view(l.id)]), ...plans.map(([s, g]) => [`plan-${s}-${g}`, m.view(`plan-${s}-${g}`)])]);

/** Every string of a block as written, link marks included. */
const stringsOf = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(stringsOf) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (k === 'type' || k === 'marks' ? [] : stringsOf(x))) : []);
const written = lessons.flatMap((l) => l.sections.flatMap((s) => stringsOf(s.blocks ?? [])));

/** True when an in-app address opens something that exists. */
const opens = (href) => {
  const [first, ...rest] = href.replace(/^#\//, '').split('/');
  const id = rest.join('/');
  if (first === 'start') return !id || Boolean(m.model.findTarget(m.GUIDE, id) || m.parsePlan(id));
  if (first === 'detail') return m.TEST_DATA.some((t) => t.id === id);
  if (first === 'topics') return !id || m.TOPICS.some((t) => t.id === id);
  const guide = Object.values(guides).find((g) => g.route === first);
  if (guide) return !id || Boolean(model.findTarget(guide, id));
  if (!id && m.findCatalogueEntry(first)) return true;
  return m.FRAMEWORKS.some((f) => f.href === href) || m.NAV_SECTIONS.some((s) => s.pages.some((p) => p.href === href));
};

test('Start - every link on every lesson and plan opens something that exists', () => {
  let checked = 0;
  for (const [id, markup] of pages) {
    for (const l of linksIn(markup)) {
      checked++;
      assert.notEqual(l.view, 'not-found', `${id ?? 'cover'}: ${l.href}`);
      if (l.id && l.id !== 'skills') assert.ok(opens(`#/${['start', 'detail', 'topics', ...Object.values(guides).map((g) => g.route)].includes(l.view) ? `${l.view}/` : ''}${l.anchor && l.view !== 'start' ? l.anchor : l.id}`), `${id ?? 'cover'}: ${l.href} leads nowhere`);
    }
    for (const [tag] of markup.matchAll(/<a [^>]*href="https?:[^>]*>/g)) assert.ok(tag.includes('target="_blank"') && tag.includes('rel="noopener noreferrer"'), tag);
  }
  assert.ok(checked > 400, `${checked} links`);
  // A wrong code would fall back on its list without a word, so the references themselves are checked too
  for (const text of written) for (const [, ref] of text.matchAll(/\]\((#\/[^)]+)\)/g)) assert.ok(opens(ref) && isKnown(ref), ref);
  assert.equal(opens('#/LLM99:2026'), false);
  assert.equal(opens('#/start/nothing'), false);
});

test('Start - codes are quoted with the title of the published entry', () => {
  let checked = 0;
  for (const text of written) {
    for (const [, code, title, href] of text.matchAll(/\[((?:LLM|ASI|MCP|ML|DSGAI)\d+), ([^\]]+)\]\(#\/([^)]+)\)/g)) {
      checked++;
      assert.ok(href.startsWith(code));
      assert.equal(title, m.findCatalogueEntry(href).entry.title, code);
    }
  }
  assert.ok(checked >= 9);
});

test('Start - lessons show all their text, with no leftover markup', () => {
  assert.equal(lessons.length, 12);
  assert.equal(new Set(m.model.pagesOf(m.GUIDE).flatMap((p) => p.sections.map((s) => s.id))).size, lessons.flatMap((l) => l.sections).length, 'Section ids are addresses and must be unique');
  for (const l of lessons) {
    const markup = pages.get(l.id);
    const shown = squash(visibleText(markup));
    assert.equal(markup.match(/<h1/g)?.length, 1, l.id);
    assert.ok(!shown.includes(']('), `${l.id} shows a raw link`);
    assert.ok(shown.includes(squash('written by AI Security Nexus')), `${l.id} must say who wrote it`);
    for (const s of l.sections) {
      for (const piece of stringsOf(s.blocks ?? [])) assert.ok(shown.includes(squash(piece.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))), `${s.id}: “${piece}” is not on the page`);
      if (s.figure) assert.ok(shown.includes(squash(m.START_FIGURES[s.figure].caption)), s.figure);
    }
  }
  const words = squash(visibleText(pages.get('words')));
  for (const w of m.GLOSSARY) assert.ok(words.includes(squash(w.means)), w.term);
  const terms = m.GLOSSARY.map((w) => w.term);
  assert.deepEqual(terms, [...terms].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })), 'The glossary is in alphabetical order');
});

test('Start - every question has one right answer and explains each choice', () => {
  const questions = lessons.flatMap((l) => l.sections.flatMap((s) => s.questions ?? []));
  assert.ok(questions.length >= 15);
  for (const l of lessons.filter((x) => !['find-your-way', 'words'].includes(x.id))) assert.ok(l.sections.some((s) => s.questions), `${l.id} has no exercise`);
  for (const q of questions) {
    assert.equal(q.options.filter((o) => o.right).length, 1, q.ask);
    assert.ok(!m.answered(q, null).includes('Not this one.'), 'No verdict before an answer');
    q.options.forEach((o, i) => {
      assert.ok(o.why.length > 20, o.text);
      const markup = m.answered(q, i);
      assert.equal(markup.includes('Right.'), Boolean(o.right), o.text);
      assert.equal(markup.includes('Not this one.'), !o.right, o.text);
      assert.equal(markup.match(/aria-pressed="true"/g).length, 1);
    });
  }
  const positions = questions.map((q) => q.options.findIndex((o) => o.right));
  assert.ok(new Set(positions).size > 1, 'The right answer must not always be in the same place');
});

test('Start - real cases come from the incident catalogue', () => {
  const known = fs.readFileSync(path.join(rootDir, 'src/data/incidents_catalog.ts'), 'utf8');
  const urls = written.flatMap((t) => [...t.matchAll(/\]\((https:[^)]+)\)/g)].map((x) => x[1]));
  assert.ok(urls.length >= 7);
  for (const url of urls) assert.ok(known.includes(url), `${url} is not in the catalogue`);
});

test('Start - each system and goal gives a complete plan', () => {
  assert.deepEqual(m.START_SYSTEMS.map((s) => s.id), m.START_CHOICES.map((c) => c.id));
  for (const s of m.START_SYSTEMS) {
    assert.equal(s.risks.length, 5, s.id);
    assert.equal(s.lessons.length, 3, s.id);
    assert.ok(s.tests.length >= 4 && s.build.length >= 3 && s.questions.length === 5 && s.topics.length === 3, s.id);
    for (const p of s.places) assert.ok(m.PLACES[p], p);
    for (const g of m.GOALS) {
      const markup = pages.get(`plan-${s.id}-${g.id}`);
      const shown = squash(visibleText(markup));
      assert.equal(markup.match(/<h1/g)?.length, 1);
      assert.equal(markup.match(/aria-current="page"/g)?.length, 1);
      for (const r of s.risks) {
        assert.ok(shown.includes(squash(r.here)) && shown.includes(squash(m.findCatalogueEntry(r.id).entry.title)) && m.ATTACK_PATHS[r.id], r.id);
      }
      const own = { understand: s.topics.map((id) => m.TOPICS.find((t) => t.id === id).title), build: s.build.map((l) => l.why), test: s.tests.map((t) => t.why), decide: s.questions }[g.id];
      for (const text of own) assert.ok(shown.includes(squash(text)), `${s.id}/${g.id}: ${text}`);
    }
  }
});

test('Start - an unknown address opens the cover', () => {
  for (const bad of ['nothing', 'plan-', 'plan-nope-build', '__proto__', 'constructor', 'plan-constructor-build']) assert.ok(m.view(bad).includes('What are you working with?'), bad);
  assert.equal(m.parsePlan('plan-rag').goal, 'understand');
  assert.equal(m.parsePlan('plan-rag-nope').goal, 'understand');
  assert.equal(m.parsePlan('PLAN-RAG-BUILD').goal, 'build');
});

test('Start - home, guides index, menu and search lead here', () => {
  const home = m.home();
  assert.ok(home.includes(linkTo('#/start')) && m.guidesIndex().includes(linkTo('#/start')));
  for (const c of m.START_CHOICES) for (const page of [home, pages.get(null)]) assert.ok(page.includes(linkTo(m.planHref(c.id))), c.id);
  for (const l of lessons) assert.ok(pages.get(null).includes(linkTo(`#/start/${l.id}`)), l.id);
  assert.equal(m.NAV_SECTIONS.find((s) => s.id === 'guides').pages[0].href, '#/start');
  const index = m.getSearchIndex();
  for (const [q, id] of [['words in plain english', 'words'], ['hallucination', 'wrong-answers'], ['prompt injection', 'injection']]) {
    assert.ok(m.search(index, q, 'guides').shown.some((i) => i.href === `#/start/${id}`), q);
  }
});

test('Start - the defence exercise stops the attack where it should', () => {
  const none = { mark: false, least: false, code: false, person: false, log: false };
  assert.equal(m.layersOutcome(none).stop, 4);
  assert.equal(m.layersOutcome({ ...none, mark: true, log: true }).stop, 4, 'Marking and logging alone do not stop it');
  assert.equal(m.layersOutcome({ ...none, code: true }).stop, 3);
  assert.equal(m.layersOutcome({ ...none, person: true }).stop, 3);
  assert.equal(m.layersOutcome({ ...none, least: true, person: true }).stop, 2);
});
