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

test('Mobile Responsiveness - Viewport Meta & HTML Head Configuration', (t) => {
  const indexHtml = readFile('index.html');
  assert.ok(indexHtml.includes('name="viewport"'), 'index.html must include viewport meta tag');
  assert.ok(indexHtml.includes('width=device-width'), 'viewport must specify width=device-width');
  assert.ok(indexHtml.includes('initial-scale=1.0'), 'viewport must specify initial-scale=1.0');
});

test('Mobile Responsiveness - ToolDetailModal Layout & Touch Scrolling', (t) => {
  const modalContent = readFile('components/Dialog.tsx');

  // Assert top menu bar / notch clearance & dynamic viewport height
  assert.ok(modalContent.includes('safe-area-inset-top') || modalContent.includes('pt-[calc'), 'Modal must include safe area top clearance to avoid getting hidden under mobile menu bar');
  assert.ok(modalContent.includes('overflow-y-auto'), 'Modal must have vertical scrolling container');
  
  // Assert responsive padding and sticky access
  assert.match(modalContent, /<\/header>\}\s*<div className=\{`flex-1 [^`]*overflow-y-auto/, 'The dialog header stays outside the scrolling area, so Close is always reachable');
  assert.match(modalContent, /aria-label="Close dialog"[^>]*h-10 w-10|h-10 w-10[^>]*aria-label="Close dialog"/, 'Close button must satisfy accessible tap target height');

  // Assert typography responsiveness
  assert.ok(modalContent.includes('break-words'), 'Title must specify break-words to prevent overflow on small screens');
  assert.match(modalContent, /<h2[^>]*text-lg[^>]*sm:text-xl/, 'Title font size must scale responsively');

  // Assert code block overflow handling
  assert.match(readFile('components/guide/parts.tsx'), /<pre[^>]*overflow-x-auto/, 'The install command must scroll sideways inside its own box');
});

test('Mobile Responsiveness - IncidentDetailModal Layout & Touch Scrolling', (t) => {
  const modalContent = readFile('components/Dialog.tsx');

  // Assert top menu bar / notch clearance & dynamic viewport height
  assert.ok(modalContent.includes('safe-area-inset-top') || modalContent.includes('pt-[calc'), 'Incident modal must include safe area top clearance to prevent hiding under mobile menu bar');
  assert.ok(modalContent.includes('overflow-y-auto'), 'Incident modal must be vertically scrollable');

  // Assert sticky header and close button ergonomics
  assert.match(modalContent, /<\/header>\}\s*<div className=\{`flex-1 [^`]*overflow-y-auto/, 'The dialog header stays outside the scrolling area, so Close is always reachable');
  assert.match(modalContent, /aria-label="Close dialog"[^>]*h-10 w-10|h-10 w-10[^>]*aria-label="Close dialog"/, 'Incident close button must meet touch target sizes');

  // Assert responsive text scaling & wrapping
  assert.match(modalContent, /<h2[^>]*text-lg[^>]*sm:text-xl/, 'Incident modal title must scale gracefully on mobile');
  assert.ok(modalContent.includes('break-words'), 'Incident title must wrap cleanly on narrow screens');
  assert.doesNotMatch(readFile('components/IncidentDetailModal.tsx'), /["\s]grid-cols-[2-9]/, 'The incident story must stay in one column on a phone');
});

test('Mobile Responsiveness - Menu drawer and overlay', () => {
  const header = readFile('components/SiteHeader.tsx');
  assert.ok(header.includes('fixed inset-0 z-40 overflow-hidden md:hidden'), 'The drawer must exist only below md');
  assert.ok(header.includes('absolute inset-0 bg-black/50') && header.includes('onClick={onClose}'), 'Tapping outside must close the drawer');
  assert.ok(header.includes('mobile-menu-button') && readFile('index.css').includes('min-height: 2.75rem'), 'Menu buttons must be 44px targets');
  assert.ok(readFile('App.tsx').includes("e.key === 'Escape'") || readFile('App.tsx').includes("event.key === 'Escape'"), 'Escape must close the drawer');
});
