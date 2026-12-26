import React from 'react';
import { Check } from 'lucide-react';
import { percentOf, Reading, useReading } from '../utils/readingProgress';

/** Accent while you read, green when it is finished: the same two colours in the bar, the circle and the tiles. */
const pagesRead = ({ read, total }: Reading) => `${read} of ${total} pages read`;

const R = 8.75;
const AROUND = 2 * Math.PI * R;

/** The circle on the tile of a guide: as large as the icons, so the number stands next to it. */
export const ReadingRing: React.FC<{ route: string; className?: string }> = ({ route, className = '' }) => {
  const reading = useReading(route);
  const percent = percentOf(reading);
  const done = percent === 100;
  return (
    <span title={pagesRead(reading)} className={`inline-flex h-5 shrink-0 items-center gap-1.5 ${className}`}>
      {!done && <span className={`text-xs font-normal leading-none tabular-nums ${percent > 0 ? 'text-slate-300' : 'text-slate-500'}`}>{percent}%</span>}
      <span className="relative inline-flex h-5 w-5 items-center justify-center" data-ring="">
        <svg viewBox="0 0 20 20" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="2" aria-hidden="true">
          <circle cx="10" cy="10" r={R} className="stroke-slate-800" />
          <circle cx="10" cy="10" r={R} strokeLinecap="round" strokeDasharray={AROUND} strokeDashoffset={AROUND * (1 - percent / 100)} className={`ring-arc ${done ? 'stroke-emerald-500' : 'stroke-cyan-500'} ${percent === 0 ? 'opacity-0' : ''}`} />
        </svg>
        {done && <Check className="animate-pop h-3 w-3 text-emerald-400" strokeWidth={3} aria-hidden="true" />}
      </span>
      <span className="sr-only">{done ? '100% read' : ' read'}</span>
    </span>
  );
};

export interface ProgressPart extends Reading { id: string; current?: boolean }

/** The bar of a guide: one piece for each chapter, as long as its pages. The caller says when it is shown (`flex`, `hidden lg:flex`). */
export const ReadingBar: React.FC<{ parts: ProgressPart[]; className: string }> = ({ parts, className }) => {
  const reading = { read: parts.reduce((n, p) => n + p.read, 0), total: parts.reduce((n, p) => n + p.total, 0) };
  const percent = percentOf(reading);
  return (
    <div role="progressbar" aria-label="Guide progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={pagesRead(reading)} title={pagesRead(reading)} className={`items-center gap-3 ${className}`}>
      <span className="flex min-w-0 flex-1 gap-1">
        {parts.map((p) => (
          <span key={p.id} style={{ flexGrow: p.total }} className={`h-1 basis-0 overflow-hidden rounded-full ${p.current ? 'bg-slate-700' : 'bg-slate-800'}`}>
            <span className={`block h-full rounded-full ${p.read === p.total ? 'bg-emerald-500' : 'bg-cyan-500'}`} style={{ width: `${(p.read / p.total) * 100}%` }} />
          </span>
        ))}
      </span>
      <span className={`w-9 shrink-0 text-right text-xs tabular-nums ${percent === 100 ? 'text-emerald-400' : 'text-slate-400'}`}>{percent}%</span>
    </div>
  );
};
