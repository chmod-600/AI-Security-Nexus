import React from 'react';
import { CONTROL_PURPOSES, ControlPurpose, PreventionStep } from '../../data/data_prevention_maps';

const ORDER: ControlPurpose[] = ['P', 'L', 'D'];
const COLUMNS: Record<number, string> = { 1: '', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3' };

/** The controls of an entry grouped by what they are for. The numbers are those of the list below, which has the full text. */
export const PreventionMap: React.FC<{ steps: PreventionStep[] }> = ({ steps }) => {
  const groups = ORDER
    .map((purpose) => ({ purpose, items: steps.map((s, i) => ({ ...s, number: i + 1 })).filter((s) => s.purpose === purpose) }))
    .filter((g) => g.items.length > 0);
  return (
    <figure className="mb-8 rounded border border-slate-800 bg-slate-900 p-4 md:p-5">
      <div className={`grid gap-x-8 gap-y-6 ${COLUMNS[groups.length]}`}>
        {groups.map(({ purpose, items }) => (
          <div key={purpose}>
            <p className="font-semibold text-ink">{CONTROL_PURPOSES[purpose].title}</p>
            <p className="text-sm leading-6 text-slate-500">{CONTROL_PURPOSES[purpose].text}</p>
            <ul className="mt-3 text-sm leading-6 text-slate-300">
              {items.map((s) => (
                <li key={s.number} className="flex gap-3 border-t border-slate-800 py-2">
                  <span className="w-5 shrink-0 text-right font-medium tabular-nums text-emerald-400">{s.number}</span>
                  <span className="min-w-0">{s.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 border-t border-slate-800 pt-3 text-sm leading-6 text-slate-500">
        What each control is mainly for. The full text of each one follows, with the same number. Grouping by AI Security Nexus.
      </figcaption>
    </figure>
  );
};
