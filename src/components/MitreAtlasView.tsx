import React, { useMemo, useState } from 'react';
import { MITRE_ATLAS_META, MITRE_ATLAS_TACTICS, MITRE_ATLAS_TECHNIQUES } from '../data/data_mitre_atlas';
import { MitreAtlasTactic, MitreAtlasTechnique } from '../types';
import { hrefForId } from '../navigation';
import AtlasTechniquePage from './AtlasTechniquePage';
import AtlasText from './AtlasText';
import { FilterRow, NoResults, PageHead, SearchBox, Select } from './Filters';
import HashLink from './HashLink';
import { ExtLink } from './guide/parts';

/** The four stages are ours, to make the 17 tactics easier to scan. The tactics are MITRE's. */
const STAGES: { name: string; tacticIds: string[] }[] = [
  { name: 'Prepare', tacticIds: ['AML.TA0002', 'AML.TA0003', 'AML.TA0001'] },
  { name: 'Get in and stay', tacticIds: ['AML.TA0004', 'AML.TA0000', 'AML.TA0005', 'AML.TA0006', 'AML.TA0012', 'AML.TA0007', 'AML.TA0016'] },
  { name: 'Look around', tacticIds: ['AML.TA0013', 'AML.TA0008', 'AML.TA0015', 'AML.TA0009'] },
  { name: 'Reach the goal', tacticIds: ['AML.TA0014', 'AML.TA0010', 'AML.TA0011'] },
];

/** Technique codes in any case, with or without the "AML." prefix. */
export const findTechnique = (id: string | null | undefined): MitreAtlasTechnique | undefined => {
  const wanted = (id ?? '').trim().toUpperCase().replace(/^(?=T\d)/, 'AML.');
  return wanted ? MITRE_ATLAS_TECHNIQUES.find((t) => t.id === wanted) : undefined;
};
export const findTactic = (id: string | null | undefined): MitreAtlasTactic | undefined =>
  MITRE_ATLAS_TACTICS.find((t) => t.id === (id ?? '').trim().toUpperCase());

const SYSTEMS = [...new Set(MITRE_ATLAS_TECHNIQUES.flatMap((t) => t.platforms ?? []))].sort();
const SYSTEM_NAMES: Record<string, string> = { Cyber: 'Conventional IT', Hardware: 'Hardware' };

const matches = (t: MitreAtlasTechnique, query: string, system: string, maturity: string): boolean => {
  const clean = query.trim().toLowerCase();
  return (system === 'all' || Boolean(t.platforms?.includes(system)))
    && (maturity === 'all' || t.maturity === maturity)
    && (!clean || `${t.id} ${t.name} ${t.description} ${(t.mitigations ?? []).map((m) => m.name).join(' ')} ${(t.caseStudies ?? []).map((c) => c.name).join(' ')}`.toLowerCase().includes(clean));
};

const TechniqueLink: React.FC<{ technique: MitreAtlasTechnique }> = ({ technique }) => (
  <HashLink href={hrefForId(technique.id)} className="group grid gap-x-4 py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
    <span className="font-mono text-sm leading-6 text-slate-500">{technique.id}</span>
    <span className="text-ink group-hover:text-cyan-400 group-hover:underline">{technique.name}</span>
  </HashLink>
);

