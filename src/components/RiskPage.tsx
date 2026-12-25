import React, { useMemo, useState } from 'react';
import { OwaspTop10Entry, RealWorldIncident, SecurityTool } from '../types';
import { ATTACK_PATHS } from '../data/data_attack_paths';
import { PREVENTION_MAPS } from '../data/data_prevention_maps';
import { SAIF_MAP } from '../data/data_saif_map';
import { TOOLS_BY_THREAT_ID, mergeTools } from '../data/tools_catalog';
import { INCIDENTS_BY_THREAT_ID } from '../data/incidents_catalog';
import { getEnrichedIncident } from '../data/incident_details_catalog';
import { hrefForId } from '../navigation';
import { shortId, testsForRisks } from '../utils/testsForRisk';
import { PRICES, PURPOSES, Price, Purpose, matchesPrice, matchesPurpose } from '../utils/catalogue';
import { useFold } from '../utils/useFold';
import { IncidentRows, ToolRows } from './CatalogueLists';
import DetailLayout, { DetailSection } from './DetailLayout';
import { Select } from './Filters';
import HashLink from './HashLink';
import { IncidentDetailModal } from './IncidentDetailModal';
import { ToolDetailModal } from './ToolDetailModal';
import { AttackPathFigure } from './figures/AttackPathFigure';
import { PreventionMap } from './figures/PreventionMap';
import { SaifMapFigure, SaifPlacementText } from './figures/SaifMap';
import { ExtLink, Prose, Severity, splitLead } from './guide/parts';

const Incidents: React.FC<{ entryId: string; onOpen: (incident: RealWorldIncident) => void }> = ({ entryId, onOpen }) => {
  const incidents = useMemo(() => (INCIDENTS_BY_THREAT_ID[entryId] ?? []).map((i) => getEnrichedIncident(i, entryId)), [entryId]);
  const [fold, more] = useFold(incidents.length, 5);
  return <div><div className={fold}><IncidentRows incidents={incidents} onOpen={onOpen} /></div>{more}</div>;
};

const Tools: React.FC<{ tools: SecurityTool[]; onOpen: (tool: SecurityTool) => void }> = ({ tools, onOpen }) => {
  const [purpose, setPurpose] = useState<Purpose>('all');
  const [price, setPrice] = useState<Price>('all');
  const matching = tools.filter((t) => matchesPurpose(t, purpose) && matchesPrice(t, price));
  const [fold, more] = useFold(matching.length, 6);
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <Select label="Purpose" value={purpose} options={PURPOSES} onChange={setPurpose} />
        <Select label="Price" value={price} options={PRICES} onChange={setPrice} />
        <span role="status">{matching.length} of {tools.length} tools</span>
      </div>
      <div className={fold}><ToolRows tools={matching} onOpen={onOpen} /></div>
      {more}
    </div>
  );
};

/** Numbered controls: the lead stands out, the full text stays readable. */
const Controls: React.FC<{ items: string[] }> = ({ items }) => (
  <ol className="space-y-4">
    {items.map((item, i) => {
      const { lead, detail } = splitLead(item);
      return (
        <li key={i} className="grid max-w-prose grid-cols-[2rem_minmax(0,1fr)] gap-x-3 leading-7 text-slate-300">
          <span aria-hidden="true" className="mt-0.5 flex h-7 w-7 items-center justify-center rounded border border-emerald-500 text-sm font-medium tabular-nums text-emerald-400">{i + 1}</span>
          <span>{lead && <strong className="font-semibold text-ink">{lead}: </strong>}{detail}</span>
        </li>
      );
    })}
  </ol>
);

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="rounded border border-slate-700 px-2 py-0.5 font-mono text-sm text-slate-300">{children}</span>
);

