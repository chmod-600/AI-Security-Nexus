import { hrefOf } from '../routing';

/** How the current page was reached. A page that was just loaded keeps the browser's own scroll position. */
type Arrival = 'load' | 'link' | 'history';
let arrival: Arrival = 'load';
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
export const navigate = (ref: string, { replace = false } = {}): void => {
  const target = hrefOf(ref);
  if (replace) {
    window.history.replaceState(null, '', target);
  } else {
    if (here() === target) {
      window.scrollTo(0, 0);
    } else {
      // Remembered so that Back returns to the same line
      window.history.replaceState({ y: window.scrollY }, '');
      window.history.pushState(null, '', target);
    }
  }
  announce('link');
};

/** Calls back on every change of address, whoever made it. */
export const onNavigate = (listener: () => void): (() => void) => {
  const back = () => announce('history');
  listeners.add(listener);
  window.addEventListener('popstate', back);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', back);
  };
};