/** Techniques with their variants underneath. A variant whose parent is filtered out stands alone. */
const TechniqueRows: React.FC<{ techniques: MitreAtlasTechnique[] }> = ({ techniques }) => {
  const ids = new Set(techniques.map((t) => t.id));
  const top = techniques.filter((t) => !t.parentTechniqueId || !ids.has(t.parentTechniqueId));
  return (
    <ul className="grid gap-x-10 border-t border-slate-800 lg:grid-cols-2">
      {top.map((t) => {
        const variants = techniques.filter((x) => x.parentTechniqueId === t.id);
        return (
          <li key={t.id} className="border-b border-slate-800">
            <TechniqueLink technique={t} />
            {variants.length > 0 && (
              <ul className="mb-2 border-l border-slate-800 pl-4">
                {variants.map((v) => (
                  <li key={v.id}><HashLink href={hrefForId(v.id)} className="block py-1 text-sm leading-6 text-slate-400 hover:text-cyan-400 hover:underline">{v.name}</HashLink></li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
};

const Matrix: React.FC<{ groups: { tactic: MitreAtlasTactic; techniques: MitreAtlasTechnique[] }[] }> = ({ groups }) => (
  <div className="relative mt-6 overflow-x-auto border-y border-slate-800" tabIndex={0} role="region" aria-label="Matrix of tactics and techniques">
    <div className="flex w-max divide-x divide-slate-800">
      {groups.map(({ tactic, techniques }) => (
        <section key={tactic.id} aria-label={tactic.name} className="w-48 px-3 py-4">
          <h2 className="min-h-[3rem] font-semibold leading-snug text-ink"><HashLink href={hrefForId(tactic.id)} className="hover:text-cyan-400 hover:underline">{tactic.name}</HashLink></h2>
          <ul className="mt-2">
            {techniques.filter((t) => !t.isSubtechnique).map((t) => {
              const variants = techniques.filter((x) => x.parentTechniqueId === t.id).length;
              return (
                <li key={t.id} className="border-t border-slate-800">
                  <HashLink href={hrefForId(t.id)} className="block py-2 text-sm leading-5 text-slate-300 hover:text-cyan-400 hover:underline">
                    {t.name}{variants > 0 && <span className="text-slate-500"> +{variants}</span>}
                  </HashLink>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  </div>
);

const MitreAtlasView: React.FC<{ initialTechniqueId?: string | null }> = ({ initialTechniqueId }) => {
  const [query, setQuery] = useState('');
  const [system, setSystem] = useState('all');
  const [maturity, setMaturity] = useState('all');
  const [view, setView] = useState<'list' | 'matrix'>('list');

  const filtering = query.trim() !== '' || system !== 'all' || maturity !== 'all';
  const groups = useMemo(
    () => MITRE_ATLAS_TACTICS
      .map((tactic) => ({ tactic, techniques: tactic.techniques.filter((t) => matches(t, query, system, maturity)) }))
      .filter((g) => g.techniques.length > 0),
    [query, system, maturity],
  );
  const found = new Set(groups.flatMap((g) => g.techniques.map((t) => t.id))).size;

  const technique = findTechnique(initialTechniqueId);
  if (technique) {
    const tactic = findTactic(technique.tacticId) ?? MITRE_ATLAS_TACTICS[0];
    return <AtlasTechniquePage key={technique.id} technique={technique} tactic={tactic} />;
  }

  const tactic = findTactic(initialTechniqueId);
  const chosen = tactic ?? MITRE_ATLAS_TACTICS[0];
  const visible = filtering ? groups : groups.filter((g) => g.tactic === chosen);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <PageHead title={tactic ? `${tactic.name}: MITRE ATLAS tactic` : 'MITRE ATLAS'}>
        How attackers go after AI systems. A tactic is what they want at that moment, a technique is how they get it.
      </PageHead>
      <p className="mt-3 text-sm text-slate-500">Version {MITRE_ATLAS_META.version}. <ExtLink href="https://atlas.mitre.org/matrices/ATLAS">Read the original publication</ExtLink></p>

      <FilterRow count={filtering ? `${found} of ${MITRE_ATLAS_TECHNIQUES.length} techniques` : `${MITRE_ATLAS_TACTICS.length} tactics, ${MITRE_ATLAS_TECHNIQUES.length} techniques and variants`}>
        <SearchBox label="Search techniques" placeholder="Search techniques, for example jailbreak" value={query} onChange={setQuery} />
        <Select label="System" value={system} options={[['all', 'Any system'], ...SYSTEMS.map((s) => [s, SYSTEM_NAMES[s] ?? s] as const)]} onChange={setSystem} />
        <Select label="Evidence" value={maturity} options={[['all', 'Any evidence'], ['Realized', 'Used in real attacks'], ['Demonstrated', 'Shown on realistic systems'], ['Feasible', 'Shown in research']]} onChange={setMaturity} />
        <Select label="View" value={view} options={[['list', 'By tactic'], ['matrix', 'Full matrix']]} onChange={setView} />
      </FilterRow>

      {groups.length === 0 && <div className="mt-6"><NoResults onClear={() => { setQuery(''); setSystem('all'); setMaturity('all'); }} /></div>}
      {view === 'matrix' && groups.length > 0 && <Matrix groups={groups} />}

      {view === 'list' && !filtering && (
        <nav aria-label="Tactics" className="mt-8">
          <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((stage, i) => (
              <li key={stage.name}>
                <p className="border-t-2 border-slate-700 pt-2 font-semibold text-ink"><span className="mr-2 font-normal text-slate-500">{i + 1}</span>{stage.name}</p>
                <ul className="mt-2">
                  {stage.tacticIds.map(findTactic).filter((t): t is MitreAtlasTactic => Boolean(t)).map((t) => (
                    <li key={t.id}>
                      <HashLink href={hrefForId(t.id)} aria-current={t === chosen ? 'page' : undefined} className={`flex items-baseline justify-between gap-3 border-l-2 py-1.5 pl-3 ${t === chosen ? 'border-cyan-500 font-medium text-cyan-400' : 'border-transparent text-slate-300 hover:text-ink'}`}>
                        {t.name}<span className="text-sm font-normal tabular-nums text-slate-500">{t.techniques.length}</span>
                      </HashLink>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-slate-500">The four stages are made by AI Security Nexus. Tactics and techniques are MITRE’s.</p>
        </nav>
      )}

      {view === 'list' && visible.map(({ tactic, techniques }) => (
        <section key={tactic.id} aria-label={tactic.name} className="mt-12">
          <h2 className="text-2xl font-semibold text-ink">{tactic.name} <span className="ml-1 font-mono text-sm font-normal text-slate-500">{tactic.id}</span></h2>
          {!filtering && <div className="mt-3 space-y-3"><AtlasText text={tactic.description} /></div>}
          <div className="mt-5"><TechniqueRows techniques={techniques} /></div>
        </section>
      ))}
    </div>
  );
};

export default MitreAtlasView;
