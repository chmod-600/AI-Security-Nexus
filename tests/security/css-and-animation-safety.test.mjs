/**
 * Security Tests — CSS & Animation Safety
 *
 * Verifies that CSS is free from injection vectors, animations respect user
 * motion preferences, the reveal system defaults to visible on mobile for 0ms
 * first paint, and layout safety constraints are in place.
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

// ─── 1. No CSS Injection Vectors ─────────────────────────────────────────────

test('CSS Safety - index.css contains no CSS expression() injection vectors', (t) => {
  const content = readFile('index.css');

  // IE CSS expression() function was an XSS vector
  assert.ok(
    !content.includes('expression('),
    'index.css must not use CSS expression() function (XSS vector in legacy IE)'
  );
});

test('CSS Safety - index.css contains no javascript: URI in url() values', (t) => {
  const content = readFile('index.css');

  assert.ok(
    !content.includes('url("javascript:') && !content.includes("url('javascript:"),
    'index.css must not contain javascript: URIs in url() values'
  );
  assert.ok(
    !content.includes('url("vbscript:') && !content.includes("url('vbscript:"),
    'index.css must not contain vbscript: URIs in url() values'
  );
});

test('CSS Safety - index.css contains no data:text/html URIs in url() values', (t) => {
  const content = readFile('index.css');

  assert.ok(
    !content.includes('data:text/html'),
    'index.css must not embed data:text/html URIs (potential XSS vector)'
  );
});

// ─── 2. Reduced Motion Compliance ────────────────────────────────────────────

test('CSS Animation Safety - prefers-reduced-motion block disables all defined animations', () => {
  const content = readFile('index.css');
  const at = content.indexOf('@media (prefers-reduced-motion: reduce)');
  assert.ok(at > 0, 'index.css must include @media (prefers-reduced-motion: reduce) for vestibular disorder users');
  const reduced = content.slice(at);

  // Every class that starts an animation, read from the file rather than listed by hand
  const animated = [...content.slice(0, at).matchAll(/([^{}]+)\{[^{}]*\banimation:[^{}]*\}/g)]
    .flatMap((m) => m[1].match(/\.[\w-]+/g) || []);
  assert.ok(animated.length >= 2, 'expected the modal animations');
  for (const cls of animated) assert.ok(reduced.includes(cls), `prefers-reduced-motion block must disable ${cls}`);
  assert.ok(reduced.includes('animation: none !important'));
  // A browser that does not know one selector of a list ignores the whole rule
  for (const [, selectors] of reduced.matchAll(/([^{}]+)\{/g)) {
    const names = selectors.replace(/\/\*[^]*?\*\//g, '').split(',').map((x) => x.trim());
    const recent = names.filter((x) => /::(view-transition|details-content)/.test(x));
    assert.ok(recent.length === 0 || recent.length === names.length, `keep recent selectors in a rule of their own: ${names.join(', ')}`);
  }
});

test('CSS Animation Safety - no content waits for a scroll observer to become visible', () => {
  assert.ok(!/\.reveal\b/.test(readFile('index.css')), 'Scroll-reveal hides content until JavaScript runs: do not reintroduce it');
});

// ─── 3. Layout Safety Constraints ────────────────────────────────────────────

test('CSS Layout Safety - body sets min-width: 320px to prevent extreme viewport abuse', (t) => {
  const content = readFile('index.css');

  assert.ok(
    content.includes('min-width: 320px'),
    'body must set min-width: 320px to handle minimum supported screen width'
  );
});

test('CSS Layout Safety - body does not become a second scroll container', () => {
  const body = readFile('index.css').match(/\n  body \{([\s\S]*?)\n  \}/)[1];
  assert.match(body, /overflow-x: clip;/, 'overflow-x: hidden on both html and body disables position: sticky everywhere');
});

test('CSS Layout Safety - overflow-x: hidden on html and body prevents horizontal scroll attacks', (t) => {
  const content = readFile('index.css');

  assert.ok(
    content.includes('overflow-x: hidden'),
    'index.css must set overflow-x: hidden on html/body to prevent horizontal scroll caused by content overflow'
  );
});

// ─── 4. GPU Acceleration Safety ──────────────────────────────────────────────

// ─── 5. Tailwind Directives Ordering ─────────────────────────────────────────

test('CSS Structure - index.css uses correct Tailwind directive order (@base, @components, @utilities)', (t) => {
  const content = readFile('index.css');

  const baseIdx = content.indexOf('@tailwind base');
  const componentsIdx = content.indexOf('@tailwind components');
  const utilitiesIdx = content.indexOf('@tailwind utilities');

  assert.ok(baseIdx !== -1, 'index.css must include @tailwind base directive');
  assert.ok(componentsIdx !== -1, 'index.css must include @tailwind components directive');
  assert.ok(utilitiesIdx !== -1, 'index.css must include @tailwind utilities directive');

  assert.ok(baseIdx < componentsIdx, '@tailwind base must come before @tailwind components');
  assert.ok(componentsIdx < utilitiesIdx, '@tailwind components must come before @tailwind utilities');
});

// ─── 6. Scrollbar Styles ─────────────────────────────────────────────────────

test('CSS Safety - .scrollbar-hide uses standard browser prefixes without JS-based scroll interception', (t) => {
  const content = readFile('index.css');

  assert.ok(content.includes('.scrollbar-hide'), 'index.css must define .scrollbar-hide utility');

  // The scrollbar hiding implementation may be split across two rules:
  // .scrollbar-hide::-webkit-scrollbar { display: none; }  → hides webkit scrollbar
  // .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }  → hides FF/IE scrollbars
  // Check that at least one CSS-only hiding mechanism is used anywhere around the selector
  assert.ok(
    content.includes('-webkit-scrollbar') ||
    content.includes('scrollbar-width') ||
    content.includes('-ms-overflow-style'),
    '.scrollbar-hide must use CSS scrollbar hiding properties (-webkit-scrollbar, scrollbar-width, or -ms-overflow-style)'
  );
  assert.ok(
    !content.match(/\.scrollbar-hide[\s\S]*?javascript/),
    '.scrollbar-hide must not reference JavaScript evaluation'
  );
});

// ─── 7. Font Safety (Font Loading Strategy) ───────────────────────────────────

test('CSS Safety - body uses a web-safe fallback font stack', (t) => {
  const content = readFile('index.css');

  // body font-family must declare a fallback after the primary web font
  const bodyBlock = content.match(/body\s*\{([^}]*)\}/);
  assert.ok(bodyBlock, 'index.css must define body styles');

  const bodyProps = bodyBlock[1];
  assert.ok(
    bodyProps.includes('sans-serif'),
    'body font-family must include sans-serif fallback for font loading failure scenarios'
  );
});
