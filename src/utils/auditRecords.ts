import { useCallback, useEffect, useState } from 'react';

export type AuditStatus = 'NOT_TESTED' | 'PASSED' | 'VULNERABLE' | 'MITIGATED' | 'NA';

export interface AuditRecord {
  status: AuditStatus;
  notes: string;
  updatedAt: string;
}

export const STORAGE_KEY = 'ai_security_nexus_audit_state_v1';

export const STATUSES: readonly (readonly [AuditStatus, string])[] = [
  ['NOT_TESTED', 'Not tested'],
  ['PASSED', 'Passed'],
  ['VULNERABLE', 'Vulnerable'],
  ['MITIGATED', 'Mitigated'],
  ['NA', 'Not applicable'],
];

const EMPTY: AuditRecord = { status: 'NOT_TESTED', notes: '', updatedAt: '' };
const validStatuses = new Set<AuditStatus>(STATUSES.map(([s]) => s));

/** Stored data is untrusted: only known fields and values survive, with size limits. */
export const sanitizeRecords = (parsed: unknown): Record<string, AuditRecord> => {
  const sanitized: Record<string, AuditRecord> = {};
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return sanitized;
  for (const [key, val] of Object.entries(parsed)) {
    // Guard against prototype poisoning and oversized input
    if (key.length <= 50 && key !== '__proto__' && key !== 'constructor' && key !== 'prototype' && val && typeof val === 'object') {
      const rec = val as Partial<AuditRecord>;
      sanitized[key] = {
        status: rec.status && validStatuses.has(rec.status) ? rec.status : 'NOT_TESTED',
        notes: typeof rec.notes === 'string' ? rec.notes.slice(0, 5000) : '',
        updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt.slice(0, 50) : '',
      };
    }
  }
  return sanitized;
};

const read = (): Record<string, AuditRecord> => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? sanitizeRecords(JSON.parse(saved)) : {};
  } catch {
    return {}; // storage unavailable or damaged
  }
};

/** Results of the tests, kept in this browser. The checklist and each test page share them. */
export const useAuditRecords = () => {
  const [records, setRecords] = useState<Record<string, AuditRecord>>({});
  useEffect(() => { setRecords(read()); }, []);

  const save = useCallback((next: Record<string, AuditRecord>) => {
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable: the result lasts for this visit only
    }
  }, []);

  const update = (testId: string, change: Partial<Pick<AuditRecord, 'status' | 'notes'>>) =>
    save({ ...records, [testId]: { ...(records[testId] ?? EMPTY), ...change, updatedAt: new Date().toISOString() } });

  return { records, recordOf: (id: string) => records[id] ?? EMPTY, update, reset: () => save({}) };
};
