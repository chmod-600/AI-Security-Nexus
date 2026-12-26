/** Moving between pages without a reload: history, scroll and the listeners that redraw. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';

const { navigate, onNavigate, arrivedBy, lastTravel, scrollToTop } = await loadSource("export * from './utils/navigate';");

/** The parts of a browser window the module touches. */
const listeners = new Map();
const calls = [];
globalThis.window = {
  scrollY: 640,
  location: { pathname: '/', hash: '' },
  scrollTo: (x, y) => calls.push(['scroll', typeof x === 'object' ? x.top : y]),
  addEventListener: (type, fn) => listeners.set(type, fn),
  removeEventListener: (type, fn) => listeners.get(type) === fn && listeners.delete(type),
};
const go = (kind) => (state, _title, url) => {
  calls.push([kind, state, url]);
  if (url) [window.location.pathname, window.location.hash] = [url.split('#')[0], url.includes('#') ? `#${url.split('#')[1]}` : ''];
};
window.history = { pushState: go('push'), replaceState: go('replace') };

test('Navigate - a link adds one entry and remembers where the reader was', () => {
  let drawn = 0;
  const stop = onNavigate(() => { drawn += 1; });
  scrollToTop();
  assert.deepEqual(calls, [], 'A page that was just loaded must not move');
  navigate('#/LLM01:2026');
  assert.deepEqual(calls, [['replace', { y: 640, step: 0 }, undefined], ['push', { step: 1 }, '/owasp-llm-top-10/llm01-2026-prompt-injection/']]);
  assert.equal(arrivedBy(), 'link');
  assert.equal(drawn, 1);
  calls.length = 0;
  navigate('#/LLM01:2026');
  assert.deepEqual(calls, [['scroll', 0]], 'A link to the open page adds nothing to the history');
  calls.length = 0;
  listeners.get('popstate')({ state: { y: 640, step: 0 } });
  assert.deepEqual([lastTravel().turn, lastTravel().still], ['up', false], 'Back moves against the reading direction');
  listeners.get('popstate')({ state: { step: 1 }, hasUAVisualTransition: true });
  assert.deepEqual([lastTravel().turn, lastTravel().still], ['open', true], 'A swipe has already moved the page');
  scrollToTop();
  assert.equal(arrivedBy(), 'history');
  assert.deepEqual(calls, [], 'Back must not jump to the top');
  stop();
  assert.equal(listeners.has('popstate'), false, 'The listener must be removed');
});

test('Navigate - an old address is replaced, so Back does not return to it', () => {
  calls.length = 0;
  navigate('#/minimum-bar', { replace: true });
  assert.deepEqual(calls.map((c) => c[0]), ['replace']);
  assert.equal(window.location.pathname, '/secure-mcp-guide/minimum-bar/');
});
