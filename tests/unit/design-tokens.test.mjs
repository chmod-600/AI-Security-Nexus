/**
 * Both themes must define every colour token, and text must stay readable in both
 * (WCAG 2.x contrast, computed from the real values in src/index.css).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rootDir } from '../helpers/load-ts.mjs';

const css = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');
const block = (selector) => {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `${selector} missing`);
  return Object.fromEntries(
    [...css.slice(start, css.indexOf('}', start)).matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g)].map((m) => [m[1], m.slice(2, 5).map(Number)]),
  );
};
const themes = { light: block('  :root'), dark: block("  :root[data-theme='dark']") };

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('Design tokens - light and dark define the same set', () => {
  assert.ok(Object.keys(themes.light).length > 60);
  assert.deepEqual(Object.keys(themes.light).sort(), Object.keys(themes.dark).sort());
});

for (const [name, t] of Object.entries(themes)) {
  test(`Design tokens - text is readable in the ${name} theme (4.5:1)`, () => {
    const text = ['ink', 'n-200', 'n-300', 'n-400', 'n-500', ...['a', 'ok', 'wa', 'hi', 'da'].flatMap((h) => [`${h}-300`, `${h}-400`])];
    for (const fg of text) {
      for (const bg of ['n-950', 'n-900']) {
        const ratio = contrast(t[fg], t[bg]);
        assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`);
      }
    }
    assert.ok(contrast(t['n-950'], t['a-500']) >= 4.5, 'label on a solid accent button');
  });
}
