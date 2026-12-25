import React from 'react';
import { SAIF_CONTROLS, SAIF_LAYERS, SAIF_MAP_URL, SAIF_PARTS, SAIF_STAGES, SaifPart, SaifPlacement, SaifStage } from '../../data/data_saif_map';
import { ExtLink } from '../guide/parts';

export const SAIF_STAGE_ORDER: SaifStage[] = ['starts', 'shows', 'stops'];
export const STAGE_STYLE: Record<SaifStage, { text: string; bar: string }> = {
  starts: { text: 'text-orange-400', bar: 'bg-orange-500' },
  shows: { text: 'text-red-400', bar: 'bg-red-500' },
  stops: { text: 'text-emerald-400', bar: 'bg-emerald-500' },
};

/** Google's 16 parts of an AI system. With a risk, each part says what happens there. */
export const SaifMapFigure: React.FC<{
  placement?: SaifPlacement;
  selected?: SaifPart | null;
  onSelect?: (part: SaifPart) => void;
}> = ({ placement, selected, onSelect }) => (
  <div className="space-y-4">
    {SAIF_LAYERS.map((layer) => (
      <div key={layer.name} className="grid gap-x-4 gap-y-1.5 md:grid-cols-[7rem_minmax(0,1fr)] md:items-center">
        <p className="text-sm text-slate-500">{layer.name}</p>
        <ul className="grid grid-cols-2 gap-2 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
          {layer.parts.map((part) => {
            const stages = SAIF_STAGE_ORDER.filter((s) => placement?.stages[s].parts.includes(part));
            const quiet = placement && stages.length === 0;
            const on = selected === part;
            const tone = on ? 'border-cyan-500 bg-slate-900 text-ink ring-1 ring-cyan-500'
              : quiet ? 'border-dashed border-slate-800 text-slate-500' : 'border-slate-700 bg-slate-900 text-slate-200';
            const body = (
              <>
                <span className="block text-sm leading-tight">{SAIF_PARTS[part].name}</span>
                {placement && (
                  <span className="mt-2 block min-h-[1.25rem] space-y-0.5">
                    {stages.map((s) => (
                      <span key={s} className={`flex items-center gap-1.5 text-xs font-medium leading-5 ${STAGE_STYLE[s].text}`}>
                        <span aria-hidden="true" className={`h-2 w-2 rounded-sm ${STAGE_STYLE[s].bar}`} />{SAIF_STAGES[s].label}
                      </span>
                    ))}
                  </span>
                )}
              </>
            );
            const box = `flex h-full w-full flex-col items-start justify-start rounded border p-2.5 text-left align-top ${tone}`;
            return (
              <li key={part} className="min-h-[3.25rem]">
                {onSelect
                  ? <button type="button" aria-pressed={on} onClick={() => onSelect(part)} className={`${box} hover:border-cyan-500`}>{body}</button>
                  : <div className={box}>{body}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </div>
);

/** The words behind the map: the three moments, the controls and who applies them. */
export const SaifPlacementText: React.FC<{ placement: SaifPlacement }> = ({ placement }) => (
  <div className="space-y-6">
    <dl className="grid gap-x-8 gap-y-5 md:grid-cols-3">
      {SAIF_STAGE_ORDER.map((s) => (
        <div key={s} className="relative pt-3">
          <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-0.5 ${STAGE_STYLE[s].bar}`} />
          <dt className="font-semibold text-ink">{SAIF_STAGES[s].title} <span className="font-normal text-slate-500">({SAIF_STAGES[s].official.toLowerCase()})</span></dt>
          <dd className="mt-1 leading-7 text-slate-300">{placement.stages[s].why}</dd>
        </div>
      ))}
    </dl>
    <div>
      <h3 className="font-semibold text-ink">Controls Google recommends</h3>
      <p className="mt-1 text-sm text-slate-500">To be applied by {placement.owners.join(' and ').toLowerCase()}, on top of the assurance and governance controls that cover every risk.</p>
      <dl className="mt-3 border-t border-slate-800">
        {placement.controls.map((c) => (
          <div key={c} className="grid gap-x-6 border-b border-slate-800 py-3 sm:grid-cols-[17rem_minmax(0,1fr)]">
            <dt className="font-medium text-ink">{c}</dt>
            <dd className="leading-7 text-slate-300">{SAIF_CONTROLS[c]}</dd>
          </div>
        ))}
      </dl>
    </div>
    <p className="text-sm text-slate-500">Placement from <ExtLink href={SAIF_MAP_URL}>Google’s SAIF risk map</ExtLink>, explained in our words.</p>
  </div>
);
