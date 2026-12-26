import { CALM, canMove, EASE_OUT, QUICK } from './settings';

/**
 * Every change a click or a key makes inside a page moves instead of jumping: what stays glides to its
 * new place, what is new fades in, words that change fade over. Lists, folds, notes and labs all pass
 * from here, so a new one needs no code of its own.
 */
type Spot = { x: number; y: number };

const MOST_ELEMENTS = 1500;
const MOST_MOVES = 80;
/** Typing already changes under the reader's eyes, and drawings have their own coordinates. */
const LEFT_ALONE = 'svg, pre, input, textarea, select, script, [data-mark]';

let before: Map<Element, Spot> | null = null;
let running: Animation[] = [];

/** A page change has its own movement: forget what was noted for this click. */
export const skipLiveChange = (): void => { before = null; };

const note = (root: Element): Map<Element, Spot> => {
  const spots = new Map<Element, Spot>();
  const reach = window.innerHeight;
  const walk = (el: Element) => {
    if (spots.size >= MOST_ELEMENTS || el.matches(LEFT_ALONE)) return;
    const box = el.getBoundingClientRect();
    if (box.width + box.height > 0 && (box.bottom < -reach || box.top > reach * 2)) return;
    if (box.width + box.height > 0) spots.set(el, { x: box.left, y: box.top });
    for (const child of el.children) walk(child);
  };
  walk(root);
  return spots;
};

const play = (el: Element, from: Keyframe, duration: number, delay = 0) => {
  running.push(el.animate([from, {}], { duration, delay, easing: EASE_OUT, fill: 'backwards' }));
};

const settle = (root: Element, spots: Map<Element, Spot>) => {
  // Everything is measured before anything moves: a parent already moving would falsify its children
  const plan: Parameters<typeof play>[] = [];
  let fresh = 0;
  const screen = window.innerHeight;
  const walk = (el: Element, dx: number, dy: number) => {
    if (plan.length >= MOST_MOVES || el.matches(LEFT_ALONE)) return;
    const box = el.getBoundingClientRect();
    const was = spots.get(el);
    const seen = box.width + box.height > 0 && box.bottom > 0 && box.top < screen;
    if (!was) {
      // Menus and marks with an entrance of their own must not get a second one
      if (!seen || [...el.classList].some((name) => name.startsWith('animate-'))) return;
      plan.push([el, { opacity: 0, transform: 'translateY(6px)' }, CALM, 50 + Math.min(fresh, 8) * 22]);
      fresh += 1;
      return;
    }
    const x = was.x - box.left - dx;
    const y = was.y - box.top - dy;
    const moved = Math.abs(x) + Math.abs(y) > 1 && getComputedStyle(el).display !== 'inline';
    if (moved && (seen || (was.y < screen && was.y + box.height > 0))) {
      // Too far to follow with the eyes: it fades in where it lands
      if (Math.abs(y) > screen * 0.7) plan.push([el, { opacity: 0 }, CALM]);
      else plan.push([el, { transform: `translate(${x}px, ${y}px)` }, CALM]);
    }
    const [nx, ny] = moved ? [dx + x, dy + y] : [dx, dy];
    for (const child of el.children) walk(child, nx, ny);
  };
  walk(root, 0, 0);
  plan.forEach((move) => play(...move));
};

export const watchLiveChanges = (root: Element): (() => void) => {
  let clear = 0;
  const remember = (e: Event) => {
    before = null;
    if (!canMove() || !(e.target instanceof Element) || !root.contains(e.target)) return;
    before = note(root);
    window.clearTimeout(clear);
    clear = window.setTimeout(() => { before = null; }, 120);
  };
  const observer = new MutationObserver((records) => {
    const spots = before;
    before = null;
    if (!spots) return;
    running.forEach((a) => a.cancel());
    running = [];
    settle(root, spots);
    const words = new Set<Element>();
    for (const r of records) {
      const el = r.type === 'characterData' ? r.target.parentElement
        : r.type === 'childList' && [...r.addedNodes].some((n) => n.nodeType === Node.TEXT_NODE) && r.target instanceof Element ? r.target : null;
      if (el?.isConnected && spots.has(el) && words.size < MOST_MOVES) words.add(el);
    }
    words.forEach((el) => running.push(el.animate([{ opacity: 0 }, {}], { duration: QUICK + 60, easing: EASE_OUT })));
  });
  // Noted before React answers the same event, compared right after, before anything is painted
  const events = ['click', 'change', 'input'] as const;
  events.forEach((name) => document.addEventListener(name, remember, true));
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  return () => {
    events.forEach((name) => document.removeEventListener(name, remember, true));
    observer.disconnect();
    window.clearTimeout(clear);
  };
};
