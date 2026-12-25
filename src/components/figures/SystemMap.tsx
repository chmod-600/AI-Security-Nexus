import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MAP_ROWS, Place, PLACES } from '../../data/data_attack_paths';
import { PLACE_ICONS } from './placeIcons';

/**
 * The route of an example attack in words: "External content → Model → Tools".
 * It names every part, so a list row can be read without looking at the map.
 */
export const AttackRoute: React.FC<{ places: Place[]; selected?: Place | null }> = ({ places, selected }) => {
  const route = places.filter((p, i) => p !== places[i - 1]);
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm leading-5 text-slate-500">
      <span className="sr-only">Example attack: </span>
      {route.map((p, i) => {
        const Icon = PLACE_ICONS[p];
        return (
          <span key={i} className="inline-flex items-center gap-1.5">
            {i > 0 && <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-label="then" />}
            <span className={`inline-flex items-center gap-1 ${p === selected ? 'font-medium text-cyan-400' : ''}`}>
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{PLACES[p]}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/** Full map with names. Choosing a part filters the list next to it. */
export const SystemMap: React.FC<{
  counts: Partial<Record<Place, number>>;
  selected: Place | null;
  onSelect: (place: Place | null) => void;
}> = ({ counts, selected, onSelect }) => (
  <div className="space-y-3">
    {MAP_ROWS.map((row) => (
      <div key={row.label} className="grid gap-x-4 gap-y-1.5 md:grid-cols-[7rem_minmax(0,1fr)] md:items-center">
        <p className="text-sm text-slate-500">{row.label}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {row.places.map((p) => {
            const Icon = PLACE_ICONS[p];
            const count = counts[p] ?? 0;
            const on = selected === p;
            return (
              <button
                key={p}
                type="button"
                disabled={count === 0}
                aria-pressed={on}
                onClick={() => onSelect(on ? null : p)}
                className={`flex min-h-[4.75rem] flex-col justify-between rounded border p-2 text-left text-sm leading-tight ${
                  on ? 'border-cyan-500 bg-cyan-500 text-slate-950'
                    : count > 0 ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500'
                      : 'border-dashed border-slate-800 text-slate-500'
                }`}
              >
                <span className="flex items-center justify-between">
                  <Icon className={`h-4 w-4 ${on ? '' : count > 0 ? 'text-cyan-400' : 'text-slate-600'}`} aria-hidden="true" />
                  {count > 0 && <span className="text-xs tabular-nums">{count}<span className="sr-only"> risks</span></span>}
                </span>
                <span>{PLACES[p]}</span>
              </button>
            );
          })}
        </div>
      </div>
    ))}
  </div>
);
