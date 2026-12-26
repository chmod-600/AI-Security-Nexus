import { RefObject, useEffect, useLayoutEffect } from 'react';
import { canMove, EASE_IN, QUICK } from './settings';

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;
export type Leaving = 'dialog' | 'drawer' | 'menu';

const PARTS: Record<Leaving, [string | null, Keyframe][]> = {
  dialog: [[null, { opacity: 0 }], ['[data-card]', { transform: 'translateY(8px) scale(0.98)' }]],
  drawer: [['[data-shade]', { opacity: 0 }], ['nav', { transform: 'translateX(100%)' }]],
  menu: [[null, { clipPath: 'inset(0 0 100% 0)' }]],
};

const without = (el: Element) => {
  // A copy would play its entrance again
  el.classList.remove(...[...el.classList].filter((name) => name.startsWith('animate-')));
  ['id', 'role', 'aria-live', 'aria-modal', 'aria-labelledby'].forEach((name) => el.removeAttribute(name));
};

/**
 * Closing is as gentle as opening. React removes the element at once, so nothing waits for the
 * animation: what leaves the screen is a picture of it that cannot be clicked, focused or read aloud.
 */
export const useLeave = (ref: RefObject<HTMLElement | null>, kind: Leaving): void => {
  useBeforePaint(() => {
    const el = ref.current;
    return () => {
      if (!el || !canMove()) return;
      const box = el.getBoundingClientRect();
      const ghost = el.cloneNode(true) as HTMLElement;
      const scrolled = [el, ...el.querySelectorAll('*')].map((n, i) => [i, n.scrollTop] as const).filter(([, top]) => top > 0);
      queueMicrotask(() => {
        if (el.isConnected || box.height === 0) return;
        const all = [ghost, ...ghost.querySelectorAll('*')];
        all.forEach(without);
        ghost.setAttribute('aria-hidden', 'true');
        ghost.setAttribute('inert', '');
        ghost.dataset.ghost = '';
        if (kind === 'menu') Object.assign(ghost.style, { position: 'fixed', top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px`, zIndex: '20' });
        document.querySelectorAll('body > [data-ghost]').forEach((old) => old.remove());
        document.body.append(ghost);
        scrolled.forEach(([i, top]) => { all[i].scrollTop = top; });
        const moves = PARTS[kind].map(([part, to]) =>
          (part ? ghost.querySelector(part) : ghost)?.animate([{}, to], { duration: QUICK + 40, easing: EASE_IN, fill: 'forwards' }).finished);
        void Promise.allSettled(moves).then(() => ghost.remove());
      });
    };
  }, [ref, kind]);
};
