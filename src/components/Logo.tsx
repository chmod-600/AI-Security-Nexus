import React from 'react';

/** The two strokes of the mark. The same outlines are in public/favicon.svg and in the loading screen of index.html. */
export const LOGO_PATHS = [
  'M456 409 690 619V693L517 534V790L456 736Z',
  'M736 464 797 518V844H714L567 713V638L736 797Z',
] as const;

/** The mark without its tile: it takes the text colours, so it reads on both themes. Always next to the site name. */
const Logo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="456 409 341 435" className={className} aria-hidden="true" focusable="false">
    <path className="fill-ink" d={LOGO_PATHS[0]} />
    <path className="fill-slate-400" d={LOGO_PATHS[1]} />
  </svg>
);

export default Logo;
