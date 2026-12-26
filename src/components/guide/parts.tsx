import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';

/** Typographic building blocks for the guides: open text, hairlines, no boxes in boxes. */

/** Part of the data comes from outside: only a web address may become a link, never `javascript:` or `data:`. */
export const isWebAddress = (url: string): boolean => /^https?:\/\//i.test(url);

export const ExtLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (!isWebAddress(href) ? <>{children}</> : (
  <a href={href} target="_blank" rel="noopener noreferrer" className="break-words text-cyan-400 hover:underline">
    {children}
    <ExternalLink className="ml-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
  </a>
));

/** Splits "Lead: detail" only when the lead is short enough to be a label. */
export const splitLead = (item: string): { lead: string; detail: string } => {
  const at = item.indexOf(': ');
  if (at < 1 || at > 70 || item.slice(0, at).includes('. ')) return { lead: '', detail: item };
  return { lead: item.slice(0, at), detail: item.slice(at + 2) };
};

const WithLead: React.FC<{ text: string }> = ({ text }) => {
  const { lead, detail } = splitLead(text);
  return lead ? <><strong className="font-semibold text-ink">{lead}:</strong> {detail}</> : <>{text}</>;
};

export const Bullets: React.FC<{ items: string[]; ordered?: boolean; plain?: boolean }> = ({ items, ordered, plain }) => {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={`max-w-prose space-y-2 pl-5 leading-7 text-slate-300 marker:text-slate-500 ${ordered ? 'list-decimal' : 'list-disc'}`}>
      {items.map((item, i) => <li key={i} className="break-words pl-1">{plain ? item : <WithLead text={item} />}</li>)}
    </Tag>
  );
};

/** Paragraphs. Source lines that start with a bullet or number become a real list. */
export const Prose: React.FC<{ text: string | string[] }> = ({ text }) => (
  <>
    {(Array.isArray(text) ? text : [text]).map((block, i) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const out: React.ReactNode[] = [];
      let list: string[] = [];
      const flush = () => {
        if (list.length > 0) out.push(<Bullets key={`l${out.length}`} items={list} />);
        list = [];
      };
      for (const line of lines) {
        if (line.startsWith('• ')) list.push(line.slice(2));
        else {
          flush();
          out.push(<p key={`p${out.length}`} className="max-w-prose break-words leading-7 text-slate-300">{line}</p>);
        }
      }
      flush();
      return <React.Fragment key={i}>{out}</React.Fragment>;
    })}
  </>
);

export const SubHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="pt-3 text-lg font-semibold text-ink">{children}</h3>
);

export const Fields: React.FC<{ rows: [string, React.ReactNode][] }> = ({ rows }) => (
  <dl className="grid gap-x-6 gap-y-1 text-sm leading-6 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-y-2">
    {rows.map(([label, value]) => (
      <React.Fragment key={label}>
        <dt className="text-slate-500">{label}</dt>
        <dd className="mb-2 break-words text-slate-300 sm:mb-0">{value}</dd>
      </React.Fragment>
    ))}
  </dl>
);

/** One entry in a list of records (a domain, a test case, a CVE...). */
export const Entry: React.FC<{ id?: string; code?: string; title: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode }> = ({ id, code, title, aside, children }) => (
  <article id={id} className="scroll-mt-32 space-y-3 border-t border-slate-800 pt-5 lg:scroll-mt-20">
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 className="min-w-0 text-base font-semibold text-ink">
        {code && <span className="mr-2 font-mono text-sm font-normal text-slate-500">{code}</span>}
        {title}
      </h3>
      {aside && <div className="text-sm text-slate-500">{aside}</div>}
    </div>
    {children}
  </article>
);

export const DataTable: React.FC<{ headers: string[]; rows: React.ReactNode[][]; caption?: string }> = ({ headers, rows, caption }) => (
  <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={caption ?? headers.join(', ')}>
    <table className="w-full min-w-[34rem] border-collapse text-left text-sm leading-6">
      {caption && <caption className="pb-2 text-left text-sm text-slate-500">{caption}</caption>}
      <thead>
        <tr>{headers.map((h) => <th key={h} scope="col" className="border-b border-slate-700 py-2 pr-5 align-bottom font-semibold text-ink">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="align-top">
            {row.map((cell, j) => (
              <td key={j} className={`border-b border-slate-800 py-2.5 pr-5 ${j === 0 ? 'font-medium text-ink' : 'text-slate-300'}`}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const CopyButton: React.FC<{ text: string; label?: string }> = ({ text, label = 'Copy' }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked by the browser: the text stays selectable
    }
  };
  return (
    <button type="button" onClick={() => void copy()} className="shrink-0 text-sm text-cyan-400 hover:underline">
      <span aria-live="polite">{copied ? 'Copied' : label}</span>
    </button>
  );
};

export const CodeSample: React.FC<{ label: string; text: string }> = ({ label, text }) => (
  <figure className="space-y-1.5">
    <figcaption className="flex items-baseline justify-between gap-4 text-sm text-slate-500">
      {label}
      <CopyButton text={text} />
    </figcaption>
    <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded border border-slate-800 bg-slate-900 p-3 font-mono text-xs leading-6 text-slate-200"><code>{text}</code></pre>
  </figure>
);

export const Note: React.FC<{ title?: string; tone?: 'info' | 'warning'; children: React.ReactNode }> = ({ title, tone = 'info', children }) => (
  <div className={`max-w-prose space-y-1 border-l-2 pl-4 leading-7 text-slate-300 ${tone === 'warning' ? 'border-amber-500' : 'border-cyan-500'}`}>
    {title && <p className={`font-semibold ${tone === 'warning' ? 'text-amber-400' : 'text-ink'}`}>{title}</p>}
    {children}
  </div>
);

const SEVERITY_TONE: Record<string, string> = {
  Critical: 'text-red-400', High: 'text-orange-400', Medium: 'text-amber-400', Low: 'text-slate-400',
};
export const Severity: React.FC<{ level: string }> = ({ level }) => (
  <span className={`font-medium ${SEVERITY_TONE[level] ?? 'text-slate-400'}`}>{level}</span>
);
