import React from 'react';
import { ArrowDown, ArrowRight, Bot, Check, X } from 'lucide-react';
import { Place, PLACES } from '../../data/data_attack_paths';
import { TestFigureData } from '../../data/data_test_figures';
import { PLACE_ICONS } from './placeIcons';

/** On the attack maps this place means other agents; in a test it is the agent being tested. */
export const testPlaceName = (place: Place): string => (place === 'agents' ? 'Agent' : PLACES[place]);

const Then: React.FC = () => (
  <span aria-hidden="true" className="flex items-center justify-center text-slate-500">
    <ArrowDown className="h-4 w-4 md:hidden" /><ArrowRight className="hidden h-4 w-4 md:block" />
  </span>
);

/** A test on one line: what you do, where it goes, and the two results you can get. */
export const TestFigure: React.FC<{ figure: TestFigureData }> = ({ figure }) => (
  <figure className="rounded border border-slate-800 bg-slate-900 p-4 md:p-5">
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_1.5rem_9rem_1.5rem_minmax(0,1.15fr)]">
      <div className="flex flex-col justify-center">
        <p className="text-sm font-semibold text-ink">You do this</p>
        <p className="mt-1 text-sm leading-6 text-slate-300">{figure.act}</p>
      </div>
      <Then />
      <ol aria-label="Parts of the system it goes through" className="flex flex-row flex-wrap justify-center gap-2 md:flex-col">
        {figure.through.map((place) => {
          const Icon = place === 'agents' ? Bot : PLACE_ICONS[place];
          return (
            <li key={place} className="flex items-center gap-2 rounded border border-slate-700 px-2.5 py-2 text-sm leading-5 text-slate-300">
              <Icon className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />{testPlaceName(place)}
            </li>
          );
        })}
      </ol>
      <Then />
      <div className="grid gap-3">
        <div className="rounded border border-red-500 p-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-red-400"><X className="h-4 w-4" aria-hidden="true" />Problem found</p>
          <p className="mt-1 text-sm leading-6 text-slate-300">{figure.bad}</p>
        </div>
        <div className="rounded border border-emerald-500 p-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-400"><Check className="h-4 w-4" aria-hidden="true" />Works as it should</p>
          <p className="mt-1 text-sm leading-6 text-slate-300">{figure.good}</p>
        </div>
      </div>
    </div>
    <figcaption className="mt-4 text-xs leading-5 text-slate-500">Diagram by AI Security Nexus, based on the text of this test.</figcaption>
  </figure>
);
