import React from 'react';
import { hrefOf } from '../routing';
import { navigate } from '../utils/navigate';

type HashLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string };

/**
 * In-app link. It takes a reference (`#/LLM01:2026`) and draws a real anchor with the public
 * address, so search engines, open-in-new-tab, copy link and the keyboard all work.
 * A plain click opens the page without loading the site again.
 */
const HashLink: React.FC<HashLinkProps> = ({ href, onClick, children, ...rest }) => (
  <a
    {...rest}
    href={hrefOf(href)}
    onClick={(e) => {
      onClick?.(e);
      const opensElsewhere = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
      if (e.defaultPrevented || opensElsewhere) return;
      e.preventDefault();
      navigate(href, { link: e.currentTarget, turn: rest.rel === 'next' || rest.rel === 'prev' ? rest.rel : undefined });
    }}
  >
    {children}
  </a>
);

export default HashLink;
