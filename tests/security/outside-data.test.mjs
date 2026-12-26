/** Data that comes from outside: the ATLAS catalogue is updated by a robot and published without a reader. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { atlasProblems, isVersionPointer } from '../../scripts/atlas-safety.mjs';
import { loadSource } from '../helpers/load-ts.mjs';

const { MITRE_ATLAS_TACTICS: tactics, MITRE_ATLAS_TECHNIQUES: techniques } = await loadSource("export * from './data/data_mitre_atlas';");
const withFirst = (change) => ({ tactics, techniques: [{ ...techniques[0], ...change }, ...techniques.slice(1)] });

test('Outside data - what is published now passes the check', () => {
  assert.deepEqual(atlasProblems({ tactics, techniques }), []);
});

test('Outside data - dangerous links, codes and cut files are refused', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'http://example.com/', '//example.com', ' https://example.com', '']) {
    assert.equal(atlasProblems(withFirst({ references: [{ sourceName: 'x', url }] })).length, 1, url);
  }
  for (const id of ['../../index', 'AML.T0001/../x', '__proto__', '"><script>', 'AML.T0001\n']) {
    assert.ok(atlasProblems(withFirst({ id })).length > 0, id);
  }
  assert.equal(atlasProblems({ tactics, techniques: techniques.slice(0, 20) }).length, 1);
});

test('Outside data - the version file cannot point elsewhere', () => {
  for (const ok of ['ATLAS-2026.12.yaml', 'v6/ATLAS-2026.12.yaml']) assert.ok(isVersionPointer(ok), ok);
  for (const bad of ['../../../other/repo/main/x.yaml', 'v6/../../x.yaml', 'https://example.com/x.yaml', '/x.yaml', 'a..yaml']) assert.ok(!isVersionPointer(bad), bad);
});

test('Links - only a web address becomes a link', async () => {
  const { draw } = await loadSource(`
    import React from 'react';
    import { renderToStaticMarkup } from 'react-dom/server.browser';
    import { ExtLink } from './components/guide/parts';
    export const draw = (href) => renderToStaticMarkup(React.createElement(ExtLink, { href }, 'words'));
  `);
  assert.match(draw('https://example.com/'), /^<a href="https:\/\/example\.com\/" target="_blank" rel="noopener noreferrer"/);
  for (const href of ['javascript:alert(1)', 'JavaScript:alert(1)', ' javascript:alert(1)', 'data:text/html,x', '//example.com']) assert.equal(draw(href), 'words', href);
});
