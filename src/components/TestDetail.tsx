import React, { useMemo, useState } from 'react';
import { SecurityTool, TestItem } from '../types';
import { TEST_DATA } from '../data';
import { MITRE_ATLAS_TECHNIQUE_INDEX } from '../data/data_mitre_atlas_index';
import { ResultKind, resultKind, TEST_FIGURES } from '../data/data_test_figures';
import { findCatalogueEntry } from '../data/frameworks';
import { getEnrichedTool } from '../data/tool_details_catalog';
import { hrefForId } from '../navigation';
import { shortId } from '../utils/testsForRisk';
import { useAuditRecords } from '../utils/auditRecords';
import { ToolRows } from './CatalogueLists';
import DetailLayout, { DetailSection } from './DetailLayout';
import { TestFigure } from './figures/TestFigure';
import HashLink from './HashLink';
import { NotesField, ResultPicker } from './ResultPicker';
import ToolDetailModal from './ToolDetailModal';
import { CodeSample, ExtLink, Prose, Severity } from './guide/parts';

interface TestDetailProps {
  test: TestItem;
  onNavigateToOwasp: (id: string) => void;
}

/** Every framework entry a test checks, in a fixed order. */
export const refsOf = (t: TestItem): string[] =>
  [t.owaspTop10Ref, t.owaspMlTop10Ref, t.owaspAgenticRef, t.owaspSaifRef, t.owaspMcpTop10Ref, t.owaspDsgaiRef, t.mitreAtlasRef]
    .filter((x): x is string => Boolean(x));

const nameOf = (id: string) => findCatalogueEntry(id)?.entry.title ?? MITRE_ATLAS_TECHNIQUE_INDEX.find((t) => t.id === id)?.name ?? '';

const Step: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4">
    <span aria-hidden="true" className="mt-0.5 flex h-7 w-7 items-center justify-center rounded border border-cyan-500 text-sm font-medium tabular-nums text-cyan-400">{n}</span>
    <div className="min-w-0">{children}</div>
  </li>
);

const FIXES = [
  { type: 'Remediation', title: 'Remove the cause', border: 'border-emerald-500' },
  { type: 'Mitigation', title: 'Limit the damage', border: 'border-cyan-500' },
] as const;

const RESULTS: Record<ResultKind, { title: string; border: string }> = {
  vulnerable: { title: 'Signs that the system is vulnerable', border: 'border-orange-500' },
  mixed: { title: 'How to read the result', border: 'border-slate-600' },
  safe: { title: 'What a safe system does', border: 'border-emerald-500' },
};

const TestDetail: React.FC<TestDetailProps> = ({ test, onNavigateToOwasp }) => {
  const [tool, setTool] = useState<SecurityTool | null>(null);
  const { recordOf, update } = useAuditRecords();
  const record = recordOf(test.id);
  const siblings = useMemo(() => TEST_DATA.filter((t) => t.pillar === test.pillar), [test.pillar]);
  const refs = refsOf(test);

  const results = RESULTS[resultKind(test.id)];

  const sections: DetailSection[] = [
    { id: 'at-a-glance', title: 'The test at a glance', body: <TestFigure figure={TEST_FIGURES[test.id]} /> },
    {
      id: 'goal',
      title: 'What you want to find out',
      body: <ol className="max-w-prose space-y-4 leading-7 text-slate-300">{test.objectives.map((o, i) => <Step key={o} n={i + 1}>{o}</Step>)}</ol>,
    },
    {
      id: 'run',
      title: 'Run the test',
      body: (
        <ol className="space-y-8">
          {test.payloads.map((p, i) => (
            <Step key={p.name + i} n={i + 1}>
              <h3 className="font-semibold leading-7 text-ink">{p.name}</h3>
              <div className="mt-1 space-y-3">
                <Prose text={p.description} />
                {p.code && <CodeSample label="Payload or command" text={p.code} />}
              </div>
            </Step>
          ))}
        </ol>
      ),
    },
  ];
  if (test.expectedOutput?.length) sections.push({
    id: 'read-the-result',
    title: results.title,
    body: (
      <ul className="max-w-prose space-y-3">
        {test.expectedOutput.map((o) => <li key={o} className={`border-l-2 pl-4 leading-7 text-slate-300 ${results.border}`}>{o}</li>)}
      </ul>
    ),
  });
  sections.push({
    id: 'record',
    title: 'Record your result',
    body: (
      <div className="max-w-prose space-y-3">
        <ResultPicker testId={test.id} value={record.status} onChange={(status) => update(test.id, { status })} />
        <NotesField testId={test.id} value={record.notes} onChange={(notes) => update(test.id, { notes })} />
        <p className="text-sm text-slate-500">Saved in this browser only, and shown in the <HashLink href="#/audit-checklist" className="text-cyan-400 hover:underline">checklist</HashLink>.</p>
      </div>
    ),
  });
  sections.push({
    id: 'fix',
    title: 'Fix it',
    body: (
      <div className="space-y-8">
        {FIXES.map(({ type, title, border }) => {
          const items = test.mitigationStrategies.filter((m) => m.type === type);
          return items.length > 0 && (
            <div key={type}>
              <h3 className="font-semibold text-ink">{title} <span className="font-normal text-slate-500">({type.toLowerCase()})</span></h3>
              <ul className="mt-3 max-w-prose space-y-3">
                {items.map((m) => <li key={m.content} className={`border-l-2 pl-4 leading-7 text-slate-300 ${border}`}>{m.content}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
    ),
  });
  if (test.suggestedTools?.length) sections.push({
    id: 'tools',
    title: 'Tools that help',
    body: <ToolRows tools={test.suggestedTools.map((t) => ({ ...getEnrichedTool(t), name: t.name, description: t.description || getEnrichedTool(t).description }))} onOpen={setTool} />,
  });
  if (refs.length > 0) sections.push({
    id: 'risks',
    title: 'Risks this test checks',
    body: (
      <ul className="border-t border-slate-800">
        {refs.map((id) => (
          <li key={id} className="border-b border-slate-800">
            <HashLink href={hrefForId(id)} className="group grid gap-x-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <span className="font-mono text-sm text-slate-500">{shortId(id)}</span>
              <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{nameOf(id)}</span>
            </HashLink>
          </li>
        ))}
      </ul>
    ),
  });
  if (test.externalResources?.length) sections.push({
    id: 'references',
    title: 'References',
    body: <ul className="space-y-2">{test.externalResources.map((r) => <li key={r.url + r.title}><ExtLink href={r.url}>{r.title}</ExtLink></li>)}</ul>,
  });

  return (
    <DetailLayout
      id={test.id}
      noun="test"
      group={test.pillar}
      index={{ href: '#/tests', label: 'All tests' }}
      siblings={siblings.map((t) => ({ id: t.id, code: t.id, title: t.title, href: `#/detail/${t.id}` }))}
      title={test.title}
      lead={test.summary}
      meta={<p className="text-sm text-slate-500">If it succeeds, the risk is <Severity level={test.riskLevel} />.</p>}
      sections={sections}
    >
      <ToolDetailModal tool={tool} onClose={() => setTool(null)} onNavigateToOwasp={onNavigateToOwasp} />
    </DetailLayout>
  );
};

export default TestDetail;
