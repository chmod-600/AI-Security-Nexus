import { flushSync } from 'react-dom';
import { canMove } from './settings';

/** next, prev: one page along. open: a page inside this one. up: back towards the start. */
export type Turn = 'next' | 'prev' | 'open' | 'up';

interface ViewTransition { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
type StartViewTransition = (update: () => void | Promise<void>) => ViewTransition;

const starter = (): StartViewTransition | null => {
  const start = (document as unknown as { startViewTransition?: StartViewTransition }).startViewTransition;
  return start && canMove() && document.visibilityState === 'visible' ? start.bind(document) : null;
};
const pause = (ms: number) => new Promise<void>((done) => { window.setTimeout(done, ms); });
/** A transition cut short by the next one is normal, not an error. */
const quiet = (t: ViewTransition) => {
  t.ready.catch(() => undefined);
  t.updateCallbackDone.catch(() => undefined);
  return t.finished.catch(() => undefined);
};

const plain = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

const isOneLineInView = (el: Element): boolean => {
  const box = el.getBoundingClientRect();
  const line = parseFloat(getComputedStyle(el).lineHeight) || 24;
  return box.height > 0 && box.height < line * 1.6 && box.top > 56 && box.bottom < window.innerHeight;
};

/** The words of a link that become the title of the page it opens: its heaviest, then largest, text. */
const titleInside = (link: Element): HTMLElement | null => {
  const texts = [link, ...link.querySelectorAll('*')].filter((el): el is HTMLElement =>
    el instanceof HTMLElement && [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()));
  const weight = (el: Element) => {
    const s = getComputedStyle(el);
    return Number(s.fontWeight) * 100 + parseFloat(s.fontSize);
  };
  return texts.sort((a, b) => weight(b) - weight(a))[0] ?? null;
};

const hold = (el: HTMLElement): (() => void) => {
  el.style.setProperty('view-transition-name', 'page-title');
  el.style.setProperty('width', 'fit-content');
  return () => {
    el.style.removeProperty('view-transition-name');
    el.style.removeProperty('width');
  };
};

let latest = 0;

/**
 * Draws the next page as one movement. The bar at the top stays still, the page slides in the direction
 * of the reading, and the title of the link travels to its place when both fit on one line.
 * Browsers without view transitions simply change page.
 */
export const turnPage = async (update: () => void, options: {
  turn: Turn;
  /** The code of the next page, so that nothing is shown half loaded. */
  ready?: Promise<unknown>;
  link?: Element | null;
  leaving?: string;
}): Promise<void> => {
  const mine = ++latest;
  const start = starter();
  if (!start) {
    update();
    return;
  }
  // The old page stays while the new one loads, but never long enough to look stuck
  await Promise.race([(options.ready ?? Promise.resolve()).catch(() => undefined), pause(400)]);
  if (mine !== latest) return;

  const root = document.documentElement;
  const undo: (() => void)[] = [];
  const from = options.link?.isConnected && options.link.closest('main') ? titleInside(options.link) : document.querySelector<HTMLElement>('main h1');
  const words = from && isOneLineInView(from) ? plain(from) : '';
  if (from && words) undo.push(hold(from));
  root.dataset.turn = options.turn;

  const transition = start(async () => {
    undo.splice(0).forEach((f) => f());
    flushSync(update);
    for (let i = 0; i < 40 && document.querySelector('main [data-loading]'); i += 1) await pause(10);
    if (!words) return;
    const to = options.link
      ? document.querySelector<HTMLElement>('main h1')
      : [...document.querySelectorAll('main a[href]')].filter((a) => a.getAttribute('href') === options.leaving)
        .map(titleInside).find((el) => el && isOneLineInView(el)) ?? null;
    if (to && plain(to) === words && isOneLineInView(to)) undo.push(hold(to));
  });
  await quiet(transition);
  undo.forEach((f) => f());
  if (mine === latest) delete root.dataset.turn;
};

/** The new theme opens like a circle from the button that was pressed. */
export const turnTheme = async (update: () => void, button: Element): Promise<void> => {
  const start = starter();
  const root = document.documentElement;
  if (!start) {
    update();
    return;
  }
  const mine = ++latest;
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  root.style.setProperty('--from-x', `${x}px`);
  root.style.setProperty('--from-y', `${y}px`);
  root.style.setProperty('--reach', `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`);
  root.dataset.turn = 'theme';
  await quiet(start(() => flushSync(update)));
  if (mine === latest) delete root.dataset.turn;
};
