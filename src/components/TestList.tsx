import React, { useMemo, useState } from 'react';
import { Pillar, TestItem } from '../types';
import { MITRE_ATLAS_TECHNIQUE_INDEX } from '../data/data_mitre_atlas_index';
import { hrefForId } from '../navigation';
import { useAuditRecords, STATUSES } from '../utils/auditRecords';
import { FilterRow, NoResults, PageHead, SearchBox, Select } from './Filters';
import HashLink from './HashLink';
import { STATUS_TONE } from './ResultPicker';
import { Severity } from './guide/parts';

type Source = 'all' | 'top10' | 'mltop10' | 'agenttop10' | 'saiftop10' | 'mcptop10' | 'aitg' | 'atlas';

const SOURCES: readonly (readonly [Source, string])[] = [
  ['all', 'Any framework'], ['aitg', 'OWASP AI Testing Guide'], ['top10', 'LLM Top 10'], ['mltop10', 'ML Top 10'],
  ['agenttop10', 'Agentic Top 10'], ['mcptop10', 'MCP Top 10'], ['saiftop10', 'Google SAIF'], ['atlas', 'MITRE ATLAS'],
];

const hasSource = (t: TestItem, source: Source): boolean => {
  switch (source) {
    case 'top10': return Boolean(t.owaspTop10Ref);
    case 'mltop10': return Boolean(t.owaspMlTop10Ref);
    case 'agenttop10': return Boolean(t.owaspAgenticRef);
    case 'saiftop10': return Boolean(t.owaspSaifRef);
    case 'mcptop10': return Boolean(t.owaspMcpTop10Ref);
    case 'aitg': return t.id.startsWith('AITG');
    case 'atlas': return Boolean(t.mitreAtlasRef);
    default: return true;
  }
};


const textOf = (t: TestItem): string => [
  t.id, t.title, t.summary, t.pillar, t.riskLevel,
  t.owaspTop10Ref, t.owaspMlTop10Ref, t.owaspAgenticRef, t.owaspSaifRef, t.owaspMcpTop10Ref, t.owaspDsgaiRef, t.mitreAtlasRef,
  ...t.objectives,
  ...t.payloads.map((p) => `${p.name} ${p.description} ${p.code ?? ''}`),
  ...t.mitigationStrategies.map((m) => m.content),
].filter(Boolean).join(' ').toLowerCase();

const TestList: React.FC<{ tests: TestItem[]; category: string }> = ({ tests, category }) => {
  const [sort, setSort] = useState<'id' | 'severity'>('id');
  const [source, setSource] = useState<Source>('all');
  const [query, setQuery] = useState('');
  const { recordOf } = useAuditRecords();

  const shown = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return tests.filter((t) => hasSource(t, source) && (!clean || textOf(t).includes(clean)));
  }, [tests, source, query]);

  const groups = useMemo((): [string, TestItem[]][] => {
    if (sort === 'severity') {
      return (['Critical', 'High', 'Medium', 'Low'] as const)
        .map((level): [string, TestItem[]] => [`${level} risk`, shown.filter((t) => t.riskLevel === level)])
        .filter(([, items]) => items.length > 0);
    }
    return Object.values(Pillar)
      .map((p): [string, TestItem[]] => [p, shown.filter((t) => t.pillar === p)])
      .filter(([, items]) => items.length > 0);
  }, [shown, sort]);

  const techniques = useMemo(() => {
    const ids = [...new Set(tests.map((t) => t.mitreAtlasRef).filter((x): x is string => Boolean(x)))].sort();
    return ids.map((id) => ({ id, name: MITRE_ATLAS_TECHNIQUE_INDEX.find((t) => t.id === id)?.name ?? '' }));
  }, [tests]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <PageHead title={category}>Step-by-step checks: what to look for, what to send, how to read the answer and how to fix it.</PageHead>

      <FilterRow count={shown.length === tests.length ? `${tests.length} tests` : `${shown.length} of ${tests.length} tests`}>
        <SearchBox label="Search tests" placeholder="Search tests, for example jailbreak or pickle" value={query} onChange={setQuery} />
        <Select label="Framework" value={source} options={SOURCES} onChange={setSource} />
        <Select label="Group by" value={sort} options={[['id', 'By area'], ['severity', 'By risk level']]} onChange={setSort} />
      </FilterRow>

      <div className="mt-6 space-y-10">
        {groups.length === 0 && <NoResults onClear={() => { setQuery(''); setSource('all'); }} />}
        {groups.map(([title, items]) => (
          <section key={title} aria-label={title}>
            <h2 className="border-b border-slate-800 pb-2 font-semibold text-ink">{title} <span className="font-normal text-slate-500">{items.length}</span></h2>
            <ul>
              {items.map((t) => {
                const { status } = recordOf(t.id);
                return (
                  <li key={t.id} className="content-auto border-b border-slate-800 [contain-intrinsic-size:auto_3.5rem]">
                    <HashLink href={`#/detail/${t.id}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)_7rem_4.5rem]">
                      <span className="col-span-2 font-mono text-sm text-slate-500 sm:col-span-1">{t.id}</span>
                      <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{t.title}</span>
                      <span className={`hidden text-sm sm:block ${STATUS_TONE[status]}`}>{status !== 'NOT_TESTED' && STATUSES.find(([s]) => s === status)?.[1]}</span>
                      <span className="text-right text-sm"><Severity level={t.riskLevel} /></span>
                    </HashLink>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {techniques.length > 0 && (
        <details className="mt-12 border-t border-slate-800">
          <summary className="cursor-pointer py-4 font-semibold text-ink hover:text-cyan-400">MITRE ATLAS techniques these tests cover ({techniques.length})</summary>
          <ul className="grid gap-x-8 pb-4 sm:grid-cols-2 lg:grid-cols-3">
            {techniques.map((t) => (
              <li key={t.id}>
                <HashLink href={hrefForId(t.id)} className="group block py-1.5 text-sm">
                  <span className="mr-2 font-mono text-slate-500">{t.id}</span>
                  <span className="text-slate-200 group-hover:text-cyan-400 group-hover:underline">{t.name}</span>
                </HashLink>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
};

export default TestList;
