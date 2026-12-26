import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import HashLink from '../HashLink';
import { keepInView, useScrollSpy } from '../../utils/useScrollSpy';
import { addressOf, hrefOf } from '../../routing';
import { SITE_ORIGIN } from '../../site';
import { arrivedBy, scrollToTop } from '../../utils/navigate';
import { scrollBehaviour } from '../../motion/settings';
import SlidingMark from '../../motion/SlidingMark';
import ContentsMenu from '../ContentsMenu';
import { ReadingBar } from '../ReadingProgress';
import { CopyButton, ExtLink } from './parts';
import { progressKey, sanitizeReadProgress } from './readProgress';
import {
  chapterOf, findTarget, hrefFor, pagesOf, searchGuide, searchTokens,
  GuideDoc, GuideHit, GuidePage,
} from './model';

const scrollToAnchor = (id: string, behavior: ScrollBehavior = 'auto') => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior });

/** Link inside the guide. Following the current address again still scrolls to its target. */
const GuideLink: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; onFollow?: () => void }> = ({ href, onFollow, ...rest }) => (
  <HashLink
    {...rest}
    href={href}
    onClick={(e) => {
      onFollow?.();
      const { anchor } = addressOf(href);
      const isHere = window.location.pathname + window.location.hash === hrefOf(href);
      if (isHere && anchor && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        scrollToAnchor(anchor, scrollBehaviour());
      }
    }}
  />
);

const Marked: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const tokens = searchTokens(query).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (tokens.length === 0) return <>{text}</>;
  return (
    <>
      {text.split(new RegExp(`(${tokens.join('|')})`, 'ig')).map((part, i) =>
        i % 2 === 1 ? <mark key={i} className="rounded-sm bg-cyan-900 text-ink">{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>)}
    </>
  );
};

const SearchField: React.FC<{ guide: GuideDoc; query: string; onChange: (q: string) => void }> = ({ guide, query, onChange }) => (
  <div className="relative">
    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
    <input
      type="text"
      value={query}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => { if (e.key === 'Escape') onChange(''); }}
      placeholder="Search this guide"
      aria-label={`Search ${guide.title}`}
      className="h-10 w-full rounded border border-slate-600 bg-slate-900 pl-9 pr-9 text-sm text-slate-200 placeholder:text-slate-500 focus:border-cyan-500"
    />
    {query && (
      <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-ink">
        <X className="h-4 w-4" />
      </button>
    )}
  </div>
);

const Results: React.FC<{ guide: GuideDoc; query: string; hits: GuideHit[]; onFollow: () => void }> = ({ guide, query, hits, onFollow }) => (
  <section aria-label="Search results">
    <p className="pb-3 text-sm text-slate-500" role="status">
      {hits.length === 0 ? `Nothing in this guide matches “${query.trim()}”.` : `${hits.length} ${hits.length === 1 ? 'section matches' : 'sections match'} “${query.trim()}”`}
    </p>
    <ul>
      {hits.map(({ chapter, page, section, snippet }) => (
        <li key={section.id} className="border-t border-slate-800">
          <GuideLink href={hrefFor(guide, section.id)} onFollow={onFollow} className="group block py-3">
            <span className="block text-sm text-slate-500">{page.title === chapter.title ? chapter.title : `${chapter.title} › ${page.title}`}</span>
            <span className="block font-medium text-ink group-hover:text-cyan-400"><Marked text={section.title} query={query} /></span>
            <span className="mt-0.5 block break-words text-sm text-slate-400"><Marked text={snippet} query={query} /></span>
          </GuideLink>
        </li>
      ))}
    </ul>
  </section>
);

interface ContentsProps {
  guide: GuideDoc;
  page: GuidePage;
  isRead: (page: GuidePage) => boolean;
  /** Section being read, followed while scrolling. */
  reading: string | null;
  onFollow: () => void;
}

