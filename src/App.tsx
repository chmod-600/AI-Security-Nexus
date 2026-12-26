
import React, { useEffect, useLayoutEffect, useRef, useState, useMemo, Suspense, lazy } from 'react';
import { AppView, hrefForId } from './navigation';
import { pageTitle } from './pageTitle';
import { Place, placeAt } from './routing';
import { SITE_ORIGIN } from './site';
import { arrivedBy, lastTravel, navigate, onNavigate, scrollToTop } from './utils/navigate';
import { drawPage } from './motion/drawing';
import { skipLiveChange, watchLiveChanges } from './motion/liveChanges';
import { turnPage } from './motion/pageTurn';
import SiteHeader, { SectionNav } from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import HomeView from './components/HomeView';
import NotFound from './components/NotFound';
import SectionIndexView from './components/SectionIndexView';
import TopicView from './components/TopicView';
import ToolDetailModal from './components/ToolDetailModal';
import IncidentDetailModal from './components/IncidentDetailModal';
import { TEST_DATA, OWASP_TOP_10_DATA, OWASP_ML_TOP_10_DATA, OWASP_SAIF_THREATS_DATA, OWASP_MCP_TOP_10_DATA } from './data';
import { SecurityTool, RealWorldIncident, GlobalDomain } from './types';
import { testInDomain } from './utils/catalogue';

/** Brings the index of the whole site with it, so it loads when the search is first opened. */
const loadSearch = () => import('./components/GlobalSearchModal');
const GlobalSearchModal = lazy(loadSearch);
const StartView = lazy(() => import('./components/StartView'));
const TestList = lazy(() => import('./components/TestList'));
const TestDetail = lazy(() => import('./components/TestDetail'));
const ThreatModelling = lazy(() => import('./components/ThreatModelling'));
const OwaspTop10View = lazy(() => import('./components/OwaspTop10View'));
const AgenticTop10View = lazy(() => import('./components/AgenticTop10View'));
const SecureMcpGuideView = lazy(() => import('./components/SecureMcpGuideView'));
const DataSecurityPracticesView = lazy(() => import('./components/DataSecurityPracticesView'));
const GenAiDataSecurityView = lazy(() => import('./components/GenAiDataSecurityView'));
const RedTeamingManualView = lazy(() => import('./components/RedTeamingManualView'));
const SecuringAgenticAppsView = lazy(() => import('./components/SecuringAgenticAppsView'));
const AuditChecklistView = lazy(() => import('./components/AuditChecklistView'));
const ToolsDirectoryView = lazy(() => import('./components/ToolsDirectoryView'));
const IncidentsDirectoryView = lazy(() => import('./components/IncidentsDirectoryView'));
const MitreAtlasView = lazy(() => import('./components/MitreAtlasView'));

/** Code of each view, asked for as soon as a link to it is touched, so the page is there when it is opened. */
const VIEW_CODE: Partial<Record<AppView, () => Promise<unknown>>> = {
  start: () => import('./components/StartView'),
  tests: () => import('./components/TestList'),
  detail: () => import('./components/TestDetail'),
  'threat-model': () => import('./components/ThreatModelling'),
  'owasp-top10': () => import('./components/OwaspTop10View'),
  'owasp-ml-top10': () => import('./components/OwaspTop10View'),
  'owasp-saif-top10': () => import('./components/OwaspTop10View'),
  'owasp-mcp-top10': () => import('./components/OwaspTop10View'),
  'owasp-agent-top10': () => import('./components/AgenticTop10View'),
  'secure-mcp-guide': () => import('./components/SecureMcpGuideView'),
  'data-security-best-practices': () => import('./components/DataSecurityPracticesView'),
  'genai-data-security': () => import('./components/GenAiDataSecurityView'),
  'red-teaming-manual': () => import('./components/RedTeamingManualView'),
  'securing-agentic-apps': () => import('./components/SecuringAgenticAppsView'),
  'audit-checklist': () => import('./components/AuditChecklistView'),
  tools: () => import('./components/ToolsDirectoryView'),
  incidents: () => import('./components/IncidentsDirectoryView'),
  'mitre-atlas': () => import('./components/MitreAtlasView'),
};

