import React from 'react';
import { ArrowDown, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { FigureBox, FigureTone, GuideFigureData } from '../../data/guide_figures';
import HashLink from '../HashLink';
import { Flow } from '../securing-agentic/labParts';
import { DataTable } from '../guide/parts';

/** One renderer for the pictures described in data, so every guide draws them the same way. */

const BORDER: Record<FigureTone, string> = { bad: 'border-red-500', good: 'border-emerald-500', warn: 'border-amber-500', accent: 'border-cyan-500' };
const BAR: Record<FigureTone, string> = { bad: 'bg-red-500', good: 'bg-emerald-500', warn: 'bg-amber-500', accent: 'bg-cyan-500' };
const border = (tone?: FigureTone) => (tone ? BORDER[tone] : 'border-slate-700');
const Mark: React.FC<{ tone?: FigureTone }> = ({ tone }) => {
  if (tone === 'bad') return <X className="mr-1.5 inline h-4 w-4 align-[-0.2em] text-red-400" aria-hidden="true" />;
  if (tone === 'good') return <Check className="mr-1.5 inline h-4 w-4 align-[-0.2em] text-emerald-400" aria-hidden="true" />;
  return null;
};

const BoxView: React.FC<{ box: FigureBox; number?: number }> = ({ box, number }) => (
  <div className={`h-full rounded border bg-slate-900 p-3 text-sm leading-6 text-slate-400 ${border(box.tone)}`}>
    <p className="font-medium text-ink">
      {number !== undefined && <span className="mr-2 font-mono text-xs font-normal text-slate-500">{number}</span>}
      <Mark tone={box.tone} />
      {box.href ? <HashLink href={box.href} className="text-cyan-400 hover:underline">{box.title}</HashLink> : box.title}
    </p>
    {box.text && <p>{box.text}</p>}
  </div>
);

const Loop: React.FC<{ text: string }> = ({ text }) => (
  <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-400"><RotateCcw className="mt-1 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />{text}</p>
);

const Steps: React.FC<{ label: string; steps: FigureBox[] }> = ({ label, steps }) => (
  <Flow label={label} steps={steps.map((s) => <BoxView key={s.title} box={s} />)} />
);

const COLUMNS: Record<number, string> = { 2: 'sm:grid-cols-2', 3: 'md:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' };

const Draw: React.FC<{ figure: GuideFigureData }> = ({ figure: f }) => {
  switch (f.kind) {
    case 'flow': return <><Steps label={f.caption} steps={f.steps} />{f.loop && <Loop text={f.loop} />}</>;
    case 'paths': return (
      <div className="space-y-4">
        {f.paths.map((p) => (
          <div key={p.name}>
            <p className="mb-2 text-sm font-medium text-slate-300">{p.name}</p>
            <Steps label={p.name} steps={p.steps} />
          </div>
        ))}
      </div>
    );
    case 'cards': return (
      <>
        <ol className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {f.cards.map((c, i) => <li key={c.title}><BoxView box={c} number={f.plain ? undefined : i + 1} /></li>)}
        </ol>
        {f.loop && <Loop text={f.loop} />}
      </>
    );
    case 'columns': return (
      <div className={`grid gap-2 ${COLUMNS[f.columns.length]}`}>
        {f.columns.map((c) => (
          <div key={c.title} className={`rounded border bg-slate-900 p-3 text-sm leading-6 text-slate-400 ${border(c.tone)}`}>
            <p className="font-medium text-ink"><Mark tone={c.tone} />{c.title}</p>
            {c.text && <p>{c.text}</p>}
            {c.items && <ul className="mt-2">{c.items.map((i) => <li key={i} className="border-t border-slate-800 py-1.5 text-slate-300">{i}</li>)}</ul>}
          </div>
        ))}
      </div>
    );
    case 'fan': return (
      <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)]">
        <ul className="grid grid-cols-2 gap-2 text-sm leading-5 text-slate-300 md:grid-cols-1">
          {f.from.map((x) => <li key={x} className="rounded border border-slate-700 bg-slate-900 px-3 py-2">{x}</li>)}
        </ul>
        <ArrowDown className="mx-auto h-4 w-4 text-slate-500 md:hidden" aria-hidden="true" />
        <ArrowRight className="hidden h-4 w-4 text-slate-500 md:block" aria-hidden="true" />
        <div className="space-y-2">
          <BoxView box={f.into} />
          {f.then && <><ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" /><BoxView box={f.then} /></>}
        </div>
      </div>
    );
    case 'cases': return (
      <ul className="divide-y divide-slate-800 text-sm leading-6">
        {f.cases.map((c) => (
          <li key={c.name} className="grid gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0 md:grid-cols-3">
            <div>
              <p className="font-medium text-ink">{c.name}</p>
              <p className="text-slate-400">{c.trick}</p>
            </div>
            <div className="border-l-2 border-red-500 pl-3">
              <p className="font-medium text-red-400"><Mark tone="bad" />{f.bad}</p>
              <p className="text-slate-300">{c.bad}</p>
            </div>
            <div className="border-l-2 border-emerald-500 pl-3">
              <p className="font-medium text-emerald-400"><Mark tone="good" />{f.good}</p>
              <p className="text-slate-300">{c.good}</p>
            </div>
          </li>
        ))}
      </ul>
    );
    case 'table': return <DataTable headers={f.headers} rows={f.rows} />;
    case 'bars': return (
      <>
        <ul className="space-y-3 text-sm leading-6">
          {f.bars.map((b) => (
            <li key={b.name}>
              <p className="flex justify-between gap-4 text-slate-300"><span>{b.name}</span><span className="shrink-0 font-medium text-ink">{b.shown}</span></p>
              <div className="mt-1 h-2 rounded-sm bg-slate-800" aria-hidden="true"><div data-bar="" className={`h-2 origin-left rounded-sm ${BAR[b.tone ?? 'accent']}`} style={{ width: `${(b.value / f.max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
        {f.note && <p className="mt-3 max-w-prose text-sm leading-6 text-slate-400">{f.note}</p>}
      </>
    );
  }
};

export const GuideFigure: React.FC<{ figure: GuideFigureData }> = ({ figure }) => (
  <figure className="space-y-3 border-y border-slate-800 py-4">
    <figcaption className="text-sm leading-6 text-slate-300">
      {figure.caption} <span className="text-slate-500">Diagram by AI Security Nexus.</span>
    </figcaption>
    <Draw figure={figure} />
  </figure>
);
