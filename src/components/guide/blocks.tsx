import React, { createContext, useContext } from 'react';
import type { GuideBlock, GuideListItem, ListMarks } from '../../data/guide_blocks';
import HashLink from '../HashLink';
import { DataTable, Entry, ExtLink, Fields, SubHeading } from './parts';

/**
 * Text blocks of the guides that carry their source in full.
 * Links are either external or addresses of this site (`#/…`).
 * Inline marks are read only inside an `InlineMarks` provider, so a guide opts in to them.
 */
interface InlineOptions {
  /** Address of a numbered reference, for `[17]` in the text. */
  referenceHref?: (n: number) => string | null;
}
const InlineContext = createContext<InlineOptions | null>(null);
export const InlineMarks = InlineContext.Provider;

const TOKEN = /(\[[^\]]+\]\((?:https?:|#\/)[^)\s]+\)|`[^`]+`|\*\*[^*]+\*\*|\[\d{1,3}\]|https?:\/\/[^\s)]+[^\s).,;])/;

export const Inline: React.FC<{ text: string }> = ({ text }) => {
  const options = useContext(InlineContext);
  if (!options) return <>{text}</>;
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (i % 2 === 0) return part;
        const link = /^\[([^\]]+)\]\(((?:https?:|#\/)[^)]+)\)$/.exec(part);
        if (link) {
          return link[2].startsWith('#')
            ? <HashLink key={i} href={link[2]} className="text-cyan-400 hover:underline">{link[1]}</HashLink>
            : <ExtLink key={i} href={link[2]}>{link[1]}</ExtLink>;
        }
        if (part.startsWith('`')) return <code key={i} className="break-words font-mono text-[0.9em] text-ink">{part.slice(1, -1)}</code>;
        if (part.startsWith('**')) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
        if (part.startsWith('http')) return <ExtLink key={i} href={part}>{part}</ExtLink>;
        const n = Number(part.slice(1, -1));
        const href = options.referenceHref?.(n);
        return href
          ? <HashLink key={i} href={href} aria-label={`Reference ${n}`} className="text-sm text-cyan-400 hover:underline">{part}</HashLink>
          : part;
      })}
    </>
  );
};

/** Long source paragraphs are divided in the data with a line break. */
export const Paragraphs: React.FC<{ text: string; label?: string }> = ({ text, label }) => (
  <>
    {text.split('\n').map((part, i) => (
      <p key={i} className={`max-w-prose break-words leading-7 text-slate-300 ${i > 0 ? 'mt-3' : ''}`}>
        {i === 0 && label && <strong className="font-semibold text-ink"><Inline text={label} />{/[.?!]$/.test(label) ? ' ' : ': '}</strong>}
        <Inline text={part} />
      </p>
    ))}
  </>
);

const Resource: React.FC<{ resource: NonNullable<GuideListItem['resource']> }> = ({ resource }) => (
  <p className="mt-2 text-sm leading-6 text-slate-500">
    Resource: {resource.url ? <ExtLink href={resource.url}>{resource.label}</ExtLink> : resource.label}
  </p>
);

const MARKS: Record<ListMarks, string> = { 1: 'list-decimal', A: 'list-[upper-alpha]', a: 'list-[lower-alpha]' };

/** Several named points read as rows: name on the left, explanation on the right. */
const readsAsRows = (items: GuideListItem[]): boolean =>
  items.length >= 3 && items.every((i) => i.label && i.text && i.label.length <= 90);

const Rows: React.FC<{ items: GuideListItem[]; numbered: boolean }> = ({ items, numbered }) => {
  const Tag = numbered ? 'ol' : 'ul';
  return (
    <Tag className="border-b border-slate-800">
      {items.map((item, i) => (
        <li key={i} className="grid gap-x-6 gap-y-1 border-t border-slate-800 py-3.5 md:grid-cols-[12rem_minmax(0,1fr)]">
          <p className="break-words font-semibold leading-7 text-ink">
            {numbered && <span className="mr-2 font-normal tabular-nums text-slate-500">{i + 1}.</span>}
            <Inline text={item.label ?? ''} />{/[.?!]$/.test(item.label ?? '') ? ' ' : <span className="sr-only">: </span>}
          </p>
          <div className="min-w-0">
            <Paragraphs text={item.text} />
            {item.children && <div className="mt-2"><ListItems items={item.children} marks={item.childMarks} nested /></div>}
            {item.resource && <Resource resource={item.resource} />}
          </div>
        </li>
      ))}
    </Tag>
  );
};

/** A control with its own sub-points reads as a step: name on its own line, points below. */
export const ListItems: React.FC<{ items: GuideListItem[]; marks?: ListMarks; nested?: boolean }> = ({ items, marks, nested }) => {
  if (!nested && (!marks || marks === '1') && readsAsRows(items)) return <Rows items={items} numbered={marks === '1'} />;
  const Tag = marks ? 'ol' : 'ul';
  const roomy = items.some((item) => item.children || item.resource || item.text.includes('\n'));
  return (
    <Tag className={`max-w-prose pl-5 leading-7 text-slate-300 marker:text-slate-500 ${roomy ? 'space-y-4' : 'space-y-2'} ${marks ? MARKS[marks] : 'list-disc'}`}>
      {items.map((item, i) => (
        <li key={i} className="break-words pl-1">
          {item.text ? <Paragraphs text={item.text} label={item.label} /> : <p className="font-semibold text-ink"><Inline text={item.label ?? ''} /></p>}
          {item.children && <div className="mt-2"><ListItems items={item.children} marks={item.childMarks} nested /></div>}
          {item.resource && <Resource resource={item.resource} />}
        </li>
      ))}
    </Tag>
  );
};

export const BlockView: React.FC<{ block: GuideBlock; figure: (id: Extract<GuideBlock, { type: 'figure' }>['figure']) => React.ReactNode }> = ({ block, figure }) => {
  switch (block.type) {
    case 'p':
      return block.text
        ? <Paragraphs text={block.text} label={block.label} />
        : <p className="font-semibold text-ink">{block.label}</p>;
    case 'heading':
      return <SubHeading><Inline text={block.text} /></SubHeading>;
    case 'list':
      return <ListItems items={block.items} marks={block.marks} />;
    case 'table':
      return <DataTable caption={block.caption} headers={block.headers} rows={block.rows.map((row) => row.map((cell, i) => <Inline key={i} text={cell} />))} />;
    case 'records':
      return (
        <div className="space-y-6">
          <p className="text-sm text-slate-500">{block.caption && `${block.caption}. `}Listed by: {block.headers[0]}</p>
          {block.rows.map((row) => (
            <Entry key={row[0]} title={<Inline text={row[0]} />}>
              <Fields rows={row.slice(1).map((cell, i): [string, React.ReactNode] => [block.headers[i + 1], <Inline key={i} text={cell} />])} />
            </Entry>
          ))}
        </div>
      );
    case 'notes':
      return (
        <div className="border-t border-slate-800 pt-3 text-sm leading-6 text-slate-400">
          <p className="font-medium text-slate-300">Notes of the source</p>
          {block.items.map((item) => <p key={item.n} className="mt-1 max-w-prose break-words">[{item.n}] <Inline text={item.text} /></p>)}
        </div>
      );
    case 'figure':
      return <>{figure(block.figure)}</>;
  }
};
