import React from 'react';
import { RealWorldIncident } from '../types';
import { Fields, Severity } from './guide/parts';
import { Flow } from './securing-agentic/labParts';

const MISSING = 'Not documented: see the linked source.';

/** What happened, in order: the attack, the damage, the response. Shown in the dialog and on the incident's own page. */
export const IncidentRecord: React.FC<{ incident: RealWorldIncident; heading: 'h2' | 'h3' }> = ({ incident, heading: Heading }) => {
  const facts: [string, React.ReactNode][] = [];
  if (incident.targetOrVictim) facts.push(['Affected', incident.targetOrVictim]);
  if (incident.severity) facts.push(['Severity', <Severity level={incident.severity} />]);
  if (incident.cveOrAdvisoryId && incident.cveOrAdvisoryId !== 'N/A') facts.push(['Reference', <span className="font-mono">{incident.cveOrAdvisoryId}</span>]);

  const event: [string, string | undefined, string][] = [
    ['How the attack worked', incident.attackVector, 'border-red-500'],
    ['What damage it did', incident.impact, 'border-orange-500'],
  ];
  const story: [string, string | undefined, string][] = [
    ['How it was handled', incident.recoveryTime, 'border-slate-600'],
    ['What followed', incident.repercussions, 'border-slate-600'],
    ['How to prevent it', incident.remediation, 'border-emerald-500'],
    ['What to take away', incident.lessonsLearned, 'border-cyan-500'],
  ];

  return (
    <>
      {facts.length > 0 && <Fields rows={facts} />}
      <Flow
        label="The incident"
        steps={event.map(([label, text, tone]) => (
          <div key={label} className={`h-full rounded border bg-slate-900 p-4 ${tone}`}>
            <Heading className="font-semibold text-ink">{label}</Heading>
            <p className="mt-1 leading-7 text-slate-300">{text || MISSING}</p>
          </div>
        ))}
      />
      <ol>
        {story.map(([label, text, tone]) => (
          <li key={label} className="relative border-l border-slate-700 pb-6 pl-6 last:border-transparent last:pb-0">
            <span aria-hidden="true" className={`absolute -left-[7px] top-1.5 h-[13px] w-[13px] rounded-full border-2 bg-slate-950 ${tone}`} />
            <Heading className="font-semibold text-ink">{label}</Heading>
            <p className="mt-1 max-w-prose leading-7 text-slate-300">{text || MISSING}</p>
          </li>
        ))}
      </ol>
    </>
  );
};
