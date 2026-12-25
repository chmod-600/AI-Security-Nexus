import React, { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { FrameworkOverview, OwaspTop10Entry } from '../types';
import { ATTACK_PATHS, Place, PLACES } from '../data/data_attack_paths';
import { hrefForId } from '../navigation';
import { shortId } from '../utils/testsForRisk';
import HashLink from './HashLink';
import RiskPage from './RiskPage';
import { AttackRoute, SystemMap } from './figures/SystemMap';
import { DataTable, ExtLink } from './guide/parts';

interface OwaspTop10ViewProps {
  initialExpandedId?: string | null;
  data: OwaspTop10Entry[];
  title: string;
  description: string;
  /** Address of the list, for the way back from a risk. */
  indexHref: string;
  /** The original publication. */
  sourceUrl: string;
  frameworkOverview?: FrameworkOverview;
  onNavigateToOwasp?: (threatId: string) => void;
}

const normalizeFrameworkId = (id: string | null | undefined): string => {
  if (!id) return '';
  return id
    .trim()
    .toUpperCase()
    .replace(/^(LLM|ML|ASI|AST|DSGAI)0?(\d)(:.*)?$/, '$10$2$3')
    .replace(/^MCP-?0?(\d)(:.*)?$/, 'MCP$1$2')
    .replace(/^SAIF-?R?0?(\d)$/, 'SAIF-R0$1')
    .replace(/^SAIF-?R?(\d{2})$/, 'SAIF-R$1');
};

/** Accepts LLM1, llm01 and LLM01:2025 alike: published links keep working across editions. */
export const findRisk = (data: OwaspTop10Entry[], id: string | null | undefined): OwaspTop10Entry | undefined => {
  const wanted = normalizeFrameworkId(id).split(':')[0];
  return wanted ? data.find((e) => normalizeFrameworkId(e.id).split(':')[0] === wanted) : undefined;
};

const Fold: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <details className="group border-t border-slate-800">
    <summary className="flex cursor-pointer list-none items-center gap-2 py-4 font-semibold text-ink hover:text-cyan-400 [&::-webkit-details-marker]:hidden">
      <ChevronRight className="h-4 w-4 text-slate-500 group-open:rotate-90" aria-hidden="true" />{title}
    </summary>
    <div className="space-y-5 pb-8 pl-6">{children}</div>
  </details>
);

const About: React.FC<{ overview: FrameworkOverview }> = ({ overview }) => (
  <section aria-label="About this list" className="mt-14 border-b border-slate-800">
    <Fold title="Scope and risk groups">
      <p className="text-sm text-slate-500">{overview.edition}</p>
      <p className="max-w-prose leading-7 text-slate-300">{overview.scopeNote}</p>
      {overview.severityNote && <p className="max-w-prose border-l-2 border-amber-500 pl-4 leading-7 text-slate-300">{overview.severityNote}</p>}
      <DataTable headers={['Group', 'Risks', 'What it covers']} rows={overview.riskGroups.map((g) => [g.title, <span className="font-mono text-xs">{g.entries.join(', ')}</span>, g.description])} />
      <ul className="space-y-1">{overview.resources.map((r) => <li key={r.url}><ExtLink href={r.url}>{r.title}</ExtLink></li>)}</ul>
    </Fold>
    <Fold title="Key terms">
      <dl className="grid gap-x-10 gap-y-4 md:grid-cols-2">
        {overview.terminology.map((t) => (
          <div key={t.term}>
            <dt className="font-medium text-ink">{t.term}</dt>
            <dd className="mt-0.5 text-sm leading-6 text-slate-400">{t.definition}</dd>
          </div>
        ))}
      </dl>
    </Fold>
    <Fold title="How to classify a finding">
      <ol className="max-w-prose list-decimal space-y-2 pl-5 leading-7 text-slate-300 marker:text-slate-500">
        {overview.triageSteps.map((s) => <li key={s} className="pl-1">{s}</li>)}
      </ol>
    </Fold>
  </section>
);

const OwaspTop10View: React.FC<OwaspTop10ViewProps> = ({ initialExpandedId, data, title, description, indexHref, sourceUrl, frameworkOverview, onNavigateToOwasp }) => {
  const [place, setPlace] = useState<Place | null>(null);
  const counts = useMemo(() => {
    const out: Partial<Record<Place, number>> = {};
    for (const e of data) for (const p of new Set(ATTACK_PATHS[e.id]?.steps.map((s) => s.at))) out[p] = (out[p] ?? 0) + 1;
    return out;
  }, [data]);

  const entry = findRisk(data, initialExpandedId);
  if (entry) return <RiskPage key={entry.id} entry={entry} entries={data} frameworkTitle={title} indexHref={indexHref} onNavigateToOwasp={onNavigateToOwasp} />;

  const shown = place ? data.filter((e) => ATTACK_PATHS[e.id]?.steps.some((s) => s.at === place)) : data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="text-3xl font-semibold text-ink md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-400">{description}</p>
      <p className="mt-3 text-sm"><ExtLink href={sourceUrl}>Read the original publication</ExtLink></p>

      <section aria-labelledby="map-title" className="mt-10">
        <h2 id="map-title" className="text-lg font-semibold text-ink">Where these risks strike</h2>
        <p className="mb-5 mt-1 text-sm text-slate-500">Choose a part of the system to see the risks whose example attack passes through it.</p>
        <SystemMap counts={counts} selected={place} onSelect={setPlace} />
      </section>

      <section aria-labelledby="risks-title" className="mt-12">
        <div className="flex items-baseline justify-between gap-4 pb-3">
          <h2 id="risks-title" className="text-lg font-semibold text-ink">{place ? `Risks through: ${PLACES[place]}` : 'The risks'}</h2>
          <p role="status" className="text-sm text-slate-500">
            {place ? <>{shown.length} of {data.length} <button type="button" onClick={() => setPlace(null)} className="ml-2 text-cyan-400 hover:underline">Show all</button></> : `${data.length} risks`}
          </p>
        </div>
        <ol className="border-t border-slate-800">
          {shown.map((e) => {
            const path = ATTACK_PATHS[e.id];
            return (
              <li key={e.id} className="border-b border-slate-800">
                <HashLink href={hrefForId(e.id)} className="group grid gap-x-6 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
                  <span className="font-mono text-sm text-slate-500 sm:pt-1">{shortId(e.id)}</span>
                  <span className="min-w-0">
                    <span className="block text-lg font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{e.title}</span>
                    {path && <span className="block text-sm leading-6 text-slate-400">{path.gist}</span>}
                    {path && <AttackRoute places={path.steps.map((s) => s.at)} selected={place} />}
                  </span>
                </HashLink>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs leading-5 text-slate-500">The line with arrows is the route of the example attack drawn on each page. Routes are made by AI Security Nexus.</p>
      </section>

      {frameworkOverview && <About overview={frameworkOverview} />}
    </div>
  );
};

export default OwaspTop10View;
