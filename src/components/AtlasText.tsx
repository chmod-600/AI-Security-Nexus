import React from 'react';
import { MitreAtlasReference } from '../types';
import { hrefForId } from '../navigation';
import { Block, Inline, parseAtlasText } from '../utils/atlasText';
import HashLink from './HashLink';
import { DataTable, ExtLink, isWebAddress } from './guide/parts';

const Run: React.FC<{ content: Inline[]; references: MitreAtlasReference[] }> = ({ content, references }) => (
  <>
    {content.map((x, i) => {
      switch (x.t) {
        case 'bold': return <strong key={i} className="font-semibold text-ink">{x.text}</strong>;
        case 'code': return <code key={i} className="rounded bg-slate-900 px-1 font-mono text-[0.9em] text-slate-200"><Run content={x.content} references={references} /></code>;
        case 'atlas': return <HashLink key={i} href={hrefForId(x.id)} title={x.id} className="text-cyan-400 hover:underline">{x.text}</HashLink>;
        case 'link': return <ExtLink key={i} href={x.url}>{x.text}</ExtLink>;
        case 'note': {
          const at = references.findIndex((r) => r.externalId === x.key);
          const ref = references[at];
          return ref?.url && isWebAddress(ref.url) ? <sup key={i}><a href={ref.url} target="_blank" rel="noopener noreferrer" aria-label={`Reference ${at + 1}: ${ref.sourceName}`} className="px-0.5 text-cyan-400 hover:underline">{at + 1}</a></sup> : null;
        }
        default: return <React.Fragment key={i}>{x.text}</React.Fragment>;
      }
    })}
  </>
);

const Blocks: React.FC<{ blocks: Block[]; references: MitreAtlasReference[] }> = ({ blocks, references }) => (
  <>
    {blocks.map((b, i) => {
      switch (b.t) {
        case 'list': {
          const Tag = b.ordered ? 'ol' : 'ul';
          return (
            <Tag key={i} className={`max-w-prose space-y-2 pl-5 leading-7 text-slate-300 marker:text-slate-500 ${b.ordered ? 'list-decimal' : 'list-disc'}`}>
              {b.items.map((item, j) => <li key={j} className="space-y-2 pl-1"><Run content={item.content} references={references} /><Blocks blocks={item.children} references={references} /></li>)}
            </Tag>
          );
        }
        case 'table': return <DataTable key={i} headers={b.head.map((c) => c.map((x) => ('text' in x ? x.text : '')).join(''))} rows={b.rows.map((r) => r.map((c, j) => <Run key={j} content={c} references={references} />))} />;
        case 'code': return <pre key={i} className="max-w-prose overflow-x-auto whitespace-pre-wrap break-words rounded border border-slate-800 bg-slate-900 p-3 font-mono text-xs leading-6 text-slate-200"><code><Run content={b.content} references={references} /></code></pre>;
        case 'example': return (
          <figure key={i} className="max-w-prose space-y-1.5">
            <figcaption className="text-sm text-slate-500">Prompt used, with the technique behind each part</figcaption>
            <div className="whitespace-pre-wrap break-words rounded border border-slate-800 bg-slate-900 p-3 font-mono text-xs leading-6 text-slate-200"><Run content={b.content} references={references} /></div>
          </figure>
        );
        case 'quote': return <blockquote key={i} className="max-w-prose border-l-2 border-slate-700 pl-4 leading-7 text-slate-400"><Run content={b.content} references={references} /></blockquote>;
        default: return <p key={i} className="max-w-prose break-words leading-7 text-slate-300"><Run content={b.content} references={references} /></p>;
      }
    })}
  </>
);

const AtlasText: React.FC<{ text: string; references?: MitreAtlasReference[] }> = ({ text, references = [] }) => (
  <Blocks blocks={parseAtlasText(text)} references={references} />
);

export default AtlasText;
