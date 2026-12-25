import React from 'react';
import { MITRE_ATLAS_TACTICS, MITRE_ATLAS_TECHNIQUES } from '../../data/data_mitre_atlas';
import { hrefForId } from '../../navigation';
import { MitreAtlasProcedureExample, MitreAtlasTechnique } from '../../types';
import { CaseStep, caseNeighbours, indexCases } from '../../utils/atlasCases';
import HashLink from '../HashLink';
import { Flow } from '../securing-agentic/labParts';

const CASE_STEPS = indexCases(MITRE_ATLAS_TECHNIQUES);

/** The goals of an attacker in the order of the ATLAS matrix, with the ones this technique serves marked. */
export const AtlasGoals: React.FC<{ technique: MitreAtlasTechnique }> = ({ technique }) => {
  const served = new Set((technique.tactics ?? [{ id: technique.tacticId }]).map((t) => t.id));
  return (
    <figure>
      <ol className="flex flex-wrap gap-1.5 text-sm">
        {MITRE_ATLAS_TACTICS.map((t) => {
          const here = served.has(t.id);
          return (
            <li key={t.id}>
              <HashLink href={hrefForId(t.id)} className={`block rounded border px-2.5 py-1 ${here ? 'border-cyan-500 font-semibold text-ink' : 'border-slate-800 text-slate-500 hover:text-ink'}`}>
                {t.name}{here && <span className="sr-only"> (this technique)</span>}
              </HashLink>
            </li>
          );
        })}
      </ol>
      <ul className="mt-4 max-w-prose space-y-1 leading-7 text-slate-300">
        {MITRE_ATLAS_TACTICS.filter((t) => served.has(t.id)).map((t) => <li key={t.id}><strong className="font-semibold text-ink">{t.name}:</strong> {t.description.split('\n')[0]}</li>)}
      </ul>
      <figcaption className="mt-3 text-sm leading-6 text-slate-500">The goals of an attacker, in the order of the ATLAS matrix. A real attack can skip some or come back to them. Diagram by AI Security Nexus.</figcaption>
    </figure>
  );
};

const Box: React.FC<{ label: string; step: CaseStep; here?: boolean }> = ({ label, step, here }) => (
  <div className={`h-full rounded border bg-slate-900 p-3 text-sm leading-6 ${here ? 'border-cyan-500' : 'border-slate-700'}`}>
    <p className="text-slate-500">{label}</p>
    {here ? <p className="font-medium text-ink">{step.name}</p> : <HashLink href={hrefForId(step.id)} className="font-medium text-cyan-400 hover:underline">{step.name}</HashLink>}
  </div>
);

/** What the attacker did right before and right after, in this case study. */
export const AtlasCaseSteps: React.FC<{ technique: MitreAtlasTechnique; example: MitreAtlasProcedureExample }> = ({ technique, example }) => {
  const { before, after } = caseNeighbours(CASE_STEPS, example.caseStudyId, example.stepId);
  if (!before && !after) return null;
  return (
    <Flow
      label={`Steps of the attack: ${example.caseStudyName}`}
      steps={[
        ...(before ? [<Box key="before" label="Just before" step={before} />] : []),
        <Box key="here" label="This step" step={technique} here />,
        ...(after ? [<Box key="after" label="Right after" step={after} />] : []),
      ]}
    />
  );
};
