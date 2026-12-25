import React from 'react';
import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react';
import { AttackPath, PLACES } from '../../data/data_attack_paths';
import { PLACE_ICONS } from './placeIcons';

/** From one icon to the next: an arrow, or the shield where the control cuts the attack. Centred in the space it is given. */
const Between: React.FC<{ cut: boolean; className: string }> = ({ cut, className }) => (
  <span aria-hidden="true" data-between="" className={`items-center justify-center ${className}`}>
    {cut
      ? <ShieldCheck className="h-6 w-6 text-emerald-400" />
      : <><ArrowDown className="h-4 w-4 text-slate-500 md:hidden" /><ArrowRight className="hidden h-4 w-4 text-slate-500 md:block" /></>}
  </span>
);

/**
 * The attack in four steps, with the point where the main control cuts it.
 * Steps after that point are drawn as harm. Horizontal from md up, vertical on phones.
 */
export const AttackPathFigure: React.FC<{ path: AttackPath }> = ({ path }) => (
  <figure className="rounded border border-slate-800 bg-slate-900 p-4 md:p-5">
    <ol className="grid md:grid-cols-4 md:gap-x-9">
      {path.steps.map((step, i) => {
        const Icon = PLACE_ICONS[step.at];
        const harm = i >= path.stopBefore;
        const last = i === path.steps.length - 1;
        const cutNext = i + 1 === path.stopBefore;
        return (
          <li key={i} className="relative">
            {!last && <Between cut={cutNext} className="absolute -right-9 left-10 top-0 hidden h-10 md:flex" />}
            <div className="flex gap-3 md:block">
              <span className="flex shrink-0 flex-col">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded border ${harm ? 'border-red-500 text-red-400' : 'border-slate-600 text-slate-300'}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                {!last && <Between cut={cutNext} className="flex min-h-[2.75rem] flex-1 md:hidden" />}
              </span>
              <span className={`block md:mt-3 md:pb-0 ${last ? '' : 'pb-5'}`}>
                <span className={`block text-sm font-semibold ${harm ? 'text-red-400' : 'text-ink'}`}>{i + 1}. {PLACES[step.at]}</span>
                <span className="mt-0.5 block text-sm leading-6 text-slate-300">{step.text}</span>
              </span>
            </div>
          </li>
        );
      })}
    </ol>
    <p className="mt-5 flex gap-3 border-t border-slate-800 pt-4 text-sm leading-6 text-slate-300">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
      <span><strong className="font-semibold text-emerald-400">Stop it before step {path.stopBefore + 1}.</strong> {path.stop}</span>
    </p>
    <figcaption className="mt-3 text-xs leading-5 text-slate-500">
      Scenario: {path.scenario}. Diagram by AI Security Nexus, based on the text of this entry.
    </figcaption>
  </figure>
);
