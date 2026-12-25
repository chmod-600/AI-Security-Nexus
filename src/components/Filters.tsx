import React from 'react';
import { Search, X } from 'lucide-react';

/** Search field and drop-downs shared by every list, so they look and behave the same. */
export const SearchBox: React.FC<{ value: string; onChange: (value: string) => void; label: string; placeholder?: string }> = ({ value, onChange, label, placeholder }) => (
  <div className="relative min-w-0 flex-1 basis-64">
    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
    <input
      type="text"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? label}
      className="h-10 w-full rounded border border-slate-600 bg-slate-900 pl-9 pr-10 text-slate-200 placeholder:text-slate-500"
    />
    {value && (
      <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-slate-500 hover:text-ink">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    )}
  </div>
);

export function Select<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className="h-10 max-w-full rounded border border-slate-600 bg-slate-900 px-2 text-sm text-slate-200">
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
}

export const FilterRow: React.FC<{ children: React.ReactNode; count: string }> = ({ children, count }) => (
  <div className="mt-8">
    <div className="flex flex-wrap gap-3">{children}</div>
    <p role="status" className="mt-3 text-sm text-slate-500">{count}</p>
  </div>
);

export const PageHead: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <header>
    <h1 className="text-3xl font-semibold text-ink md:text-4xl">{title}</h1>
    <p className="mt-3 max-w-2xl text-lg text-slate-400">{children}</p>
  </header>
);

export const NoResults: React.FC<{ onClear: () => void }> = ({ onClear }) => (
  <div className="border-y border-slate-800 py-10">
    <p className="text-slate-300">Nothing matches these filters.</p>
    <button type="button" onClick={onClear} className="mt-1 text-cyan-400 hover:underline">Clear filters</button>
  </div>
);
