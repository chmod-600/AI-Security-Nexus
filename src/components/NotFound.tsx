import React from 'react';
import HashLink from './HashLink';

/** Shown for an address that does not exist, here and by the server. */
const NotFound: React.FC<{ what?: string; list?: { href: string; label: string } }> = ({
  what = 'page', list = { href: '#/topics', label: 'Browse by topic' },
}) => (
  <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
    <h1 className="text-3xl font-semibold text-ink">There is no such {what}</h1>
    <p className="mt-3 max-w-prose text-lg leading-8 text-slate-400">The link may be old or mistyped. Use the search at the top, or start from one of these.</p>
    <ul className="mt-6 space-y-2">
      {[list, { href: '#/dashboard', label: 'Home page' }].map((l) => (
        <li key={l.href}><HashLink href={l.href} className="text-cyan-400 hover:underline">{l.label}</HashLink></li>
      ))}
    </ul>
  </div>
);

export default NotFound;
