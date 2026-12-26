import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MITRE_ATLAS_TECHNIQUE_INDEX } from '../data/data_mitre_atlas_index';
import { RealWorldIncident, SecurityTool } from '../types';
import { SEARCH_GROUPS, SearchGroup, SearchItem, atlasItems, getSearchIndex, search } from '../utils/searchIndex';
import { navigate } from '../utils/navigate';
import Dialog from './Dialog';
import SlidingMark from '../motion/SlidingMark';

// The full ATLAS catalogue is megabytes, so its text arrives on demand; codes and names work at once.
const ATLAS_NAMES = atlasItems(MITRE_ATLAS_TECHNIQUE_INDEX);
let atlasFull: SearchItem[] | null = null;

interface SearchProps {
  onClose: () => void;
  onSelectTool: (tool: SecurityTool) => void;
  onSelectIncident: (incident: RealWorldIncident) => void;
}

export const SearchPanel: React.FC<SearchProps & { initialQuery?: string }> = ({ onClose, onSelectTool, onSelectIncident, initialQuery = '' }) => {
  const [query, setQuery] = useState(initialQuery);
  const [group, setGroup] = useState<SearchGroup | 'all'>('all');
  const [active, setActive] = useState(0);
  const [atlas, setAtlas] = useState(atlasFull ?? ATLAS_NAMES);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (atlasFull) return;
    let cancelled = false;
    import('../data/data_mitre_atlas')
      .then((mod) => {
        atlasFull = atlasItems(mod.MITRE_ATLAS_TECHNIQUES);
        if (!cancelled) setAtlas(atlasFull);
      })
      .catch(() => {
        // offline: codes and names stay searchable
      });
    return () => { cancelled = true; };
  }, []);

  const items = useMemo(() => [...getSearchIndex(), ...atlas], [atlas]);
  const { shown, total } = useMemo(() => search(items, query, group), [items, query, group]);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const change = (nextQuery: string, nextGroup: SearchGroup | 'all') => {
    setQuery(nextQuery);
    setGroup(nextGroup);
    setActive(0);
  };

  const open = (item: SearchItem) => {
    onClose();
    if (item.tool) onSelectTool(item.tool);
    else if (item.incident) onSelectIncident(item.incident);
    else if (item.href) navigate(item.href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (shown.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % shown.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + shown.length) % shown.length);
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      open(shown[active]);
    }
  };

  const head = (
    <div className="border-b border-slate-800">
      <div className="flex items-center gap-3 pl-5 pr-2">
        <Search className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        <input
          data-autofocus
          type="text"
          role="combobox"
          aria-label="Search the site"
          aria-expanded={shown.length > 0}
          aria-autocomplete="list"
          aria-controls="search-results-list"
          aria-activedescendant={shown.length > 0 ? `search-option-${active}` : undefined}
          value={query}
          onChange={(e) => change(e.target.value, group)}
          onKeyDown={handleKeyDown}
          placeholder="Risks, tests, tools, CVE codes…"
          className="h-14 min-w-0 flex-1 bg-transparent text-lg text-ink outline-none placeholder:text-slate-500 focus-visible:outline-none"
        />
        <button type="button" onClick={onClose} aria-label="Close search" className="flex h-11 w-11 shrink-0 items-center justify-center text-slate-400 hover:text-ink">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex gap-x-5 overflow-x-auto px-5 text-sm scrollbar-hide" role="group" aria-label="What to search">
        {SEARCH_GROUPS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={group === id} onClick={() => change(query, id)} className={`shrink-0 pb-3 pt-1 ${group === id ? 'font-medium text-ink' : 'text-slate-400 hover:text-ink'}`}>
            {label}
          </button>
        ))}
        <SlidingMark on='[aria-pressed="true"]' watch={group} side="bottom" />
      </div>
    </div>
  );

  return (
    <Dialog
      titleId="global-search-title"
      title="Search"
      head={head}
      onClose={onClose}
      footer={<p role="status" className="text-slate-500">{!query.trim() && group === 'all' ? 'Pick a topic or type to search' : total > shown.length ? `First ${shown.length} of ${total} results` : `${total} ${total === 1 ? 'result' : 'results'}`}</p>}
    >
      {shown.length === 0 ? (
        <p className="px-5 py-10 text-slate-400">Nothing found for “{query}”. Try fewer words, or a code such as LLM01 or CVE-2025.</p>
      ) : (
        <div ref={listRef} role="listbox" id="search-results-list" aria-label="Results">
          {shown.map((item, i) => (
            <div
              key={item.id}
              id={`search-option-${i}`}
              role="option"
              aria-selected={active === i}
              onClick={() => open(item)}
              onMouseMove={() => { if (active !== i) setActive(i); }}
              className={`cursor-pointer border-b border-l-2 border-b-slate-800 px-5 py-3 ${active === i ? 'border-l-cyan-500 bg-slate-900' : 'border-l-transparent'}`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="min-w-0 font-medium text-ink">
                  {item.code && <span className="mr-2 font-mono text-sm font-normal text-slate-500">{item.code}</span>}
                  {item.name}
                </p>
                <p className="hidden shrink-0 text-sm text-slate-500 sm:block">{item.kind}</p>
              </div>
              {item.subtitle && <p className="truncate text-sm leading-6 text-slate-400">{item.subtitle}</p>}
            </div>
          ))}
        </div>
      )}
    </Dialog>
  );
};

/** Mounted only while open, so each search starts fresh. */
const GlobalSearchModal: React.FC<SearchProps & { isOpen: boolean }> = ({ isOpen, ...props }) => (isOpen ? <SearchPanel {...props} /> : null);

export default GlobalSearchModal;
