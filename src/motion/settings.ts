/** One rhythm for the whole site. The same values are CSS variables in index.css. */
export const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
export const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
export const QUICK = 160;
export const CALM = 280;

/** False on the server, and for people who asked their device for less movement. */
export const canMove = (): boolean =>
  typeof window !== 'undefined' && typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function'
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth for people who like movement, a direct jump for the others. */
export const scrollBehaviour = (): ScrollBehavior => (canMove() ? 'smooth' : 'auto');
