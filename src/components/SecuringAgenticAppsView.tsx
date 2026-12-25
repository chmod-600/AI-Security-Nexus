import React, { useMemo, useState } from 'react';
import {
  SECURING_AGENTIC_APPS_META, SAA_CHAPTERS, SAA_THREATS, SAA_EDITORIAL_NOTES, blockText,
  SaaBlock, SaaChapter, SaaSection,
} from '../data/data_securing_agentic_apps';
import { SECURING_AGENTIC_SECTION_FIGURES } from '../data/guide_figures_securing_agentic';
import { FiguredBlocks } from './figures/FiguredBlocks';
import { navigate } from '../utils/navigate';
import HashLink from './HashLink';
import GuideReader from './guide/GuideReader';
import { GuideDoc, GuidePage, GuideSection, plainText } from './guide/model';
import { ListItems, Paragraphs } from './guide/blocks';
import { Bullets, DataTable, ExtLink, Note, SubHeading } from './guide/parts';
import { SaaFigure } from './securing-agentic/SaaFigures';
import { SaaWidget, SAA_WIDGET_LABELS } from './securing-agentic/SaaWidgets';

const ROUTE = 'securing-agentic-apps';
const goToSection = (id: string) => navigate(`#/${ROUTE}/${id}`);

const Block: React.FC<{ block: SaaBlock; focusThreat: string | null }> = ({ block, focusThreat }) => {
  switch (block.type) {
    case 'p':
      return <Paragraphs text={block.text} label={block.label} />;
    case 'heading':
      return <SubHeading>{block.text}</SubHeading>;
    case 'figure':
      return <SaaFigure id={block.figure} />;
    case 'list':
      return <ListItems items={block.items} marks={block.ordered ? '1' : undefined} />;
    case 'callout':
      return <Note title={block.title} tone={block.tone === 'warning' ? 'warning' : 'info'}><Paragraphs text={block.text} /></Note>;
    case 'table':
      return (
        <DataTable
          caption={block.caption}
          headers={block.headers}
          rows={block.rows.map((row) => row.map((cell) => (/^https?:\/\//.test(cell) ? <ExtLink href={cell}>{cell.replace(/^https?:\/\//, '')}</ExtLink> : cell)))}
        />
      );
    case 'formula':
      return (
        <figure className="border-y border-slate-800 py-4">
          <div className="break-words font-mono text-sm leading-7 text-ink">{block.text}</div>
          {block.caption && <figcaption className="mt-1 text-sm text-slate-500">{block.caption}</figcaption>}
        </figure>
      );
    case 'links':
      return <ul aria-label="References" className="space-y-1 text-sm leading-6">{block.items.map((l) => <li key={l.url}><ExtLink href={l.url}>{l.label}</ExtLink></li>)}</ul>;
    case 'widget':
      return (
        <div className="space-y-3 border-t border-slate-800 pt-4">
          <h3 className="font-semibold text-ink">{SAA_WIDGET_LABELS[block.widget]}</h3>
          <SaaWidget
            id={block.widget}
            onJumpToSection={goToSection}
            focusThreat={focusThreat}
          />
        </div>
      );
  }
};

const numbered = (s: SaaSection) => (s.number.includes('.') ? `${s.number} ${s.title}` : s.title);

const wordsIn = (s: SaaSection) => s.blocks.map(blockText).join(' ').split(/\s+/).filter(Boolean).length;
/** A chapter shorter than this reads better as one page. */
const ONE_PAGE_WORDS = 1000;
/** Inside a group, a section longer than this gets a page of its own. */
const OWN_PAGE_WORDS = 430;
/** A page that already holds this much is not given another section. */
const FULL_PAGE_WORDS = 1100;

interface PageDraft { title: string; group?: string; closed?: boolean; sections: SaaSection[] }

/** Follows the source's own numbering: one page per group, long sections apart, short chapters whole. */
export const splitChapter = (chapter: SaaChapter): PageDraft[] => {
  if (chapter.sections.reduce((n, s) => n + wordsIn(s), 0) < ONE_PAGE_WORDS) {
    return [{ title: chapterTitle(chapter), sections: chapter.sections }];
  }
  const pages: PageDraft[] = [];
  for (const section of chapter.sections) {
    const { group } = section;
    const last = pages[pages.length - 1];
    const long = wordsIn(section) > OWN_PAGE_WORDS;
    const opensGroup = last && !last.group && group?.startsWith(`${last.sections[0].number} `);
    const full = last && last.sections.reduce((n, s) => n + wordsIn(s), 0) + wordsIn(section) > FULL_PAGE_WORDS;
    if (last && group && !last.closed && !long && !full && (last.group === group || opensGroup)) {
      last.sections.push(section);
      last.group = group;
    } else {
      pages.push({ title: numbered(section), group, closed: long && Boolean(group), sections: [section] });
    }
  }
  pages.forEach((page, i) => {
    const { group } = page;
    if (page.sections.length === 1 || !group) return;
    const begun = pages.slice(0, i).some((p) => p.group === group || group.startsWith(`${p.sections[0].number} `));
    page.title = begun ? `${group} (continued)` : group;
  });
  return pages;
};

const chapterTitle = (c: SaaChapter) => (/^\d/.test(c.number) ? `${c.number}. ${c.title}` : c.title);

export const buildGuide = (focusThreat: string | null, onFocusThreat: (id: string) => void): GuideDoc => {
  const meta = SECURING_AGENTIC_APPS_META;

  const toSection = (s: SaaSection): GuideSection => ({
    id: s.id,
    title: numbered(s),
    summary: s.summary,
    text: `${s.purpose ?? ''} ${s.blocks.map(blockText).join(' ')} ${(s.threats ?? []).join(' ')} ${s.blocks.map((b) => (b.type === 'widget' ? SAA_WIDGET_LABELS[b.widget] : '')).join(' ')}`,
    render: () => (
      <>
        {s.purpose && <Paragraphs label="Purpose" text={s.purpose} />}
        <FiguredBlocks blocks={s.blocks} figures={SECURING_AGENTIC_SECTION_FIGURES[s.id]} view={(b) => <Block block={b} focusThreat={focusThreat} />} />
        {s.threats && s.threats.length > 0 && (
          <p className="max-w-prose text-sm leading-6 text-slate-500">
            Threats covered:{' '}
            {s.threats.map((t, i) => (
              <React.Fragment key={t}>
                {i > 0 && ', '}
                <HashLink href={`#/${ROUTE}/SAA-2.2`} onClick={() => onFocusThreat(t)} className="text-cyan-400 hover:underline">
                  {t} {SAA_THREATS.find((x) => x.id === t)?.name}
                </HashLink>
              </React.Fragment>
            ))}
          </p>
        )}
      </>
    ),
  });

  const notes: GuideSection = {
    id: 'SAA-NOTES',
    title: 'Editorial notes',
    summary: 'Everything on these pages that differs from the source.',
    text: plainText(SAA_EDITORIAL_NOTES),
    render: () => <Bullets items={SAA_EDITORIAL_NOTES} plain />,
  };

  return {
    route: ROUTE,
    title: meta.title,
    edition: `v${meta.version}, ${meta.publicationDate}`,
    publisher: meta.project,
    intro: `${meta.subtitle}. How to design, build, check and run AI agents securely: architectures, lifecycle controls, enforcement hooks, circuit breakers, supply chain, assurance and runtime hardening. The practical companion to the OWASP Agentic AI Threats and Mitigations.`,
    sourceUrl: meta.sourceUrl,
    license: meta.license,
    changes: 'Changes: split into linked pages with interactive tools, diagrams and reference links added, long paragraphs divided, errors in the source corrected (listed in the editorial notes).',
    disclaimer: meta.disclaimer,
    related: [
      { label: 'OWASP Agentic Top 10', href: '#/owasp-agent-top10' },
      { label: 'OWASP MCP Top 10', href: '#/owasp-mcp-top10' },
      { label: 'Secure MCP Server Development', href: '#/secure-mcp-guide' },
      { label: 'GenAI Red Teaming Manual', href: '#/red-teaming-manual' },
    ],
    chapters: SAA_CHAPTERS.map((chapter) => ({
      id: chapter.id,
      title: chapterTitle(chapter),
      tagline: chapter.tagline,
      pages: splitChapter(chapter).map(({ title, sections }, i): GuidePage => ({
        id: sections[0].id,
        title,
        aliases: i === 0 ? [chapter.id] : undefined,
        tools: sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === 'widget' ? [{ label: SAA_WIDGET_LABELS[b.widget], id: s.id }] : []))),
        sections: [...sections.map(toSection), ...(chapter.id === 'SAA-ACK' ? [notes] : [])],
      })),
    })),
  };
};

const SecuringAgenticAppsView: React.FC<{ targetId?: string | null }> = ({ targetId }) => {
  const [focusThreat, setFocusThreat] = useState<string | null>(null);
  const guide = useMemo(() => buildGuide(focusThreat, setFocusThreat), [focusThreat]);
  return <GuideReader guide={guide} targetId={targetId} />;
};

export default SecuringAgenticAppsView;
