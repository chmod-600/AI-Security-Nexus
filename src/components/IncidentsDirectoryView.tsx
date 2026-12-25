import React, { useMemo, useState } from 'react';
import { GlobalDomain, RealWorldIncident } from '../types';
import { catalogueIncidents, incidentMatches } from '../utils/catalogue';
import { IncidentPage } from './RecordPage';
import { IncidentRows } from './CatalogueLists';
import { FilterRow, NoResults, PageHead, SearchBox, Select } from './Filters';

const FRAMEWORK_NAMES: readonly (readonly [string, string])[] = [
  ['LLM', 'LLM Top 10'], ['ML', 'ML Top 10'], ['ASI', 'Agentic applications'], ['AST', 'Agentic skills'],
  ['MCP', 'MCP Top 10'], ['SAIF', 'Google SAIF'], ['DSGAI', 'GenAI data security'],
];
const LEVELS = ['Critical', 'High', 'Medium', 'Low'] as const;

const IncidentsDirectoryView: React.FC<{ globalDomain: GlobalDomain; onSelectIncident: (incident: RealWorldIncident) => void }> = ({ globalDomain, onSelectIncident }) => {
  const [query, setQuery] = useState('');
  const [framework, setFramework] = useState('all');
  const [level, setLevel] = useState('all');

  const incidents = useMemo(() => catalogueIncidents(globalDomain), [globalDomain]);
  // Only frameworks that have cases in the chosen system can be picked
  const available = FRAMEWORK_NAMES.filter(([prefix]) => incidents.some((i) => i.mappedThreats.some((id) => id.startsWith(prefix))));
  const activeFramework = available.some(([prefix]) => prefix === framework) ? framework : 'all';
  const shown = incidents.filter((i) =>
    (activeFramework === 'all' || i.mappedThreats.some((id) => id.startsWith(activeFramework)))
    && (level === 'all' || i.severity === level)
    && incidentMatches(i, query));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <PageHead title="Incidents and research">Real attacks, published vulnerabilities and studies. Open one to see how it happened, what it caused and what to learn from it.</PageHead>
      <FilterRow count={shown.length === incidents.length ? `${incidents.length} cases, newest first` : `${shown.length} of ${incidents.length} cases`}>
        <SearchBox label="Search incidents" placeholder="Search cases, for example Samsung or CVE-2025" value={query} onChange={setQuery} />
        <Select label="Framework" value={activeFramework} options={[['all', 'Any framework'], ...available]} onChange={setFramework} />
        <Select label="Severity" value={level} options={[['all', 'Any severity'], ...LEVELS.map((l) => [l, l] as const)]} onChange={setLevel} />
      </FilterRow>
      <div className="mt-6">
        {shown.length > 0
          ? <IncidentRows incidents={shown} onOpen={onSelectIncident} victim />
          : <NoResults onClear={() => { setQuery(''); setFramework('all'); setLevel('all'); }} />}
      </div>
    </div>
  );
};

/** The list, or one incident. */
const IncidentsView: React.FC<{ slug?: string | null; globalDomain: GlobalDomain; onSelectIncident: (incident: RealWorldIncident) => void }> = ({ slug, ...rest }) =>
  (slug ? <IncidentPage slug={slug} /> : <IncidentsDirectoryView {...rest} />);

export default IncidentsView;
