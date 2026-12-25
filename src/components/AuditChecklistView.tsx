import React, { useMemo, useState } from 'react';
import { TEST_DATA } from '../data';
import { GlobalDomain, Pillar, TestItem } from '../types';
import { AuditRecord, AuditStatus, STATUSES, useAuditRecords } from '../utils/auditRecords';
import { auditStats, bySeverity, download, toJson, toMarkdown } from '../utils/auditReport';
import { testInDomain } from '../utils/catalogue';
import { FilterRow, NoResults, PageHead, SearchBox, Select } from './Filters';
import HashLink from './HashLink';
import { NotesField, STATUS_TONE } from './ResultPicker';
import { Severity } from './guide/parts';

const BAR: Record<AuditStatus, string> = {
  PASSED: 'bg-emerald-500', MITIGATED: 'bg-cyan-500', VULNERABLE: 'bg-red-500', NA: 'bg-slate-600', NOT_TESTED: 'bg-slate-800',
};
const BAR_ORDER: AuditStatus[] = ['PASSED', 'MITIGATED', 'VULNERABLE', 'NA', 'NOT_TESTED'];
const labelOf = (status: AuditStatus) => STATUSES.find(([s]) => s === status)?.[1] ?? status;

const Row: React.FC<{
  test: TestItem;
  record: AuditRecord;
  onChange: (change: Partial<Pick<AuditRecord, 'status' | 'notes'>>) => void;
}> = ({ test, record, onChange }) => {
  const [open, setOpen] = useState(false);
  const showNotes = open || record.notes !== '';
  return (
    <li className="content-auto border-b border-slate-800 py-3 [contain-intrinsic-size:auto_4rem]">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[8rem_minmax(0,1fr)_4.5rem_4.5rem_9.5rem]">
        <span className="font-mono text-sm text-slate-500">{test.id}</span>
        <HashLink href={`#/detail/${test.id}`} className="col-span-2 row-start-2 font-medium text-ink hover:text-cyan-400 hover:underline md:col-span-1 md:row-start-auto">{test.title}</HashLink>
        <span className="text-right text-sm md:text-left"><Severity level={test.riskLevel} /></span>
        <button type="button" aria-expanded={showNotes} disabled={record.notes !== ''} onClick={() => setOpen((o) => !o)} className="row-start-3 min-h-[2.5rem] text-left text-sm text-cyan-400 hover:underline disabled:text-slate-500 disabled:no-underline md:row-start-auto">
          {record.notes ? 'Notes' : open ? 'Close note' : 'Add note'}
        </button>
        <select
          aria-label={`Result of ${test.id}`}
          value={record.status}
          onChange={(e) => onChange({ status: STATUSES.find(([s]) => s === e.target.value)?.[0] ?? 'NOT_TESTED' })}
          className={`h-10 rounded border border-slate-600 bg-slate-900 px-2 text-sm ${STATUS_TONE[record.status]}`}
        >
          {STATUSES.map(([s, label]) => <option key={s} value={s}>{label}</option>)}
        </select>
      </div>
      {showNotes && <div className="mt-3 md:pl-36"><NotesField testId={test.id} value={record.notes} onChange={(notes) => { setOpen(true); onChange({ notes }); }} /></div>}
    </li>
  );
};

const AuditChecklistView: React.FC<{ globalDomain: GlobalDomain }> = ({ globalDomain }) => {
  const { records, recordOf, update, reset } = useAuditRecords();
  const [pillar, setPillar] = useState<Pillar | 'ALL'>('ALL');
  const [status, setStatus] = useState<AuditStatus | 'ALL'>('ALL');
  const [sort, setSort] = useState<'severity' | 'id'>('severity');
  const [query, setQuery] = useState('');

  const tests = useMemo(() => TEST_DATA.filter((t) => testInDomain(t, globalDomain)), [globalDomain]);
  const stats = auditStats(tests, records);
  const clean = query.trim().toLowerCase();
  const shown = tests
    .filter((t) => (pillar === 'ALL' || t.pillar === pillar)
      && (status === 'ALL' || recordOf(t.id).status === status)
      && (!clean || `${t.id} ${t.title} ${t.summary} ${recordOf(t.id).notes}`.toLowerCase().includes(clean)))
    .sort(sort === 'severity' ? bySeverity : (a, b) => a.id.localeCompare(b.id));

  const day = () => new Date().toISOString().slice(0, 10);
  const handleReset = () => {
    if (window.confirm('Delete every result and note? This cannot be undone.')) reset();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <PageHead title="Audit checklist">Go through the tests, record each result and export the report. Everything stays in this browser.</PageHead>

      <section aria-label="Progress" className="mt-8">
        <p className="text-ink"><strong className="text-2xl font-semibold tabular-nums">{stats.tested}</strong> <span className="text-slate-400">of {stats.total} tests done ({stats.progressPercent}%)</span></p>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
          {BAR_ORDER.filter((s) => stats.count[s] > 0).map((s) => <span key={s} className={BAR[s]} style={{ width: `${(stats.count[s] / stats.total) * 100}%` }} />)}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
          {BAR_ORDER.map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${BAR[s]} ${s === 'NOT_TESTED' ? 'ring-1 ring-slate-600' : ''}`} />
              {labelOf(s)} <span className="tabular-nums text-ink">{stats.count[s]}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm print:hidden">
        <button type="button" onClick={() => download(`ai-security-assessment-${day()}.md`, 'text/markdown', toMarkdown(tests, records, new Date()))} className="py-1 text-cyan-400 hover:underline">Export Markdown</button>
        <button type="button" onClick={() => download(`ai-security-audit-${day()}.json`, 'application/json', toJson(tests, records, new Date()))} className="py-1 text-cyan-400 hover:underline">Export JSON</button>
        <button type="button" onClick={() => window.print()} className="py-1 text-cyan-400 hover:underline">Print or save as PDF</button>
        <button type="button" onClick={handleReset} className="py-1 text-red-400 hover:underline">Delete all results</button>
      </div>

      <div className="print:hidden">
        <FilterRow count={shown.length === tests.length ? `${tests.length} tests` : `${shown.length} of ${tests.length} tests`}>
          <SearchBox label="Search the checklist" placeholder="Search tests and notes" value={query} onChange={setQuery} />
          <Select label="Area" value={pillar} options={[['ALL', 'Any area'], ...Object.values(Pillar).map((p) => [p, p] as const)]} onChange={setPillar} />
          <Select label="Result" value={status} options={[['ALL', 'Any result'], ...STATUSES]} onChange={setStatus} />
          <Select label="Order" value={sort} options={[['severity', 'Highest risk first'], ['id', 'By code']]} onChange={setSort} />
        </FilterRow>
      </div>

      <div className="mt-6">
        {shown.length > 0 ? (
          <ul className="border-t border-slate-800">
            {shown.map((t) => <Row key={t.id} test={t} record={recordOf(t.id)} onChange={(change) => update(t.id, change)} />)}
          </ul>
        ) : <NoResults onClear={() => { setQuery(''); setPillar('ALL'); setStatus('ALL'); }} />}
      </div>
    </div>
  );
};

export default AuditChecklistView;
