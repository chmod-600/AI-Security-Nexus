import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (...p) => fs.readFileSync(path.join(root, ...p));
const text = (...p) => read(...p).toString('utf8');

/** Width and height from the header of a PNG file. */
const pngSize = (name) => {
  const b = read('public', name);
  assert.equal(b.toString('latin1', 1, 4), 'PNG', `${name} must be a PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

test('Brand - the mark has the same outlines everywhere it is drawn', () => {
  const outlines = (s) => [...s.matchAll(/['"](M\d+ \d+ [\dVHLZ ]+Z)['"]/g)].map((m) => m[1]);
  const logo = outlines(text('src', 'components', 'Logo.tsx'));
  assert.equal(logo.length, 2);
  assert.deepEqual(outlines(text('public', 'favicon.svg')), logo);
  assert.deepEqual(outlines(text('index.html')), logo);
});

test('Brand - raster icons have the size their use needs and stay light', () => {
  const sizes = { 'favicon.png': [48, 48], 'apple-touch-icon.png': [180, 180], 'icon.png': [512, 512], 'social-card.png': [1200, 630] };
  for (const [name, size] of Object.entries(sizes)) {
    assert.deepEqual(pngSize(name), size, name);
    assert.ok(read('public', name).length < 100_000, `${name} is too heavy`);
  }
  assert.ok(!text('public', 'favicon.svg').includes('<image'), 'favicon.svg must be a vector drawing');
});

test('Brand - page head, header and README use the mark', () => {
  const html = text('index.html');
  for (const part of ['rel="icon" type="image/svg+xml" href="/favicon.svg"', 'rel="alternate icon" type="image/png" href="/favicon.png"', 'rel="apple-touch-icon" href="/apple-touch-icon.png"', 'property="og:image" content="https://thatsabyte.com/ai-security-nexus/social-card.png"']) {
    assert.ok(html.includes(part), part);
  }
  assert.ok(text('src', 'components', 'SiteHeader.tsx').includes('<Logo '));
  assert.ok(text('src', 'App.tsx').includes('<SiteHeader'));
  assert.ok(text('README.md').includes('./public/icon.png'));
});
