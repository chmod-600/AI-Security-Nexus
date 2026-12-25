import React from 'react';
import { findCatalogueEntry } from '../data/frameworks';
import { shortId } from '../utils/testsForRisk';

/** Risks listed with their names, so a code never stands alone. */
const RiskChips: React.FC<{ title: string; ids: string[]; onSelect?: (id: string) => void }> = ({ title, ids, onSelect }) => (
  <section className="space-y-2">
    <h3 className="font-semibold text-ink">{title}</h3>
    <ul className="grid gap-x-8 sm:grid-cols-2">
      {ids.map((id) => {
        const body = (
          <>
            <span className="mr-2 font-mono text-slate-500">{shortId(id)}</span>
            <span className={onSelect ? 'text-cyan-400 group-hover:underline' : 'text-slate-300'}>{findCatalogueEntry(id)?.entry.title ?? ''}</span>
          </>
        );
        return (
          <li key={id} className="text-sm leading-6">
            {onSelect ? <button type="button" onClick={() => onSelect(id)} className="group py-1 text-left">{body}</button> : <span className="block py-1">{body}</span>}
          </li>
        );
      })}
    </ul>
  </section>
);

export default RiskChips;