/** Contents list: every chapter, the pages of the open chapter, the sections of the open page. */
const Contents: React.FC<ContentsProps> = ({ guide, page, isRead, reading, onFollow }) => {
  const open = chapterOf(guide, page);
  return (
    <ul className="text-sm leading-5">
      <li><GuideLink href={hrefFor(guide)} onFollow={onFollow} className="block py-2 lg:py-1.5 text-slate-400 hover:text-ink">Overview</GuideLink></li>
      {guide.chapters.map((chapter) => {
        const isOpen = chapter === open;
        const single = chapter.pages.length === 1;
        return (
          <li key={chapter.id}>
            <GuideLink
              href={hrefFor(guide, chapter.pages[0].id)}
              onFollow={onFollow}
              aria-current={single && isOpen ? 'page' : undefined}
              className={`block py-2 lg:py-1.5 hover:text-ink ${isOpen ? (single ? 'font-medium text-cyan-400' : 'font-semibold text-ink') : 'text-slate-400'}`}
            >
              {chapter.title}
              {single && isRead(chapter.pages[0]) && <ReadMark />}
            </GuideLink>
            {isOpen && (
              <ul className="relative mb-2 border-l border-slate-800">
                {chapter.pages.map((p) => (
                  <li key={p.id}>
                    {!single && (
                      <GuideLink
                        href={hrefFor(guide, p.id)}
                        onFollow={onFollow}
                        aria-current={p === page ? 'page' : undefined}
                        className={`-ml-px block border-l py-2 lg:py-1.5 pl-3 ${p === page ? (p.sections.length > 1 ? 'border-transparent font-semibold text-ink' : 'border-transparent font-medium text-cyan-400') : 'border-transparent text-slate-400 hover:text-ink'}`}
                      >
                        {p.title}
                        {isRead(p) && <ReadMark />}
                      </GuideLink>
                    )}
                    {p === page && p.sections.length > 1 && (
                      <ul className="pb-1">
                        {p.sections.map((s) => (
                          <li key={s.id}>
                            <GuideLink href={hrefFor(guide, s.id)} onFollow={onFollow} aria-current={reading === s.id ? 'location' : undefined} className={`-ml-px block border-l py-1.5 lg:py-1 ${single ? 'pl-3' : 'pl-6'} ${reading === s.id ? 'border-transparent font-medium text-cyan-400' : 'border-transparent text-slate-500 hover:text-ink'}`}>{s.title}</GuideLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
                <SlidingMark on={page.sections.length > 1 ? '[aria-current="location"]' : '[aria-current="page"]'} watch={`${page.id} ${reading}`} side="left" />
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
};

const ReadMark: React.FC = () => (
  <>
    <Check className="ml-1.5 inline h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
    <span className="sr-only"> (read)</span>
  </>
);

const Attribution: React.FC<{ guide: GuideDoc; full?: boolean }> = ({ guide, full }) => (!guide.sourceUrl || !guide.license ? (
  <p className="max-w-prose text-sm leading-6 text-slate-500">{guide.changes}</p>
) : (
  <p className="max-w-prose text-sm leading-6 text-slate-500">
    Adapted from <ExtLink href={guide.sourceUrl}>{guide.title} ({guide.edition})</ExtLink> by the {guide.publisher},
    under <ExtLink href={guide.license.url}>{guide.license.name}</ExtLink>.
    {full && <> {guide.changes} {guide.disclaimer}</>}
  </p>
));

const GuideReader: React.FC<{ guide: GuideDoc; targetId?: string | null }> = ({ guide, targetId }) => {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const pages = useMemo(() => pagesOf(guide), [guide]);
  const storageKey = progressKey(guide.route);

  // Read after the first paint: the page arrives already drawn, without what this browser remembers
  const [readIds, setReadIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setReadIds(sanitizeReadProgress(JSON.parse(saved), new Set(pages.flatMap((p) => p.sections.map((s) => s.id)))));
    } catch {
      // storage unavailable or damaged: nothing is marked as read
    }
  }, [storageKey, pages]);
  const saveRead = (ids: string[]) => {
    setReadIds(ids);
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      // storage unavailable: progress lasts until the page is closed
    }
  };
  const isRead = (p: GuidePage) => p.sections.every((s) => readIds.includes(s.id));
  const toggleRead = (p: GuidePage) => {
    const ids = p.sections.map((s) => s.id);
    saveRead(isRead(p) ? readIds.filter((id) => !ids.includes(id)) : [...new Set([...readIds, ...ids])]);
  };

  /** Going on to the next page means this one is finished. The button still takes it back. */
  const finish = (p: GuidePage) => { if (!isRead(p)) toggleRead(p); };
  const partsOf = (open: GuidePage | null) => guide.chapters.filter((c) => !c.lookup).map((c) => ({
    id: c.id, read: c.pages.filter(isRead).length, total: c.pages.length, current: open !== null && c.pages.includes(open),
  }));

  const target = findTarget(guide, targetId);
  const page = target?.page ?? null;
  const anchor = target?.anchor ?? null;
  const lastPage = useRef<GuidePage | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setQuery('');
    // A point of the page being read is reached by scrolling; a new page opens already there
    const samePage = lastPage.current === page && arrivedBy() === 'link';
    lastPage.current = page;
    if (anchor) scrollToAnchor(anchor, samePage ? scrollBehaviour() : 'auto');
    else scrollToTop();
  }, [targetId, anchor, page]);

  // The contents list follows the reader: the current section is marked and stays in view.
  const reading = useScrollSpy(page ? page.sections.map((x) => x.id) : []);
  useEffect(() => {
    const box = sidebarRef.current;
    keepInView(box, box?.querySelector<HTMLElement>('[aria-current="location"]') ?? box?.querySelector<HTMLElement>('[aria-current="page"]') ?? null);
  }, [page, reading]);

  const searching = query.trim().length >= 2;
  const hits = useMemo(() => searchGuide(guide, query), [guide, query]);
  const follow = () => { setMenuOpen(false); setQuery(''); };
  const results = <Results guide={guide} query={query} hits={hits} onFollow={follow} />;

  if (!page) {
    const readCount = pages.filter(isRead).length;
    const next = pages.find((p) => !isRead(p));
    const tools = pages.flatMap((p) => p.tools ?? []);
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <header className="max-w-3xl">
          <p className="text-sm text-slate-500">{guide.publisher}, {guide.edition}</p>
          <h1 className="mt-1 text-3xl font-semibold text-ink md:text-4xl">{guide.title}</h1>
          <p className="mt-3 text-lg leading-8 text-slate-400">{guide.intro}</p>
          {guide.sourceUrl && <p className="mt-3 text-sm"><ExtLink href={guide.sourceUrl}>Read the original publication</ExtLink></p>}
          {guide.notice && <div className="mt-6">{guide.notice}</div>}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1"><SearchField guide={guide} query={query} onChange={setQuery} /></div>
            {next && (
              <GuideLink href={hrefFor(guide, next.id)} className="flex h-10 shrink-0 items-center justify-center rounded bg-cyan-500 px-4 text-sm font-medium text-slate-950 hover:bg-cyan-600">
                {readCount > 0 ? 'Continue reading' : 'Start reading'}
              </GuideLink>
            )}
          </div>
          <ReadingBar parts={partsOf(null)} className="mt-6 flex" />
          {readCount > 0 && (
            <p className="mt-3 text-sm text-slate-500">
              {readCount} of {pages.length} pages marked as read.{' '}
              <button type="button" onClick={() => saveRead([])} className="text-cyan-400 hover:underline">Reset</button>
            </p>
          )}
        </header>

        {searching ? <div className="mt-8 max-w-3xl">{results}</div> : (
          <>
            <section aria-label="Contents" className="mt-10">
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {guide.chapters.map((chapter) => {
                  const done = chapter.pages.filter(isRead).length;
                  const total = chapter.pages.length;
                  return (
                    <li key={chapter.id}>
                      <GuideLink href={hrefFor(guide, chapter.pages[0].id)} className="group flex h-full flex-col rounded border border-slate-800 bg-slate-900 p-4 hover:border-cyan-500">
                        <h2 className="font-semibold leading-snug text-ink group-hover:text-cyan-400">{chapter.title}</h2>
                        {chapter.tagline && <span className="mt-1.5 block text-sm leading-6 text-slate-400">{chapter.tagline}</span>}
                        <span className="mt-auto block pt-4 text-sm text-slate-500">
                          {done === total ? <>Read<Check className="ml-1.5 inline h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /></> : `${total} ${total === 1 ? 'page' : 'pages'}${done > 0 ? `, ${done} read` : ''}`}
                        </span>
                        <span aria-hidden="true" className="mt-2 block h-1 rounded bg-slate-800">
                          <span className={`block h-1 rounded ${done === total ? 'bg-emerald-500' : 'bg-cyan-500'}`} style={{ width: `${(done / total) * 100}%` }} />
                        </span>
                      </GuideLink>
                    </li>
                  );
                })}
              </ol>

              <details className="group mt-8 border-t border-slate-800">
                <summary className="flex cursor-pointer list-none items-center gap-2 py-4 font-semibold text-ink hover:text-cyan-400 [&::-webkit-details-marker]:hidden">
                  <ChevronDown className="h-4 w-4 -rotate-90 text-slate-500 transition-transform group-open:rotate-0" aria-hidden="true" />All pages
                </summary>
                <div className="gap-x-10 pb-6 sm:columns-2">
                  {guide.chapters.map((chapter) => (
                    <div key={chapter.id} className="mb-5 break-inside-avoid">
                      <h3 className="text-sm text-slate-500">{chapter.title}</h3>
                      <ul>
                        {(chapter.pages.length === 1 ? chapter.pages[0].sections : chapter.pages).map((item) => (
                          <li key={item.id}><GuideLink href={hrefFor(guide, item.id)} className="block py-1 text-slate-200 hover:text-cyan-400">{item.title}</GuideLink></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            </section>

            {(tools.length > 0 || guide.related) && (
              <div className="grid gap-x-10 gap-y-6 border-t border-slate-800 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                {tools.length > 0 && (
                  <>
                    <h2 className="text-lg font-semibold text-ink">Interactive tools</h2>
                    <ul className="gap-x-8 sm:columns-2">
                      {tools.map((t) => (
                        <li key={t.id} className="break-inside-avoid"><GuideLink href={hrefFor(guide, t.id)} className="block py-1 text-slate-200 hover:text-cyan-400">{t.label}</GuideLink></li>
                      ))}
                    </ul>
                  </>
                )}
                {guide.related && (
                  <>
                    <h2 className="text-lg font-semibold text-ink">Related on this site</h2>
                    <ul>
                      {guide.related.map((r) => <li key={r.href}><HashLink href={r.href} className="block py-1 text-slate-200 hover:text-cyan-400">{r.label}</HashLink></li>)}
                    </ul>
                  </>
                )}
              </div>
            )}
            <footer className="border-t border-slate-800 pt-5"><Attribution guide={guide} full /></footer>
          </>
        )}
      </div>
    );
  }

  const index = pages.indexOf(page);
  const previous = pages[index - 1];
  const following = pages[index + 1];
  const chapter = chapterOf(guide, page);
  const alone = page.sections.length === 1;
  const read = isRead(page);

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
      {/* Mobile: contents and search stay one tap away while reading */}
      <div className="contents-bar sticky top-14 z-20 -mx-4 border-b border-slate-800 bg-slate-950 px-4 md:-mx-8 md:px-8 lg:hidden">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="guide-menu"
          onClick={() => setMenuOpen((o) => !o)}
          className="flex h-12 w-full items-center gap-2 text-left text-sm"
        >
          <span className="shrink-0 font-medium text-ink">Contents</span>
          <span className="min-w-0 flex-1 truncate text-slate-500">{(page.sections.length > 1 && page.sections.find((x) => x.id === reading)?.title) || page.title}</span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <ReadingBar parts={partsOf(page)} className="-mt-1 flex pb-2" />
        {menuOpen && (
          <ContentsMenu id="guide-menu" label="Guide contents" className="space-y-3 pt-1">
            <SearchField guide={guide} query={query} onChange={setQuery} />
            {searching ? results : <Contents guide={guide} page={page} isRead={isRead} reading={reading} onFollow={follow} />}
          </ContentsMenu>
        )}
      </div>

      <aside ref={sidebarRef} className="contents-side sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] self-start overflow-y-auto overscroll-contain py-8 pr-2 lg:block">
        <p className="mb-3 font-semibold leading-snug text-ink">{guide.title}</p>
        <SearchField guide={guide} query={query} onChange={setQuery} />
        <nav aria-label="Guide contents" className="mt-4">
          <Contents guide={guide} page={page} isRead={isRead} reading={reading} onFollow={follow} />
        </nav>
      </aside>

      <div className="min-w-0 pb-8 pt-8 lg:pt-3">
        <ReadingBar parts={partsOf(page)} className="guide-progress sticky top-14 z-10 mb-3 hidden h-9 bg-slate-950 lg:flex" />
        {searching && <div className="hidden lg:block">{results}</div>}
        <article className={searching ? 'lg:hidden' : undefined}>
          <header className="mb-8">
            <p data-chapter={chapter.title} className="text-sm text-slate-500">
              <GuideLink href={hrefFor(guide)} className="hover:text-ink hover:underline">{guide.title}</GuideLink>
              {chapter.title !== page.title && <> › {chapter.title}</>}
            </p>
            <h1 className="mt-1 text-2xl font-semibold leading-tight text-ink md:text-3xl">{page.title}</h1>
            {alone && page.sections[0].summary && <p className="mt-3 max-w-prose text-lg leading-8 text-slate-400">{page.sections[0].summary}</p>}
          </header>

          <div className="space-y-12">
            {page.sections.map((section) => (
              <section key={section.id} id={section.id} aria-label={alone ? page.title : section.title} className="scroll-mt-36 space-y-4 lg:scroll-mt-28">
                {!alone && (
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h2 className="min-w-0 text-xl font-semibold leading-snug text-ink">{section.title}</h2>
                      <CopyButton label="Copy link" text={`${SITE_ORIGIN}${hrefOf(hrefFor(guide, section.id))}`} />
                    </div>
                    {section.summary && <p className="mt-1 max-w-prose leading-7 text-slate-500">{section.summary}</p>}
                  </div>
                )}
                {section.render()}
              </section>
            ))}
          </div>

          <footer className="mt-14 space-y-6 border-t border-slate-800 pt-6">
            <button type="button" aria-pressed={read} onClick={() => toggleRead(page)} className="inline-flex items-center gap-2 rounded border border-slate-600 px-3 py-2 text-sm text-slate-200 hover:border-cyan-500">
              <Check key={String(read)} className={`h-4 w-4 ${read ? 'animate-pop text-emerald-400' : 'text-slate-500'}`} aria-hidden="true" />
              {read ? 'Read' : 'Mark as read'}
            </button>
            <nav aria-label="Previous and next page" className="grid gap-4 sm:grid-cols-2">
              {previous ? (
                <GuideLink href={hrefFor(guide, previous.id)} rel="prev" className="group block">
                  <span className="block text-sm text-slate-500">Previous</span>
                  <span className="text-slate-200 group-hover:text-cyan-400">{previous.title}</span>
                </GuideLink>
              ) : <span className="hidden sm:block" />}
              {following && (
                <GuideLink href={hrefFor(guide, following.id)} rel="next" onFollow={() => finish(page)} className="group block sm:text-right">
                  <span className="block text-sm text-slate-500">Next</span>
                  <span className="font-medium text-ink group-hover:text-cyan-400">{following.title}</span>
                </GuideLink>
              )}
            </nav>
            <Attribution guide={guide} />
          </footer>
        </article>
      </div>
    </div>
  );
};

export default GuideReader;
