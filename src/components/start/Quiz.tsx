import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Question } from '../../data/data_start';
import { Inline, InlineMarks } from '../guide/blocks';

/** One question. Every answer explains itself, and you can choose again. */
export const QuizQuestion: React.FC<{ question: Question; initial?: number | null }> = ({ question, initial = null }) => {
  const [picked, setPicked] = useState<number | null>(initial);
  const choice = picked === null ? null : question.options[picked];
  return (
    <fieldset className="max-w-prose space-y-3">
      <legend className="font-medium leading-7 text-ink">{question.ask}</legend>
      <ul className="space-y-2">
        {question.options.map((o, i) => {
          const on = picked === i;
          const tone = !on ? 'border-slate-700 text-slate-300 hover:border-cyan-500' : o.right ? 'border-emerald-500 text-ink' : 'border-red-500 text-ink';
          return (
            <li key={o.text}>
              <button type="button" aria-pressed={on} onClick={() => setPicked(i)} className={`flex w-full items-start gap-3 rounded border px-4 py-3 text-left leading-6 ${tone}`}>
                <span className="min-w-0 flex-1">{o.text}</span>
                {on && (o.right ? <Check className="animate-pop mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" /> : <X className="animate-pop mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />)}
              </button>
            </li>
          );
        })}
      </ul>
      <div role="status" aria-live="polite">
        {choice && (
          <p key={picked} className={`border-l-2 pl-4 leading-7 text-slate-300 ${choice.right ? 'border-emerald-500' : 'border-red-500'}`}>
            <strong className={`font-semibold ${choice.right ? 'text-emerald-400' : 'text-red-400'}`}>{choice.right ? 'Right.' : 'Not this one.'}</strong>{' '}
            <InlineMarks value={{}}><Inline text={choice.why.replace(/^Yes[.:] ?/, '').replace(/^[a-z]/, (c) => c.toUpperCase())} /></InlineMarks>
          </p>
        )}
      </div>
    </fieldset>
  );
};

export const Quiz: React.FC<{ questions: Question[] }> = ({ questions }) => (
  <div className="space-y-10">{questions.map((q) => <QuizQuestion key={q.ask} question={q} />)}</div>
);
