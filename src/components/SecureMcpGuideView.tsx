import React, { useEffect, useState } from 'react';
import {
  SECURE_MCP_BAR_SECTIONS, SECURE_MCP_CHANGELOG_URL, SECURE_MCP_EDITORIAL_NOTES, SECURE_MCP_EXAMPLES, SECURE_MCP_FORMER_IDS,
  SECURE_MCP_PAGE_EXTRAS, SECURE_MCP_PROTOCOL_CHANGES, SECURE_MCP_UPDATES,
} from '../data/data_secure_mcp_additions';
import {
  SECURE_MCP_ACKNOWLEDGEMENTS, SECURE_MCP_GUIDE_META, SECURE_MCP_GUIDE_SECTIONS, SECURE_MCP_MINIMUM_BAR, SecureMcpControl, SecureMcpGuideSection,
} from '../data/data_secure_mcp_guide';
import { GuideBlock, guideBlockText, plainInline } from '../data/guide_blocks';
import { hrefForId } from '../navigation';
import HashLink from './HashLink';
import { BlockView, Inline, InlineMarks, Paragraphs } from './guide/blocks';
import GuideReader from './guide/GuideReader';
import { GuideDoc, GuidePage, GuideSection, plainText } from './guide/model';
import { Bullets, CodeSample, ExtLink, Fields, Note, SubHeading } from './guide/parts';
import { ControlLink, controlTitle, SecureMcpFigure, SecureMcpProtocolChanges } from './guide/SecureMcpFigures';

const SECURE_MCP_CHECKLIST_STORAGE_KEY = 'ai_security_nexus_secure_mcp_checklist_v1';
const CHECKLIST_ITEMS = SECURE_MCP_MINIMUM_BAR.flatMap((group) => group.items);
/** Wording of an earlier edition of this page, still present in saved ticks. */
const FORMER_ITEMS: Record<string, string> = { 'Structured JSON tool invocation is required.': 'Structured (JSON) tool invocation is required.' };

/** Keeps only true/false values for items that exist in the checklist. */
export const sanitizeChecklist = (raw: unknown): Record<string, boolean> => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean: Record<string, boolean> = {};
  for (const [saved, value] of Object.entries(raw)) {
    const key = Object.hasOwn(FORMER_ITEMS, saved) ? FORMER_ITEMS[saved] : saved;
    if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype' && typeof value === 'boolean' && CHECKLIST_ITEMS.includes(key)) {
      clean[key] = value;
    }
  }
  return clean;
};

