import { hrefOf } from '../routing';
import type { Turn } from '../motion/pageTurn';
import { scrollBehaviour } from '../motion/settings';

/** How the current page was reached. A page that was just loaded keeps the browser's own scroll position. */
type Arrival = 'load' | 'link' | 'history';
let arrival: Arrival = 'load';

/** What the page change looks like: its direction, the link that was followed, and whether to move at all. */
export interface Travel { turn: Turn; link: Element | null; still: boolean }
let travel: Travel = { turn: 'open', link: null, still: true };
export const lastTravel = (): Travel => travel;

/** Position in the history of this tab, so that Back and Forward move in opposite directions. */
let step = 0;
const stepOf = (state: unknown): number => {
  const n: unknown = state && typeof state === 'object' && 'step' in state ? state.step : 0;
  return typeof n === 'number' ? n : 0;
};
const depth = (path: string): number => path.split('#')[0].split('/').filter(Boolean).length;
const listeners = new Set<() => void>();
const announce = (how: Arrival) => {
  arrival = how;
  listeners.forEach((listener) => listener());
};

export const arrivedBy = (): Arrival => arrival;

/** New pages start at the top; a reload or the Back button does not move the reader. */
export const scrollToTop = (): void => {
  if (arrival === 'link') window.scrollTo(0, 0);
};

const here = (): string => window.location.pathname + window.location.hash;

/** Opens a page of the site without loading it again from the server. */
export const navigate = (ref: string, { replace = false, turn, link = null }: { replace?: boolean; turn?: Turn; link?: Element | null } = {}): void => {
  const target = hrefOf(ref);
  travel = { turn: turn ?? (depth(target) < depth(here()) ? 'up' : 'open'), link, still: replace };
  if (replace) {
    window.history.replaceState({ step }, '', target);
  } else {
    if (here() === target) {
      window.scrollTo({ top: 0, behavior: scrollBehaviour() });
    } else {
      // Remembered so that Back returns to the same line
      window.history.replaceState({ y: window.scrollY, step }, '');
      step += 1;
      window.history.pushState({ step }, '', target);
    }
  }
  announce('link');
};

/** Calls back on every change of address, whoever made it. */
export const onNavigate = (listener: () => void): (() => void) => {
  step = stepOf(window.history.state);
  const back = (e: PopStateEvent) => {
    const now = stepOf(e.state);
    // A swipe on a phone has already moved the page: moving it again would show the change twice
    const swiped = 'hasUAVisualTransition' in e && e.hasUAVisualTransition === true;
    travel = { turn: now > step ? 'open' : 'up', link: null, still: swiped };
    step = now;
    announce('history');
  };
  listeners.add(listener);
  window.addEventListener('popstate', back);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', back);
  };
};
