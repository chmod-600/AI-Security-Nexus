import { MitreAtlasTechnique } from '../types';

export interface CaseStep { id: string; name: string }
export interface CaseNeighbours { before?: CaseStep; after?: CaseStep }

const keyOf = (caseId: string, step: number): string => `${caseId}/${step}`;
const stepNumber = (stepId?: string): number | null => {
  const match = /^S(\d+)$/.exec(stepId ?? '');
  return match ? Number(match[1]) : null;
};

/** Every step of every MITRE case study, found through the techniques that cite it. */
export const indexCases = (techniques: MitreAtlasTechnique[]): Map<string, CaseStep> => {
  const steps = new Map<string, CaseStep>();
  for (const t of techniques) for (const p of t.procedureExamples ?? []) {
    const n = stepNumber(p.stepId);
    if (n !== null) steps.set(keyOf(p.caseStudyId, n), { id: t.id, name: t.name });
  }
  return steps;
};

/** The steps right before and after this one. A step missing from the data is left out, never guessed. */
export const caseNeighbours = (steps: Map<string, CaseStep>, caseId: string, stepId?: string): CaseNeighbours => {
  const n = stepNumber(stepId);
  return n === null ? {} : { before: steps.get(keyOf(caseId, n - 1)), after: steps.get(keyOf(caseId, n + 1)) };
};