const RiskPage: React.FC<{
  entry: OwaspTop10Entry;
  entries: OwaspTop10Entry[];
  frameworkTitle: string;
  indexHref: string;
  onNavigateToOwasp?: (threatId: string) => void;
}> = ({ entry, entries, frameworkTitle, indexHref, onNavigateToOwasp }) => {
  const [tool, setTool] = useState<SecurityTool | null>(null);
  const [incident, setIncident] = useState<RealWorldIncident | null>(null);

  const path = ATTACK_PATHS[entry.id];
  const tests = useMemo(() => testsForRisks([entry.id]).map((x) => x.test), [entry.id]);
  const tools = useMemo(() => mergeTools(TOOLS_BY_THREAT_ID[entry.id] ?? [], entry.suggestedTools ?? []), [entry]);
  const [foldTests, moreTests] = useFold(tests.length, 5);
  const hasIncidents = (INCIDENTS_BY_THREAT_ID[entry.id] ?? []).length > 0;
  const hasMappings = Boolean(entry.mitreAtlasRefs?.length || entry.owaspMappings?.length || entry.otherMappings?.length || entry.maestroMappings?.length);

  const sections: DetailSection[] = [
    {
      id: 'what-it-is',
      title: 'What it is',
      body: (
        <>
          <Prose text={entry.description} />
          {entry.whyUnique && (
            <div className="max-w-prose border-l-2 border-cyan-500 pl-4">
              <h3 className="font-semibold text-ink">What sets it apart</h3>
              <p className="mt-1 leading-7 text-slate-300">{entry.whyUnique}</p>
            </div>
          )}
        </>
      ),
    },
  ];
  if (path) sections.push({ id: 'attack-path', title: 'How an attack unfolds', body: <AttackPathFigure path={path} /> });
  const saif = SAIF_MAP[entry.id];
  if (saif) sections.push({
    id: 'saif-map',
    title: 'On Google’s risk map',
    body: <div className="space-y-8"><SaifMapFigure placement={saif} /><SaifPlacementText placement={saif} /></div>,
  });
  sections.push({
    id: 'what-can-go-wrong',
    title: 'What can go wrong',
    body: (
      <ul className="max-w-prose space-y-3">
        {entry.commonRisks.map((risk) => {
          const { lead, detail } = splitLead(risk);
          return (
            <li key={risk} className="border-l-2 border-orange-500 pl-4 leading-7 text-slate-300">
              {lead && <strong className="font-semibold text-ink">{lead}: </strong>}{detail}
            </li>
          );
        })}
      </ul>
    ),
  });
  if (entry.attackScenarios.length > 0) sections.push({
    id: 'scenarios',
    title: 'Attack scenarios',
    body: (
      <div className="grid gap-x-10 md:grid-cols-2">
        {entry.attackScenarios.map((s) => (
          <article key={s.title} className="border-t border-slate-800 py-4">
            <h3 className="font-semibold text-ink">{s.title}</h3>
            <p className="mt-1 leading-7 text-slate-300">{s.description}</p>
          </article>
        ))}
      </div>
    ),
  });
  sections.push({ id: 'prevention', title: 'How to prevent it', body: <>{PREVENTION_MAPS[entry.id] && <PreventionMap steps={PREVENTION_MAPS[entry.id]} />}<Controls items={entry.preventionStrategies} /></> });
  if (entry.implementationNotes?.length) sections.push({
    id: 'implementation',
    title: 'Putting it into practice',
    body: (
      <div className="space-y-6">
        {entry.implementationNotes.map((note) => (
          <article key={note.title} className="space-y-2">
            <h3 className="font-semibold text-ink">{note.title}</h3>
            <Prose text={note.content} />
          </article>
        ))}
      </div>
    ),
  });
  if (tests.length > 0) sections.push({
    id: 'tests',
    title: 'Test for it',
    body: (
      <div>
        <div className={foldTests}><ul className="border-t border-slate-800">
          {tests.map((t) => (
            <li key={t.id} className="border-b border-slate-800">
              <HashLink href={`#/detail/${t.id}`} className="group grid items-baseline gap-x-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)_5rem]">
                <span className="font-mono text-sm text-slate-500">{t.id}</span>
                <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{t.title}</span>
                <span className="text-sm sm:text-right"><Severity level={t.riskLevel} /></span>
              </HashLink>
            </li>
          ))}
        </ul></div>
        {moreTests}
      </div>
    ),
  });
  if (hasIncidents || entry.realWorldEvidence?.length) sections.push({
    id: 'real-cases',
    title: 'Real cases and research',
    body: (
      <>
        {entry.realWorldEvidence && entry.realWorldEvidence.length > 0 && (
          <ul className="max-w-prose list-disc space-y-2 pl-5 leading-7 text-slate-300 marker:text-slate-500">
            {entry.realWorldEvidence.map((e) => <li key={e} className="pl-1">{e}</li>)}
          </ul>
        )}
        {hasIncidents && <Incidents entryId={entry.id} onOpen={setIncident} />}
      </>
    ),
  });
  if (tools.length > 0) sections.push({ id: 'tools', title: 'Tools that help', body: <Tools tools={tools} onOpen={setTool} /> });
  if (entry.relatedRisks?.length) sections.push({
    id: 'related',
    title: 'Related risks',
    body: (
      <ul className="border-t border-slate-800">
        {entry.relatedRisks.map((risk) => (
          <li key={risk.id} className="grid gap-x-6 border-b border-slate-800 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <HashLink href={hrefForId(risk.id)} className="group">
              <span className="mr-2 font-mono text-sm text-slate-500">{shortId(risk.id)}</span>
              <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{risk.title}</span>
            </HashLink>
            <span className="text-sm leading-6 text-slate-400">{risk.relationship}</span>
          </li>
        ))}
      </ul>
    ),
  });
  if (hasMappings) sections.push({
    id: 'mappings',
    title: 'In other frameworks',
    body: (
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
        {entry.mitreAtlasRefs && entry.mitreAtlasRefs.length > 0 && (
          <>
            <dt className="text-slate-500">MITRE ATLAS</dt>
            <dd className="flex flex-wrap gap-x-4 gap-y-1">
              {entry.mitreAtlasRefs.map((id) => <HashLink key={id} href={hrefForId(id)} className="font-mono text-sm text-cyan-400 hover:underline">{id}</HashLink>)}
            </dd>
          </>
        )}
        {entry.owaspMappings && entry.owaspMappings.length > 0 && (
          <>
            <dt className="text-slate-500">OWASP and AISVS</dt>
            <dd className="flex flex-wrap gap-2">{entry.owaspMappings.map((x) => <Tag key={x}>{x}</Tag>)}</dd>
          </>
        )}
        {entry.otherMappings && entry.otherMappings.length > 0 && (
          <>
            <dt className="text-slate-500">Other standards</dt>
            <dd className="flex flex-wrap gap-2">{entry.otherMappings.map((x) => <Tag key={x}>{x}</Tag>)}</dd>
          </>
        )}
        {entry.maestroMappings && entry.maestroMappings.length > 0 && (
          <>
            <dt className="text-slate-500">CSA MAESTRO layers</dt>
            <dd className="space-y-3">
              {entry.maestroMappings.map((x) => (
                <div key={`${x.layer}-${x.name}`}>
                  <p className="font-medium text-ink"><span className="mr-2 font-mono text-sm font-normal text-slate-500">{x.layer}</span>{x.name}</p>
                  <p className="max-w-prose text-sm leading-6 text-slate-400">{x.details}</p>
                </div>
              ))}
            </dd>
          </>
        )}
      </dl>
    ),
  });
  if (entry.references.length > 0) sections.push({
    id: 'references',
    title: 'References',
    body: (
      <ul className="space-y-2">
        {entry.references.map((r) => <li key={r.url + r.title}><ExtLink href={r.url}>{r.title}</ExtLink></li>)}
      </ul>
    ),
  });

  return (
    <DetailLayout
      id={entry.id}
      noun="risk"
      group={frameworkTitle}
      index={{ href: indexHref, label: 'All risks' }}
      siblings={entries.map((e) => ({ id: e.id, code: shortId(e.id), title: e.title, href: hrefForId(e.id) }))}
      title={entry.title}
      lead={path?.gist}
      sections={sections}
    >
      <ToolDetailModal tool={tool} onClose={() => setTool(null)} onNavigateToOwasp={onNavigateToOwasp} />
      <IncidentDetailModal incident={incident} onClose={() => setIncident(null)} onNavigateToOwasp={onNavigateToOwasp} />
    </DetailLayout>
  );
};

export default RiskPage;