const samePlace = (a: Place, b: Place) => a.view === b.view && a.pillar === b.pillar && a.id === b.id;

const ViewLoadingFallback = () => (
  <p role="status" data-loading="" className="mx-auto min-h-[60vh] max-w-6xl px-4 py-10 text-slate-500 md:px-8">Loading…</p>
);

/** These views turn their own pages, so moving inside one must not remount it. */
const SELF_PAGED_VIEWS: ReadonlySet<AppView> = new Set<AppView>([
  'start', 'secure-mcp-guide', 'genai-data-security', 'data-security-best-practices', 'red-teaming-manual', 'securing-agentic-apps', 'mitre-atlas',
]);

const decodeAnchor = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/** Before the page's own effects. While the HTML is written there is no page to move, and React would warn on each one. */
const useBeforeEffects = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** The first page arrives from the server with its title. Later pages set it when they are drawn. */
const PageHead: React.FC<{ place: Place }> = ({ place }) => {
  // A guide opened at one of its points then moves there by itself
  const view = useRef(place.view);
  useBeforeEffects(() => {
    if (view.current !== place.view || !SELF_PAGED_VIEWS.has(place.view)) scrollToTop();
    view.current = place.view;
  }, [place]);
  useEffect(() => {
    if (arrivedBy() === 'load') return;
    document.title = pageTitle(place, document.querySelector('main h1')?.textContent ?? '', document.querySelector<HTMLElement>('main [data-chapter]')?.dataset.chapter);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE_ORIGIN + window.location.pathname);
    const y: unknown = window.history.state?.y;
    if (arrivedBy() === 'history' && typeof y === 'number') window.scrollTo(0, y);
  }, [place]);
  // After the title and the scroll position, so that only what is on screen is drawn
  useEffect(() => {
    const page = document.querySelector('.app-content');
    return page ? drawPage(page, arrivedBy() === 'link') : undefined;
  }, [place]);
  return null;
};

