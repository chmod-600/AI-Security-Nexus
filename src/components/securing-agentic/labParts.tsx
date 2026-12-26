import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

/** Shared pieces of the interactive labs, in the same open style as the guides. */

export const Choice: React.FC<{ on: boolean; onClick: () => void; children: React.ReactNode; label?: string }> = ({ on, onClick, children, label }) => (
  <button
    type="button"
    aria-pressed={on}
    aria-label={label}
    onClick={onClick}
    className={`min-h-[2.25rem] rounded border px-3 py-1 text-left text-sm ${on ? 'border-cyan-500 bg-slate-900 font-medium text-cyan-400' : 'border-slate-700 text-slate-300 hover:border-slate-500 hover:text-ink'}`}
  >
    {children}
  </button>
);

export const Choices: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
    <span className="mr-1 text-sm text-slate-500">{label}</span>
    {children}
  </div>
);

export const Reset: React.FC<{ onClick: () => void; children?: React.ReactNode }> = ({ onClick, children = 'Reset' }) => (
  <button type="button" onClick={onClick} className="min-h-[2.25rem] px-2 text-sm text-cyan-400 hover:underline">{children}</button>
);

/** The outcome of a lab. The title always says it in words, colour only repeats it. */
export const Verdict: React.FC<{ good: boolean; title: string; children: React.ReactNode }> = ({ good, title, children }) => (
  <div role="status" aria-live="polite" className={`border-l-2 pl-4 leading-7 text-slate-300 transition-colors duration-300 ${good ? 'border-emerald-500' : 'border-red-500'}`}>
    <p className={`font-semibold ${good ? 'text-emerald-400' : 'text-red-400'}`}>{title}</p>
    {children}
  </div>
);

export const Small: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="max-w-prose text-sm leading-6 text-slate-500">{children}</p>
);

export const Term: React.FC<{ name: React.ReactNode; children: React.ReactNode }> = ({ name, children }) => (
  <div>
    <dt className="font-semibold text-ink">{name}</dt>
    <dd className="mt-0.5 leading-7 text-slate-300">{children}</dd>
  </div>
);

export const Code: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="mr-2 font-mono text-sm font-normal text-slate-500">{children}</span>
);

export const Box: React.FC<{ title: string; children?: React.ReactNode; dashed?: boolean }> = ({ title, children, dashed }) => (
  <div className={`h-full rounded border p-3 text-sm leading-6 text-slate-400 ${dashed ? 'border-dashed border-slate-600' : 'border-slate-700 bg-slate-900'}`}>
    <p className="font-medium text-ink">{title}</p>
    {children}
  </div>
);

/** Steps joined by arrows: a column on phones, a row from `sm` when there is room. */
export const Flow: React.FC<{ label: string; steps: React.ReactNode[]; stacked?: boolean }> = ({ label, steps, stacked }) => (
  <ol aria-label={label} data-draw="" className={`flex flex-col gap-2 ${stacked ? '' : 'sm:flex-row sm:items-stretch'}`}>
    {steps.map((step, i) => (
      <li key={i} className={`flex min-w-0 flex-col gap-2 ${stacked ? '' : 'sm:flex-1 sm:flex-row sm:items-center'}`}>
        <div className="min-w-0 flex-1 self-stretch">{step}</div>
        {i < steps.length - 1 && (
          <>
            <ArrowDown className={`h-4 w-4 shrink-0 self-center text-slate-500 ${stacked ? '' : 'sm:hidden'}`} aria-hidden="true" />
            {!stacked && <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-500 sm:block" aria-hidden="true" />}
          </>
        )}
      </li>
    ))}
  </ol>
);

export const Meter: React.FC<{ value: number; max: number; label: string; tone?: string }> = ({ value, max, label, tone = 'bg-cyan-500' }) => (
  <div role="img" aria-label={label} className="flex gap-0.5">
    {Array.from({ length: max }, (_, i) => <span key={i} className={`h-1.5 flex-1 transition-colors duration-300 ${i < value ? tone : 'bg-slate-800'}`} />)}
  </div>
);
