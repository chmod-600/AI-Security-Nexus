import { canMove, EASE_OUT } from './settings';

/**
 * Pictures draw themselves one step at a time, in reading order, when they come on screen: the order
 * is the explanation. The HTML never hides anything. Only this code holds back a step that is still
 * below the screen, and it lets go of all of them before printing.
 */
const STEP = 90;
const CARD = 26;
let held = new Map<Element, Animation>();
let watcher: IntersectionObserver | null = null;

const letGo = () => {
  watcher?.disconnect();
  held.forEach((a) => a.cancel());
  held = new Map();
};

const isIn = (el: Element) => {
  const box = el.getBoundingClientRect();
  return box.height > 0 && box.top < window.innerHeight && box.bottom > 0;
};

const LISTS = 'ol, ul, .grid, tbody';
const stepsOf = (picture: Element): Element[] => {
  if (picture.querySelector('pre')) return [];
  const lists = [picture, ...picture.querySelectorAll(LISTS)].filter((l) => l.matches(LISTS) && l.children.length > 1);
  const outer = lists.filter((l) => !lists.some((other) => other !== l && other.contains(l)));
  return outer.flatMap((l) => [...l.children]);
};

const first = (el: Element): Keyframe =>
  (el.hasAttribute('data-bar') ? { transform: 'scaleX(0)' } : { opacity: 0, transform: 'translateY(10px)' });

/** Called once for every page, after it is drawn. `fresh` is false when the page was already on screen or is being returned to. */
export const drawPage = (root: Element, fresh: boolean): (() => void) => {
  letGo();
  if (!canMove()) return letGo;

  const pictures = [...root.querySelectorAll('figure, [data-draw]')].filter((f) => !f.parentElement?.closest('figure, [data-draw]'));
  const steps = pictures.flatMap((p) => [...stepsOf(p), ...p.querySelectorAll('[data-bar]')]);
  for (const el of steps) {
    if (isIn(el) && !fresh) continue;
    const move = el.animate([first(el), {}], { duration: el.hasAttribute('data-bar') ? 600 : 380, easing: EASE_OUT, fill: 'backwards' });
    move.pause();
    held.set(el, move);
  }
  if (held.size > 0) {
    watcher = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
        const move = held.get(target);
        watcher?.unobserve(target);
        held.delete(target);
        if (!move) return;
        move.effect?.updateTiming({ delay: Math.min(i, 8) * STEP });
        move.play();
      });
    }, { rootMargin: '0px 0px -4% 0px' });
    held.forEach((_, el) => watcher?.observe(el));
  }

  if (fresh) {
    [...root.querySelectorAll('ul.grid > li, ol.grid > li')].filter((el) => !el.closest('figure, [data-draw]') && isIn(el)).slice(0, 24)
      .forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(10px)' }, {}], { duration: 340, delay: 40 + i * CARD, easing: EASE_OUT, fill: 'backwards' }));
  }

  window.addEventListener('beforeprint', letGo);
  return () => {
    window.removeEventListener('beforeprint', letGo);
    letGo();
  };
};
