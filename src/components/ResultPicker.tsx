import React, { useId } from 'react';
import { AuditStatus, STATUSES } from '../utils/auditRecords';

export const STATUS_TONE: Record<AuditStatus, string> = {
  NOT_TESTED: 'text-slate-400', PASSED: 'text-emerald-400', VULNERABLE: 'text-red-400', MITIGATED: 'text-cyan-400', NA: 'text-slate-500',
};

/** One choice among the possible results of a test. */
export const ResultPicker: React.FC<{ testId: string; value: AuditStatus; onChange: (value: AuditStatus) => void }> = ({ testId, value, onChange }) => {
  const group = useId();
  return (
    <fieldset className="flex flex-wrap gap-x-4 gap-y-1">
      <legend className="sr-only">Result of {testId}</legend>
      {STATUSES.map(([status, label]) => (
        <label key={status} className={`flex min-h-[2.25rem] cursor-pointer items-center gap-1.5 text-sm ${value === status ? `font-semibold ${STATUS_TONE[status]}` : 'text-slate-400 hover:text-ink'}`}>
          <input type="radio" name={group} checked={value === status} onChange={() => onChange(status)} className="h-4 w-4 accent-cyan-500" />
          {label}
        </label>
      ))}
    </fieldset>
  );
};

export const NotesField: React.FC<{ testId: string; value: string; onChange: (value: string) => void }> = ({ testId, value, onChange }) => (
  <textarea
    aria-label={`Notes for ${testId}`}
    value={value}
    maxLength={5000}
    rows={value.length > 90 ? 4 : 2}
    onChange={(e) => onChange(e.target.value)}
    placeholder="Evidence, tool output, ticket links"
    className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-200 placeholder:text-slate-500"
  />
);