const MinimumBarChecklist: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SECURE_MCP_CHECKLIST_STORAGE_KEY);
      if (saved) setChecked(sanitizeChecklist(JSON.parse(saved)));
    } catch {
      // storage unavailable or damaged: every box starts empty
    }
  }, []);
  const done = CHECKLIST_ITEMS.filter((item) => checked[item]).length;

  const toggle = (item: string) => {
    const next = { ...checked, [item]: !checked[item] };
    setChecked(next);
    try {
      localStorage.setItem(SECURE_MCP_CHECKLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable: ticks last until the page is closed
    }
  };
  const reset = () => {
    setChecked({});
    try {
      localStorage.removeItem(SECURE_MCP_CHECKLIST_STORAGE_KEY);
    } catch {
      // nothing stored
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800 pb-3">
        <p role="status" className="text-slate-300"><strong className="font-semibold text-ink">{done} of {CHECKLIST_ITEMS.length}</strong> controls in place</p>
        {done > 0 && <button type="button" onClick={reset} className="text-sm text-cyan-400 hover:underline">Reset checklist</button>}
      </div>
      {SECURE_MCP_MINIMUM_BAR.map((group, g) => (
        <fieldset key={group.title}>
          <legend className="mb-2 text-lg font-semibold text-ink">{group.title}</legend>
          <ul>
            {group.items.map((item, i) => (
              <li key={item} className="max-w-prose border-b border-slate-800 py-1 last:border-0">
                <label className="flex cursor-pointer items-start gap-3 py-2 leading-7 text-slate-300">
                  <input type="checkbox" checked={Boolean(checked[item])} onChange={() => toggle(item)} className="mt-1.5 h-4 w-4 shrink-0 accent-cyan-500" />
                  <span className={checked[item] ? 'text-slate-500' : undefined}>{item}</span>
                </label>
                <p className="pb-2 pl-7 text-sm leading-6 text-slate-500">How: <ControlLink id={SECURE_MCP_BAR_SECTIONS[g][i]} /></p>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
    </div>
  );
};

const Blocks: React.FC<{ blocks: GuideBlock[] }> = ({ blocks }) => (
  <InlineMarks value={{}}>{blocks.map((b, i) => <BlockView key={i} block={b} figure={() => null} />)}</InlineMarks>
);

const Update: React.FC<{ section: string }> = ({ section }) => {
  const update = SECURE_MCP_UPDATES[section];
  return update ? (
    <Note title="Update by this site">
      <p>{update.text}</p>
      {update.links.map((l) => <p key={l.url} className="text-sm"><ExtLink href={l.url}>{l.label}</ExtLink></p>)}
    </Note>
  ) : null;
};

/** One control or risk of the source: its text, then what helps to understand it. */
const controlSection = ({ id, title, blocks }: SecureMcpControl): GuideSection => {
  const examples = SECURE_MCP_EXAMPLES[id] ?? [];
  return {
    id,
    title,
    text: [...blocks.map(guideBlockText), SECURE_MCP_UPDATES[id]?.text ?? '', ...examples.map((e) => e.label)].join(' '),
    render: () => (
      <>
        <Blocks blocks={blocks} />
        <SecureMcpFigure section={id} />
        {examples.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">{examples.length > 1 ? 'Examples' : 'Example'} by AI Security Nexus.</p>
            {examples.map((e) => <CodeSample key={e.label} label={e.label} text={e.text} />)}
          </div>
        )}
        <Update section={id} />
      </>
    ),
  };
};

const IdLinks: React.FC<{ ids: string[] }> = ({ ids }) => (
  <span className="flex flex-wrap gap-x-5 gap-y-1">
    {ids.map((id) => <HashLink key={id} href={hrefForId(id)} className="font-mono text-cyan-400 hover:underline">{id}</HashLink>)}
  </span>
);

const controlPage = (section: SecureMcpGuideSection): GuidePage => {
  const { summary, gist, checks, related } = SECURE_MCP_PAGE_EXTRAS[section.id];
  const agentic = related.filter((id) => id.startsWith('SAA-'));
  const lists = related.filter((id) => !id.startsWith('SAA-'));
  return {
    id: section.id,
    title: section.title,
    summary,
    aliases: SECURE_MCP_FORMER_IDS[section.id],
    sections: [
      {
        id: section.id,
        title: 'In short',
        text: `${section.title} ${gist}`,
        render: () => <><p className="max-w-prose text-lg leading-8 text-slate-300">{gist}</p><SecureMcpFigure section={section.id} /></>,
      },
      ...section.controls.map(controlSection),
      {
        id: `${section.id}-check`,
        title: 'Check your server',
        summary: 'Added by this site. Try these on a test system of your own.',
        text: checks.map((c) => plainInline(`${c.act} ${c.expect}`)).join(' '),
        render: () => (
          <InlineMarks value={{}}>
            <ol className="max-w-prose list-decimal space-y-4 pl-5 leading-7 text-slate-300 marker:text-slate-500">
              {checks.map((c) => (
                <li key={c.act} className="break-words pl-1">
                  <p><Inline text={c.act} /></p>
                  <p className="text-slate-400"><span className="font-medium text-emerald-400">Expected: </span><Inline text={c.expect} /></p>
                </li>
              ))}
            </ol>
          </InlineMarks>
        ),
      },
      {
        id: `${section.id}-related`,
        title: 'Related on this site',
        summary: 'Added by this site.',
        text: related.join(' '),
        render: () => <Fields rows={[['In the risk lists', <IdLinks key="l" ids={lists} />], ['In Securing Agentic Applications', <IdLinks key="a" ids={agentic} />]]} />,
      },
    ],
  };
};

const source = (id: string): SecureMcpGuideSection => {
  const section = SECURE_MCP_GUIDE_SECTIONS.find((s) => s.id === id);
  if (!section) throw new Error(`Unknown section of the Secure MCP guide: ${id}`);
  return section;
};
const introduction = source('introduction-background');
const landscape = source('current-vulnerability-landscape');
const credits = SECURE_MCP_ACKNOWLEDGEMENTS;

export const GUIDE: GuideDoc = {
  route: 'secure-mcp-guide',
  title: SECURE_MCP_GUIDE_META.title,
  edition: `v1.0, ${SECURE_MCP_GUIDE_META.publicationDate.replace(',', '')}`,
  publisher: 'OWASP GenAI Security Project',
  intro: 'How to build an MCP server, the program that lets an AI assistant use your tools and data. Six common risks, eight areas of control, and a checklist to pass before going live.',
  sourceUrl: SECURE_MCP_GUIDE_META.resourceUrl,
  license: SECURE_MCP_GUIDE_META.license,
  changes: 'Changes: split into linked pages, long paragraphs divided, the checklist made interactive, diagrams, examples, checks and dated updates added (listed in the editorial notes).',
  disclaimer: SECURE_MCP_GUIDE_META.disclaimer,
  related: [
    { label: 'OWASP MCP Top 10', href: '#/owasp-mcp-top10' },
    { label: 'Securing Agentic Applications V2', href: '#/securing-agentic-apps' },
  ],
  chapters: [
    {
      id: 'background', title: 'Start here', tagline: 'What an MCP server does, and what goes wrong with it.',
      pages: [
        {
          id: introduction.id, title: introduction.title, summary: 'Why MCP servers need their own controls.',
          sections: [{
            id: introduction.id, title: introduction.title, text: introduction.lead,
            render: () => <><Paragraphs text={introduction.lead} /><SecureMcpFigure section={introduction.id} /></>,
          }],
        },
        {
          id: landscape.id, title: landscape.title, summary: 'Six risks, and the controls that answer each one.',
          sections: [
            { id: landscape.id, title: 'Overview', text: landscape.lead, render: () => <Paragraphs text={landscape.lead} /> },
            ...landscape.controls.map(controlSection),
            {
              id: 'risk-to-control', title: 'From risk to control', summary: 'Added by this site.',
              text: landscape.controls.map((c) => c.title).join(' '),
              render: () => <SecureMcpFigure section="risk-to-control" />,
            },
          ],
        },
        {
          id: 'protocol-2026', title: 'What changed in MCP since this guide', summary: 'The July 2026 version of the protocol, in five rows.',
          sections: [{
            id: 'protocol-2026', title: 'The protocol of July 2026', summary: 'Added by this site, checked in December 2026.',
            text: plainText(SECURE_MCP_PROTOCOL_CHANGES),
            render: () => (
              <>
                <p className="max-w-prose leading-7 text-slate-300">OWASP published this guide in February 2026. A new version of the protocol followed on 28 July 2026. The advice of the guide still holds, but some words have changed meaning, above all “session”. A client or server may support the older version, the new one or both, so check which one yours uses.</p>
                <SecureMcpProtocolChanges />
                <p className="text-sm"><ExtLink href={SECURE_MCP_CHANGELOG_URL}>MCP specification, key changes of version 2026-07-28</ExtLink></p>
              </>
            ),
          }],
        },
      ],
    },
    {
      id: 'controls', title: 'Controls', tagline: 'Eight areas to work through when you build or review a server.',
      pages: SECURE_MCP_GUIDE_SECTIONS.filter((s) => s.id in SECURE_MCP_PAGE_EXTRAS).map(controlPage),
    },
    {
      id: 'checklist', title: 'Minimum bar checklist', tagline: 'Your ticks are saved in this browser only.',
      pages: [{
        id: 'minimum-bar',
        title: 'Minimum bar checklist',
        summary: 'Fifteen points, each linked to the control that explains it.',
        tools: [{ label: 'Minimum bar checklist', id: 'minimum-bar' }],
        sections: [{
          id: 'minimum-bar',
          title: 'MCP Security Minimum Bar (Review Checklist)',
          summary: 'The controls to have in place before a production MCP server goes live.',
          text: `${plainText(SECURE_MCP_MINIMUM_BAR)} ${SECURE_MCP_BAR_SECTIONS.flat().map(controlTitle).join(' ')}`,
          render: () => <MinimumBarChecklist />,
        }],
      }],
    },
    {
      id: 'credits', title: 'Credits',
      pages: [{
        id: 'credits', title: 'Credits and editorial notes', summary: 'Who wrote the document, who supports it, and what this site changed.',
        sections: [
          {
            id: 'credits', title: 'Acknowledgements', text: plainText(credits.contributors),
            render: () => <><SubHeading>Contributors</SubHeading><Bullets items={credits.contributors.map(([name, company]) => `${name}, ${company}`)} plain /></>,
          },
          {
            id: 'supporters', title: 'Project sponsors and supporters', text: plainText([credits.sponsorsNote, credits.supporters]),
            render: () => (
              <>
                {credits.sponsorsNote.map((p) => <p key={p} className="max-w-prose leading-7 text-slate-300">{p}</p>)}
                <p className="max-w-prose leading-7 text-slate-300">The document shows the sponsors as logos; the current list is on the <ExtLink href="https://genai.owasp.org/sponsors/">project’s site</ExtLink>.</p>
                <p className="max-w-prose leading-7 text-slate-300">Project supporters lend their resources and expertise to support the goals of the project.</p>
                <p className="max-w-prose text-sm leading-7 text-slate-400">{credits.supporters.join(', ')}</p>
                <p className="max-w-prose text-sm leading-7 text-slate-400">Supporters list, as of publication date. The <ExtLink href="https://genai.owasp.org/supporters/">full supporter list</ExtLink> is on the project’s site.</p>
              </>
            ),
          },
          { id: 'editorial-notes', title: 'Editorial notes', summary: 'Everything on these pages that differs from the source.', text: plainText(SECURE_MCP_EDITORIAL_NOTES), render: () => <Bullets items={SECURE_MCP_EDITORIAL_NOTES} plain /> },
        ],
      }],
    },
  ],
};

const SecureMcpGuideView: React.FC<{ targetId?: string | null }> = ({ targetId }) => <GuideReader guide={GUIDE} targetId={targetId} />;

export default SecureMcpGuideView;