const App: React.FC<{ initialPlace: Place }> = ({ initialPlace }) => {
  const [place, setPlace] = useState<Place>(initialPlace);
  /** A point inside the page, from the `#…` of the address. */
  const [anchor, setAnchor] = useState<string | null>(null);
  const [globalDomain, setGlobalDomain] = useState<GlobalDomain>('ALL');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeModalTool, setActiveModalTool] = useState<(SecurityTool & { mappedThreats?: string[] }) | null>(null);
  const [activeModalIncident, setActiveModalIncident] = useState<RealWorldIncident | null>(null);
  const { view: currentView, pillar: activePillar, id: pageId } = place;
  const selectedTest = currentView === 'detail' ? TEST_DATA.find((t) => t.id.toUpperCase() === pageId?.toUpperCase()) ?? null : null;
  /** Guides find both their pages and the points inside them by id. */
  const targetId = anchor ?? pageId;

  const shown = useRef<Place>(initialPlace);
  const shownPath = useRef('');

  // Small changes inside a page move too, and the code of a page is asked for when its link is touched
  useEffect(() => {
    const page = document.querySelector('.app-content');
    const stop = page ? watchLiveChanges(page) : undefined;
    const prepare = (e: Event) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (e.target instanceof Element && e.target.closest('[data-opens-search]')) loadSearch().catch(() => undefined);
      if (!link || link.origin !== window.location.origin || link.target) return;
      // A page that cannot be fetched now is asked for again when it is opened
      VIEW_CODE[placeAt(link.pathname).view]?.().catch(() => undefined);
    };
    const touches = ['pointerover', 'pointerdown', 'focusin'] as const;
    touches.forEach((name) => document.addEventListener(name, prepare, { passive: true }));
    return () => {
      stop?.();
      touches.forEach((name) => document.removeEventListener(name, prepare));
    };
  }, []);

  // The address decides what is shown. Links published before December 2026 look like `#/LLM01:2026`.
  useEffect(() => {
    const read = () => {
      const { pathname, hash } = window.location;
      if (hash.startsWith('#/')) {
        navigate(hash, { replace: true });
        return;
      }
      const next = placeAt(pathname);
      const show = () => {
        setPlace((now) => (samePlace(now, next) ? now : next));
        setAnchor(hash.length > 1 ? decodeAnchor(hash.slice(1)) : null);
      };
      const { turn, link, still } = lastTravel();
      skipLiveChange();
      if (still || samePlace(shown.current, next)) show();
      else void turnPage(show, { turn, link, ready: VIEW_CODE[next.view]?.(), leaving: shownPath.current });
      shown.current = next;
      shownPath.current = pathname;
      // A window left open would cover the new page
      setActiveModalTool(null);
      setActiveModalIncident(null);
      setIsSearchOpen(false);
    };
    const stop = onNavigate(read);
    read();
    return stop;
  }, []);

  // Global keyboard shortcut for search (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Mobile menu: Escape closes it and the page behind does not scroll
  useEffect(() => {
    if (!isSidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSidebarOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isSidebarOpen]);

  // Handle window resize to release mobile scroll lock on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  const filteredTests = useMemo(() => {
    const tests = TEST_DATA.filter((t) => testInDomain(t, globalDomain));
    return currentView === 'tests' && activePillar !== 'ALL' ? tests.filter((t) => t.pillar === activePillar) : tests;
  }, [currentView, activePillar, globalDomain]);

  const handleNavigateToOwasp = (id: string) => navigate(hrefForId(id));

  return (
    <div className="app-shell container-fluid flex min-h-screen flex-col bg-slate-950 font-sans text-slate-300">
      <SiteHeader
        currentView={currentView}
        activePillar={activePillar}
        onOpenSearch={() => setIsSearchOpen(true)}
        isOpen={isSidebarOpen}
        onOpen={() => setIsSidebarOpen(true)}
        onClose={() => setIsSidebarOpen(false)}
      />

      {isSearchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectTool={setActiveModalTool}
            onSelectIncident={setActiveModalIncident}
          />
        </Suspense>
      )}

      {/* Global Tool Detail Inspection Modal */}
      <ToolDetailModal 
        tool={activeModalTool} 
        onClose={() => setActiveModalTool(null)} 
        onNavigateToOwasp={handleNavigateToOwasp} 
      />

      {/* Global Incident Detail Inspection Modal */}
      <IncidentDetailModal 
        incident={activeModalIncident} 
        onClose={() => setActiveModalIncident(null)} 
        onNavigateToOwasp={handleNavigateToOwasp} 
      />
      
      <main className="app-main w-full flex-1">
        <SectionNav
          currentView={currentView}
          activePillar={activePillar}
          globalDomain={globalDomain}
          onSelectDomain={setGlobalDomain}
        />
        <div className="app-content">
          <Suspense fallback={<ViewLoadingFallback />}>
            <div 
              key={SELF_PAGED_VIEWS.has(currentView) ? currentView : `${currentView}-${activePillar}-${pageId ?? ''}`}
            >
              {currentView === 'dashboard' && <HomeView onOpenSearch={() => setIsSearchOpen(true)} />}

              {currentView === 'topics' && (
                pageId ? <TopicView topicId={pageId} /> : <SectionIndexView kind="topics" />
              )}

              {currentView === 'frameworks' && <SectionIndexView kind="frameworks" />}

              {currentView === 'guides' && <SectionIndexView kind="guides" />}

              {currentView === 'threat-model' && (
                <ThreatModelling globalDomain={globalDomain} />
              )}

              {currentView === 'audit-checklist' && (
                <AuditChecklistView globalDomain={globalDomain} />
              )}

              {currentView === 'tools' && (
                <ToolsDirectoryView slug={pageId} globalDomain={globalDomain} onSelectTool={setActiveModalTool} />
              )}

              {currentView === 'incidents' && (
                <IncidentsDirectoryView slug={pageId} globalDomain={globalDomain} onSelectIncident={setActiveModalIncident} />
              )}

              {currentView === 'mitre-atlas' && (
                <MitreAtlasView initialTechniqueId={pageId} />
              )}

              {currentView === 'owasp-top10' && (
                <OwaspTop10View 
                  initialExpandedId={pageId} 
                  data={OWASP_TOP_10_DATA}
                  title="OWASP Top 10 for LLM Applications (2026)"
                  description="Risks of applications built on large language models."
                  indexHref="#/owasp-top10"
                  sourceUrl="https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/"
                  onNavigateToOwasp={handleNavigateToOwasp}
                />
              )}

              {currentView === 'owasp-ml-top10' && (
                <OwaspTop10View 
                  initialExpandedId={pageId} 
                  data={OWASP_ML_TOP_10_DATA}
                  title="OWASP Machine Learning Security Top 10"
                  description="Risks of predictive models and the pipelines that train them."
                  indexHref="#/owasp-ml-top10"
                  sourceUrl="https://owasp.org/www-project-machine-learning-security-top-10/"
                  onNavigateToOwasp={handleNavigateToOwasp}
                />
              )}

              {currentView === 'owasp-agent-top10' && (
                <AgenticTop10View 
                  initialExpandedId={pageId} 
                  onNavigateToOwasp={handleNavigateToOwasp}
                />
              )}

              {currentView === 'owasp-saif-top10' && (
                <OwaspTop10View 
                  initialExpandedId={pageId} 
                  data={OWASP_SAIF_THREATS_DATA}
                  title="Google Secure AI Framework (SAIF) risks"
                  description="Fifteen risks across the AI lifecycle, from training data to live use."
                  indexHref="#/owasp-saif-top10"
                  sourceUrl="https://saif.google/secure-ai-framework/risks"
                  onNavigateToOwasp={handleNavigateToOwasp}
                />
              )}

              {currentView === 'owasp-mcp-top10' && (
                <OwaspTop10View 
                  initialExpandedId={pageId} 
                  data={OWASP_MCP_TOP_10_DATA}
                  title="OWASP Model Context Protocol (MCP) Top 10"
                  description="Risks of the servers and tools that connect models to your systems."
                  indexHref="#/owasp-mcp-top10"
                  sourceUrl="https://owasp.org/www-project-mcp-top-10/"
                  onNavigateToOwasp={handleNavigateToOwasp}
                />
              )}

              {currentView === 'start' && <StartView targetId={targetId} />}

              {currentView === 'secure-mcp-guide' && (
                <SecureMcpGuideView targetId={targetId} />
              )}

              {currentView === 'genai-data-security' && (
                <GenAiDataSecurityView targetId={targetId} />
              )}

              {currentView === 'data-security-best-practices' && (
                <DataSecurityPracticesView targetId={targetId} />
              )}

              {currentView === 'red-teaming-manual' && (
                <RedTeamingManualView targetId={targetId} />
              )}

              {currentView === 'securing-agentic-apps' && (
                <SecuringAgenticAppsView targetId={targetId} />
              )}

              {currentView === 'tests' && (
                <TestList tests={filteredTests} category={activePillar === 'ALL' ? 'Security tests' : `${activePillar} tests`} />
              )}

              {currentView === 'detail' && selectedTest && (
                <TestDetail key={selectedTest.id} test={selectedTest} onNavigateToOwasp={handleNavigateToOwasp} />
              )}

              {(currentView === 'not-found' || (currentView === 'detail' && !selectedTest)) && <NotFound />}

              <PageHead place={place} />
            </div>
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default App;

