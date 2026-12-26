import React, { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { GlobalDomain } from '../types';
import {
  ActivePillarKey, AppView, DOMAIN_FILTERED_VIEWS, NAV_SECTIONS, isActivePage, sectionForView,
} from '../navigation';
import { Theme, applyTheme, currentTheme } from '../utils/theme';
import { turnTheme } from '../motion/pageTurn';
import { useLeave } from '../motion/useLeave';
import HashLink from './HashLink';
import Logo from './Logo';

const DOMAIN_OPTIONS: { id: GlobalDomain; label: string }[] = [
  { id: 'ALL', label: 'All systems' },
  { id: 'LLM', label: 'LLM applications' },
  { id: 'AGENT', label: 'Agents' },
  { id: 'MCP', label: 'MCP' },
  { id: 'ML', label: 'Machine learning' },
];

/** The menu of phones, as wide as the screen. It slides in from the side, its groups follow, and it slides out when it closes. */
const Drawer: React.FC<{ currentView: AppView; activePillar: ActivePillarKey; onClose: () => void }> = ({ currentView, activePillar, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useLeave(ref, 'drawer');
  // The button is still off the screen here: a plain focus makes Safari scroll the whole menu to the left to show it
  useEffect(() => { close.current?.focus({ preventScroll: true }); }, []);
  return (
    <div ref={ref} className="fixed inset-0 z-40 overflow-clip md:hidden">
      <div data-shade="" className="animate-modal-backdrop absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <nav
        id="primary-navigation"
        aria-label="All pages"
        className="site-drawer animate-drawer absolute inset-0 overflow-y-auto overscroll-contain bg-slate-900"
      >
        <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-900 px-4">
          <span className="font-medium text-ink">Menu</span>
          <button ref={close} type="button" onClick={onClose} aria-label="Close navigation menu" className="mobile-menu-button text-slate-400">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <ul className="px-2 py-1">
          {NAV_SECTIONS.map((section, i) => (
            <li key={section.id} style={{ animationDelay: `${60 + i * 45}ms` }} className="animate-drawer-item border-b border-slate-800 py-2 last:border-0">
              <HashLink href={section.href} onClick={onClose} className="block px-2 py-2 font-medium text-ink">
                {section.label}
              </HashLink>
              <div className="grid grid-cols-2 gap-x-2">
                {section.pages.map((page) => {
                  const active = isActivePage(page, currentView, activePillar);
                  return (
                    <HashLink
                      key={page.href}
                      href={page.href}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-11 items-center rounded px-2 py-1.5 text-sm ${active ? 'bg-cyan-950 text-cyan-400' : 'text-slate-400'}`}
                    >
                      {page.label}
                    </HashLink>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

interface SiteHeaderProps {
  currentView: AppView;
  activePillar: ActivePillarKey;
  onOpenSearch: () => void;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const SiteHeader: React.FC<SiteHeaderProps> = ({ currentView, activePillar, onOpenSearch, isOpen, onOpen, onClose }) => {
  const [theme, setTheme] = useState<Theme>('light');
  // The theme is set on the page before React starts; the button learns it afterwards
  useEffect(() => { setTheme(currentTheme()); }, []);
  const activeSection = sectionForView(currentView);
  const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
  const [turned, setTurned] = useState(false);

  const toggleTheme = (e: React.MouseEvent) => {
    void turnTheme(() => {
      applyTheme(nextTheme);
      setTheme(nextTheme);
      setTurned(true);
    }, e.currentTarget);
  };

  return (
    <>
      <header className="site-header fixed inset-x-0 top-0 z-30 border-b border-slate-800 bg-slate-900">
        <div className="mx-auto flex h-14 max-w-6xl items-center px-4 min-[360px]:gap-2 md:px-8">
          <HashLink href="#/dashboard" className="mr-auto flex items-center gap-2.5 font-semibold text-ink md:mr-8">
            <Logo className="h-6 w-auto shrink-0" />
            <span className="whitespace-nowrap max-[359px]:text-sm">AI Security Nexus</span>
          </HashLink>

          <nav aria-label="Main" className="hidden h-full md:mr-auto md:flex">
            {NAV_SECTIONS.map((section) => {
              const active = section.id === activeSection?.id;
              return (
                <HashLink
                  key={section.id}
                  href={section.href}
                  aria-current={active ? 'true' : undefined}
                  className={`relative flex h-full items-center px-3 text-sm ${active ? 'font-medium text-ink' : 'text-slate-400 hover:text-ink'}`}
                >
                  {section.label}
                  {active && <span aria-hidden="true" className="nav-mark absolute inset-x-0 bottom-0 h-0.5 bg-cyan-500" />}
                </HashLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenSearch}
            data-opens-search=""
            aria-label="Search"
            className="mobile-menu-button gap-2 text-sm text-slate-400 hover:text-ink lg:min-h-0 lg:w-52 lg:justify-start lg:rounded lg:border lg:border-slate-700 lg:px-3 lg:py-1.5"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="ml-auto hidden font-sans text-xs text-slate-500 lg:inline">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${nextTheme} theme`}
            title={`Switch to ${nextTheme} theme`}
            className="mobile-menu-button text-slate-400 hover:text-ink"
          >
            {theme === 'dark'
              ? <Sun key="sun" className={`h-4 w-4 ${turned ? 'animate-pop' : ''}`} aria-hidden="true" />
              : <Moon key="moon" className={`h-4 w-4 ${turned ? 'animate-pop' : ''}`} aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={onOpen}
            aria-label="Open navigation menu"
            aria-controls="primary-navigation"
            aria-expanded={isOpen}
            className="mobile-menu-button text-slate-400 hover:text-ink md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {isOpen && <Drawer currentView={currentView} activePillar={activePillar} onClose={onClose} />}
    </>
  );
};

interface SectionNavProps {
  currentView: AppView;
  activePillar: ActivePillarKey;
  globalDomain: GlobalDomain;
  onSelectDomain: (domain: GlobalDomain) => void;
}

/** Pages of the current section, plus the system filter on the views it applies to. */
export const SectionNav: React.FC<SectionNavProps> = ({ currentView, activePillar, globalDomain, onSelectDomain }) => {
  const section = sectionForView(currentView);
  const pagesRef = useRef<HTMLElement>(null);

  // On narrow screens the row scrolls sideways: keep the current page in view.
  useEffect(() => {
    const row = pagesRef.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && active) {
      const offset = active.getBoundingClientRect().left - row.getBoundingClientRect().left;
      row.scrollLeft += offset - (row.clientWidth - active.offsetWidth) / 2;
    }
  }, [currentView, activePillar]);

  if (!section || section.pages.length === 0) return null;

  return (
    <div className="section-nav border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex max-w-6xl flex-col px-4 md:flex-row md:items-center md:justify-between md:gap-6 md:px-8">
        <nav ref={pagesRef} aria-label={`${section.label} pages`} className="scrollbar-hide -mx-4 flex min-w-0 overflow-x-auto px-4 md:mx-0 md:px-0">
          {section.pages.map((page) => {
            const active = isActivePage(page, currentView, activePillar);
            return (
              <HashLink
                key={page.href}
                href={page.href}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 whitespace-nowrap py-2.5 pr-5 text-sm ${active ? 'font-medium text-cyan-400' : 'text-slate-400 hover:text-ink'}`}
              >
                <span className="relative block">
                  {page.label}
                  {active && <span aria-hidden="true" className="section-mark absolute inset-x-0 -bottom-2.5 h-0.5 bg-cyan-500" />}
                </span>
              </HashLink>
            );
          })}
        </nav>
        {DOMAIN_FILTERED_VIEWS.has(currentView) && (
          <label className="flex shrink-0 items-center gap-2 pb-2.5 text-sm text-slate-500 md:pb-0">
            Show
            <select
              id="domain-select"
              value={globalDomain}
              onChange={(e) => onSelectDomain(e.target.value as GlobalDomain)}
              aria-label="Filter by type of system"
              className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-slate-200"
            >
              {DOMAIN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
};

export default SiteHeader;
