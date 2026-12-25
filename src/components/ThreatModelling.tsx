import React, { useMemo, useState } from 'react';
import { ATTACK_PATHS, PLACES, Place } from '../data/data_attack_paths';
import { FRAMEWORKS, findCatalogueEntry } from '../data/frameworks';
import { SAIF_MAP, SAIF_PARTS, SAIF_STAGES, SaifPart, SaifStage } from '../data/data_saif_map';
import { GlobalDomain } from '../types';
import { hrefForId } from '../navigation';
import { riskInDomain } from '../utils/catalogue';
import { shortId } from '../utils/testsForRisk';
import { PageHead } from './Filters';
import HashLink from './HashLink';
import { SAIF_STAGE_ORDER, STAGE_STYLE, SaifMapFigure, SaifPlacementText } from './figures/SaifMap';
import { AttackRoute, SystemMap } from './figures/SystemMap';

const SAIF_IDS = Object.keys(SAIF_MAP);
const titleOf = (id: string) => findCatalogueEntry(id)?.entry.title ?? id;

/** Google's own map: pick a risk to follow it, or a part to see what happens there. */
export const SaifExplorer: React.FC<{ initialRisk?: string; initialPart?: SaifPart | null }> = ({ initialRisk = SAIF_IDS[0], initialPart = null }) => {
  const [risk, setRisk] = useState<string>(initialRisk);
  const [part, setPart] = useState<SaifPart | null>(initialPart);
  const at = SAIF_IDS.indexOf(risk);

  const here = part ? SAIF_IDS
    .map((id) => ({ id, stages: SAIF_STAGE_ORDER.filter((s) => SAIF_MAP[id].stages[s].parts.includes(part)) }))
    .filter((x) => x.stages.length > 0) : [];
  const choose = (id: string) => { setRisk(id); setPart(null); };

  return (
    <section aria-labelledby="saif-title" className="mt-10">
      <h2 id="saif-title" className="text-xl font-semibold text-ink">Google SAIF risk map</h2>
      <p className="mb-5 mt-1 max-w-2xl text-slate-400">Data at the bottom becomes a model, and the model serves the application at the top. Follow one risk through it, or choose a part of the system.</p>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select aria-label="Risk to follow" value={risk} onChange={(e) => choose(e.target.value)} className="h-10 max-w-full rounded border border-slate-600 bg-slate-900 px-2 text-slate-200">
          {SAIF_IDS.map((id) => <option key={id} value={id}>{id.replace('SAIF-R', '')} {titleOf(id)}</option>)}
        </select>
        <button type="button" disabled={at === 0} onClick={() => choose(SAIF_IDS[at - 1])} className="h-10 rounded border border-slate-600 px-3 text-sm text-ink hover:border-cyan-500 disabled:border-slate-800 disabled:text-slate-500">Previous</button>
        <button type="button" disabled={at === SAIF_IDS.length - 1} onClick={() => choose(SAIF_IDS[at + 1])} className="h-10 rounded border border-slate-600 px-3 text-sm text-ink hover:border-cyan-500 disabled:border-slate-800 disabled:text-slate-500">Next</button>
        <span className="text-sm tabular-nums text-slate-500">{at + 1} of {SAIF_IDS.length}</span>
      </div>

      <SaifMapFigure placement={part ? undefined : SAIF_MAP[risk]} selected={part} onSelect={(p) => setPart(p === part ? null : p)} />

      <div className="mt-8" aria-live="polite">
        {part ? (
          <>
            <h3 className="text-lg font-semibold text-ink">{SAIF_PARTS[part].name}</h3>
            <p className="mt-1 max-w-prose leading-7 text-slate-300">{SAIF_PARTS[part].about}</p>
            {here.length > 0 ? (
              <ul className="mt-4 border-t border-slate-800">
                {here.map(({ id, stages }) => (
                  <li key={id} className="border-b border-slate-800">
                    <button type="button" onClick={() => choose(id)} className="group flex w-full flex-wrap items-baseline justify-between gap-x-6 py-3 text-left">
                      <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{titleOf(id)}</span>
                      <span className="flex gap-4 text-sm">{stages.map((s: SaifStage) => <span key={s} className={STAGE_STYLE[s].text}>{SAIF_STAGES[s].label}</span>)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-slate-500">Google places none of the 15 risks here.</p>}
            <button type="button" onClick={() => setPart(null)} className="mt-4 text-cyan-400 hover:underline">Back to {titleOf(risk)}</button>
          </>
        ) : (
          <>
            <h3 className="mb-5 text-lg font-semibold text-ink"><HashLink href={hrefForId(risk)} className="hover:text-cyan-400 hover:underline">{titleOf(risk)}</HashLink></h3>
            <SaifPlacementText placement={SAIF_MAP[risk]} />
            <p className="mt-4"><HashLink href={hrefForId(risk)} className="text-cyan-400 hover:underline">Read about {titleOf(risk)}: scenarios, tests and tools</HashLink></p>
          </>
        )}
      </div>
    </section>
  );
};

const CrossMap: React.FC<{ globalDomain: GlobalDomain }> = ({ globalDomain }) => {
  const [place, setPlace] = useState<Place | null>(null);
  const risks = useMemo(() => FRAMEWORKS.flatMap((f) => f.entries.map((e) => ({ ...e, framework: f.title })))
    .filter((e) => ATTACK_PATHS[e.id] && riskInDomain(e.id, globalDomain)), [globalDomain]);
  const counts = useMemo(() => {
    const out: Partial<Record<Place, number>> = {};
    for (const e of risks) for (const p of new Set(ATTACK_PATHS[e.id].steps.map((s) => s.at))) out[p] = (out[p] ?? 0) + 1;
    return out;
  }, [risks]);
  const shown = place ? risks.filter((e) => ATTACK_PATHS[e.id].steps.some((s) => s.at === place)) : [];

  return (
    <section aria-labelledby="cross-title" className="mt-14 border-t border-slate-800 pt-10">
      <h2 id="cross-title" className="text-xl font-semibold text-ink">Every risk list on one system</h2>
      <p className="mb-5 mt-1 max-w-2xl text-slate-400">Choose a part of your system to see the risks from every list whose example attack passes through it.</p>
      <SystemMap counts={counts} selected={place} onSelect={setPlace} />
      {place && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-ink">{PLACES[place]} <span className="font-normal text-slate-500">{shown.length}</span></h3>
          <ul className="mt-3 border-t border-slate-800">
            {shown.map((e) => (
              <li key={e.id} className="border-b border-slate-800">
                <HashLink href={hrefForId(e.id)} className="group grid gap-x-6 py-3 sm:grid-cols-[6rem_minmax(0,1fr)]">
                  <span className="font-mono text-sm text-slate-500 sm:pt-0.5">{shortId(e.id)}</span>
                  <span className="min-w-0">
                    <span className="block font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{e.title}</span>
                    <span className="block text-sm leading-6 text-slate-400">{e.framework}</span>
                    <AttackRoute places={ATTACK_PATHS[e.id].steps.map((s) => s.at)} selected={place} />
                  </span>
                </HashLink>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-xs leading-5 text-slate-500">This second map is made by AI Security Nexus from the example attack drawn on each risk page. It is not an OWASP or Google figure.</p>
    </section>
  );
};

const ThreatModelling: React.FC<{ globalDomain: GlobalDomain }> = ({ globalDomain }) => (
  <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
    <PageHead title="Risk map">See where a risk starts, where it shows and where you can stop it.</PageHead>
    {globalDomain === 'ALL' && <SaifExplorer />}
    <CrossMap key={globalDomain} globalDomain={globalDomain} />
  </div>
);

export default ThreatModelling;
