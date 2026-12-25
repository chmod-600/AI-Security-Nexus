import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { keepInView, useScrollSpy } from '../utils/useScrollSpy';
import { scrollToTop } from '../utils/navigate';
import HashLink from './HashLink';

export interface DetailSection { id: string; title: string; body: React.ReactNode }
export interface DetailSibling { id: string; code: string; title: string; href: string }

/** One page of detail: neighbours and sections on the left, full text on the right. */
const DetailLayout: React.FC<{
  id: string;
  /** What the pages are: "risk", "test", "technique". */
  noun: string;
  group: string;
  index: { href: string; label: string };
  siblings: DetailSibling[];
  title: string;
  lead?: string;
  meta?: React.ReactNode;
  sections: DetailSection[];
  children?: React.ReactNode;
}> = ({ id, noun, group, index, siblings, title, lead, meta, sections, children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const reading = useScrollSpy(sections.map((s) => s.id));

  useEffect(() => {
    keepInView(sidebarRef.current, sidebarRef.current?.querySelector<HTMLElement>('[aria-current="location"]') ?? null);
  }, [reading]);
  useEffect(() => { scrollToTop(); }, [id]);

  const goTo = (section: string) => {
    setMenuOpen(false);
    document.getElementById(section)?.scrollIntoView({ block: 'start' });
  };
  const at = siblings.findIndex((s) => s.id === id);
  const current = siblings[at];
  const previous = siblings[at - 1];
  const following = siblings[at + 1];

  const contents = (
    <ul className="text-sm leading-5">
      <li><HashLink href={index.href} className="block py-2 text-slate-400 hover:text-ink lg:py-1.5">{index.label}</HashLink></li>
      {siblings.map((s) => {
        const open = s === current;
        return (
          <li key={s.id}>
            <HashLink href={s.href} aria-current={open ? 'page' : undefined} className={`grid gap-x-2 py-2 hover:text-ink lg:py-1.5 ${s.code.length > 7 ? '' : 'grid-cols-[3.7rem_minmax(0,1fr)]'} ${open ? 'font-semibold text-ink' : 'text-slate-400'}`}>
              <span className="font-mono text-xs font-normal leading-5 text-slate-500">{s.code}</span>{s.title}
            </HashLink>
            {open && (
              <ul className="mb-2 border-l border-slate-800">
                {sections.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => goTo(section.id)}
                      aria-current={reading === section.id ? 'location' : undefined}
                      className={`-ml-px block w-full border-l py-2 pl-3 text-left lg:py-1 ${reading === section.id ? 'border-cyan-500 font-medium text-cyan-400' : 'border-transparent text-slate-400 hover:text-ink'}`}
                    >
                      {section.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
      <div className="sticky top-14 z-20 -mx-4 border-b border-slate-800 bg-slate-950 px-4 md:-mx-8 md:px-8 lg:hidden">
        <button type="button" aria-expanded={menuOpen} aria-controls="detail-menu" onClick={() => setMenuOpen((o) => !o)} className="flex h-12 w-full items-center gap-2 text-left text-sm">
          <span className="shrink-0 font-medium text-ink">{current?.code ?? id}</span>
          <span className="min-w-0 flex-1 truncate text-slate-500">{sections.find((s) => s.id === reading)?.title}</span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {menuOpen && <nav id="detail-menu" aria-label="Contents" className="max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain pb-6">{contents}</nav>}
      </div>

      <aside ref={sidebarRef} className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] self-start overflow-y-auto overscroll-contain py-8 pr-2 lg:block">
        <p className="mb-3 font-semibold leading-snug text-ink">{group}</p>
        <nav aria-label="Contents">{contents}</nav>
      </aside>

      <article className="min-w-0 py-8">
        <header className="mb-10">
          <p className="font-mono text-sm text-slate-500">{id}</p>
          <h1 className="mt-1 break-words text-3xl font-semibold leading-tight text-ink md:text-4xl">{title}</h1>
          {lead && <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-400">{lead}</p>}
          {meta && <div className="mt-5">{meta}</div>}
        </header>

        <div className="space-y-12">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-label={s.title} className="scroll-mt-32 space-y-4 lg:scroll-mt-20">
              <h2 className="text-xl font-semibold leading-snug text-ink">{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>

        <nav aria-label={`Previous and next ${noun}`} className="mt-14 grid gap-4 border-t border-slate-800 pt-6 sm:grid-cols-2">
          {previous ? (
            <HashLink href={previous.href} className="group block">
              <span className="block text-sm text-slate-500">Previous</span>
              <span className="text-slate-200 group-hover:text-cyan-400">{previous.code} {previous.title}</span>
            </HashLink>
          ) : <span className="hidden sm:block" />}
          {following && (
            <HashLink href={following.href} className="group block sm:text-right">
              <span className="block text-sm text-slate-500">Next</span>
              <span className="font-medium text-ink group-hover:text-cyan-400">{following.code} {following.title}</span>
            </HashLink>
          )}
        </nav>
      </article>
      {children}
    </div>
  );
};

export default DetailLayout;
