import React from 'react';
import { Check } from 'lucide-react';
import { TOOL_STAGES } from '../../data/tool_stages';

/** Four moments of an AI system, with the ones where the tool is used marked. */
export const ToolStageStrip: React.FC<{ stages: string }> = ({ stages }) => (
  <figure>
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {TOOL_STAGES.map((s, i) => {
        const here = stages.includes(s.id);
        return (
          <li key={s.id} className={`rounded border p-3 text-sm leading-5 ${here ? 'border-cyan-500 bg-slate-900' : 'border-slate-800'}`}>
            <p className={here ? 'font-semibold text-ink' : 'text-slate-500'}>
              {i + 1}. {s.title}{here && <><Check className="ml-1.5 inline h-4 w-4 align-[-0.2em] text-cyan-400" aria-hidden="true" /><span className="sr-only"> (used here)</span></>}
            </p>
            <p className={`mt-0.5 ${here ? 'text-slate-300' : 'text-slate-500'}`}>{s.text}</p>
          </li>
        );
      })}
    </ol>
    <figcaption className="mt-2 text-sm text-slate-500">When it is used, from the use case below. Diagram by AI Security Nexus.</figcaption>
  </figure>
);
