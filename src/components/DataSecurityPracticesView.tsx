import React from 'react';
import {
  BEST_PRACTICES_ACKNOWLEDGEMENTS, BEST_PRACTICES_EDITORIAL_NOTES, BEST_PRACTICES_META, BEST_PRACTICES_UPDATES,
  PATTERN_MAPS, PATTERN_NOTES, type BestPracticesPattern,
} from '../data/data_best_practices';
import { BEST_PRACTICES_SECTIONS_1 } from '../data/data_best_practices_part1';
import { BEST_PRACTICES_PATTERNS_2, BEST_PRACTICES_SECTIONS_2 } from '../data/data_best_practices_part2';
import { BEST_PRACTICES_PATTERNS_3, BEST_PRACTICES_SECTIONS_3 } from '../data/data_best_practices_part3';
import { BEST_PRACTICES_PATTERNS_4, BEST_PRACTICES_SECTIONS_4 } from '../data/data_best_practices_part4';
import { GENAI_DATA_SECURITY_ACKNOWLEDGEMENTS } from '../data/data_genai_data_security';
import { GuideBlock, guideBlockText } from '../data/guide_blocks';
import { BEST_PRACTICES_SECTION_PICTURES } from '../data/guide_figures_data_security';
import { FiguredBlocks } from './figures/FiguredBlocks';
import { BlockView, InlineMarks } from './guide/blocks';
import { BEST_PRACTICES_FIGURES, BestPracticesFigure, PatternIntro, PatternMapFigure } from './guide/BestPracticesFigures';
import GuideReader from './guide/GuideReader';
import { GuideChapter, GuideDoc, GuidePage, GuideSection, plainText } from './guide/model';
import { Bullets, ExtLink, Note, SubHeading } from './guide/parts';

const SECTIONS = new Map([...BEST_PRACTICES_SECTIONS_1, ...BEST_PRACTICES_SECTIONS_2, ...BEST_PRACTICES_SECTIONS_3, ...BEST_PRACTICES_SECTIONS_4].map((s) => [s.id, s]));
const PATTERNS: BestPracticesPattern[] = [...BEST_PRACTICES_PATTERNS_2, ...BEST_PRACTICES_PATTERNS_3, ...BEST_PRACTICES_PATTERNS_4];

const Blocks: React.FC<{ blocks: GuideBlock[]; id?: string }> = ({ blocks, id = '' }) => (
  <InlineMarks value={{}}><FiguredBlocks blocks={blocks} figures={BEST_PRACTICES_SECTION_PICTURES[id]} view={(b) => <BlockView block={b} figure={() => null} />} /></InlineMarks>
);
const blocksText = (blocks: GuideBlock[]): string => blocks.map(guideBlockText).join(' ');

const Update: React.FC<{ section: string }> = ({ section }) => {
  const update = BEST_PRACTICES_UPDATES[section];
  return update ? (
    <Note title="Update by this site">
      <p>{update.text}</p>
      {update.links.map((l) => <p key={l.url} className="text-sm"><ExtLink href={l.url}>{l.label}</ExtLink></p>)}
    </Note>
  ) : null;
};

const searchable = (id: string, blocks: GuideBlock[]): string =>
  [blocksText(blocks), BEST_PRACTICES_UPDATES[id]?.text, BEST_PRACTICES_FIGURES[id]?.caption].filter(Boolean).join(' ');

const section = (id: string): GuideSection => {
  const s = SECTIONS.get(id);
  if (!s) throw new Error(`Unknown section of the best practices guide: ${id}`);
  const number = /^BP-(\d[\d.]*)$/.exec(id)?.[1];
  return {
    id,
    title: number ? `${number} ${s.title}` : s.title,
    text: searchable(id, s.blocks),
    render: () => <><Blocks id={id} blocks={s.blocks} /><BestPracticesFigure section={id} /><Update section={id} /></>,
  };
};
/** A page with one section carries the heading of the source, and our plain title opens its summary. */
const page = (title: string, summary: string, ids: string[], more: Partial<GuidePage> = {}): GuidePage => {
  const sections = ids.map(section);
  const alone = sections.length === 1;
  return { id: ids[0], title: alone ? sections[0].title : title, summary: alone ? `${title}. ${summary}` : summary, sections, ...more };
};

/** Every pattern of the four parts has the same page: plain words first, then the source in its own order. */
const patternPage = (p: BestPracticesPattern): GuidePage => {
  const note = PATTERN_NOTES[p.id];
  return {
    id: p.id,
    title: `Pattern ${p.number}: ${p.title}`,
    summary: note.gist,
    sections: p.parts.map(({ title, blocks }, i) => {
      const id = i === 0 ? p.id : `${p.id}-${title.toLowerCase().split(' ')[0]}`;
      return {
        id, title,
        text: [i === 0 ? plainText([note.gist, note.without, note.with]) : '', searchable(id, blocks)].join(' '),
        render: () => (
          <>
            {i === 0 && <p className="max-w-prose text-lg leading-8 text-slate-300">{note.gist}</p>}
            {title === 'Implementation' && <BestPracticesFigure section={id} />}
            <Blocks blocks={blocks} />
            {title !== 'Implementation' && <BestPracticesFigure section={id} />}
            {i === 0 && <PatternIntro chapter={p.chapter} n={p.number} />}
            <Update section={id} />
          </>
        ),
      };
    }),
  };
};
const patterns = (chapter: number): GuidePage[] => PATTERNS.filter((p) => p.chapter === chapter).map(patternPage);

const mapPage = (chapter: number, id: string, before: string[] = []): GuidePage => {
  const map = PATTERN_MAPS[chapter];
  const count = map.nodes.length;
  const mapId = `BP-${chapter}.map`;
  const source = [...before, id].filter((s) => SECTIONS.has(s) && (SECTIONS.get(s)?.blocks.length ?? 0) > 0);
  return {
    id: source[0] ?? mapId,
    title: `The ${count} patterns and how they connect`,
    summary: 'The map of the chapter. Open any pattern from here.',
    aliases: [id],
    sections: [
      ...source.map(section),
      {
        id: mapId, title: 'Pattern map',
        text: plainText([map.title, map.stages?.map((s) => [s.title, s.text ?? '']) ?? [], map.nodes.map((n) => [n.name.join(' '), n.points, n.motto ?? '']), map.outcomes]),
        render: () => <PatternMapFigure chapter={chapter} />,
      },
    ],
  };
};

/** Chapters 4 to 9 share one plan: scope, map, patterns, then how to put them in place. */
const patternChapter = (n: number, title: string, tagline: string, scope: string, plan: GuidePage[], after: GuidePage[]): GuideChapter => ({
  id: `chapter-${n}`, title: `${n}. ${title}`, tagline,
  pages: [page('What this chapter covers', scope, [`BP-${n}.1`, `BP-${n}.2`], { aliases: [`chapter-${n}`] }), ...plan, ...patterns(n), ...after],
});
const closing = (summary: string, guidance: string, tools: string, compliance: string): GuidePage[] => [
  page('Putting it in place', 'The tiers in one table, the order to work in, and common mistakes.', [summary, guidance]),
  page('Tools and compliance', 'Example tools for each capability, and the rules each pattern helps with.', [tools, compliance]),
];

const credits = BEST_PRACTICES_ACKNOWLEDGEMENTS;
const supporters = GENAI_DATA_SECURITY_ACKNOWLEDGEMENTS;

export const GUIDE: GuideDoc = {
  route: 'data-security-best-practices',
  title: BEST_PRACTICES_META.title,
  edition: 'Parts 1 to 4 of 12, October to November 2026',
  publisher: 'OWASP GenAI Security Project',
  intro: `How to protect data in GenAI systems: ${PATTERNS.length} design patterns for governance, training, RAG, vector stores, agents and tools. Each one has an example, three tiers of controls and its costs.`,
  sourceUrl: BEST_PRACTICES_META.resourceUrl,
  license: BEST_PRACTICES_META.license,
  changes: 'Changes: the four parts joined and split into linked pages, long paragraphs divided, pattern maps redrawn, plain-word openings, examples, diagrams and dated updates added, slips and cross-references corrected (listed in the editorial notes).',
  disclaimer: BEST_PRACTICES_META.disclaimer,
  related: [
    { label: 'GenAI Data Security: the 21 risks', href: '#/genai-data-security' },
    { label: 'Secure MCP Server Development', href: '#/secure-mcp-guide' },
  ],
  chapters: [
    {
      id: 'start', title: 'Start here', tagline: 'What the series is, how its parts connect and where to begin.',
      pages: [
        page('The series and its parts', 'Twelve parts, four of them published.', ['BP-about', 'BP-what', 'BP-foundation', 'BP-series']),
        page('How to read it', 'What depends on what, and where to start for your role.', ['BP-depend', 'BP-use', 'BP-format']),
        page('Why a second version', 'What changed since February 2025.', ['BP-why', 'BP-objective', 'BP-changes']),
      ],
    },
    {
      id: 'chapter-1', title: '1. Introduction & Scope', tagline: 'What the guide covers, for whom, and the words it uses.',
      pages: [
        page('The guide and the 21 risks', 'How this guide answers the list of data risks.', ['BP-1.1', 'BP-1.2'], { aliases: ['chapter-1'] }),
        page('How to use it, and who it is for', 'Three ways in, three kinds of reader.', ['BP-1.3', 'BP-1.4']),
        page('Standards, scope and conventions', 'The rules it follows, what is left out, what the tiers mean.', ['BP-1.5', 'BP-1.6', 'BP-1.7']),
      ],
    },
    {
      id: 'chapter-2', title: '2. GenAI Data Security Fundamentals', tagline: 'Why data behaves differently in GenAI, and six principles to protect it.',
      pages: [
        page('What is different, and what there is to protect', 'Three broken assumptions and six kinds of data.', ['BP-2.1', 'BP-2.2'], { aliases: ['chapter-2'] }),
        page('The context window problem', 'Instructions and data end up in the same text.', ['BP-2.3']),
        page('Six core principles', 'The ideas behind every pattern in the guide.', ['BP-2.4']),
        page('From traditional controls to GenAI', 'What each control you know becomes, and where to read more.', ['BP-2.5', 'BP-2.6']),
      ],
    },
    {
      id: 'chapter-3', title: '3. AI-DSPM', tagline: 'Data security posture management for AI: a program that knows what data you have and keeps watching it.',
      pages: [
        page('Purpose, posture and runtime', 'What the program does, and its two halves.', ['BP-3.1', 'BP-3.1.1'], { aliases: ['chapter-3'] }),
        page('One control plane', 'Thirteen capabilities that depend on each other.', ['BP-3.2']),
        page('Who does what', 'Ownership, committee and calendar.', ['BP-3.3']),
        page('Build, buy or compose', 'Questions, options by category and vendor checks.', ['BP-3.4']),
        page('The first year', 'What to do in 90, 180 and 365 days.', ['BP-3.5']),
        page('Measure it and connect it', 'Indicators with targets, and links to existing security work.', ['BP-3.6', 'BP-3.7']),
        page('Mistakes to avoid, and where to go next', 'Five ways these programs fail, and the chapter for each capability.', ['BP-3.8', 'BP-3.9']),
      ],
    },
    patternChapter(4, 'Data Classification, Governance & Lifecycle', 'Labels that follow the data, rules that code enforces, and deletion that really deletes.', 'Why the label of a document has to reach every copy.', [mapPage(4, 'BP-4.3')], [
      page('The tiers in one table', 'Practices and patterns, by tier.', ['BP-4.4']),
      page('Putting it in place', 'What each tier looks like, the order to work in, and common mistakes.', ['BP-4.5']),
      page('Tools', 'Open source and commercial examples for each capability.', ['BP-4.6']),
      page('Compliance', 'Which pattern helps with which rule.', ['BP-4.7']),
    ]),
    patternChapter(5, 'Training & Fine-Tuning Pipelines', 'Know what goes into a model, protect it on the way, and check what it remembers.', 'From raw data to a released model.', [mapPage(5, 'BP-5.3')], closing('BP-5.4', 'BP-5.5', 'BP-5.6', 'BP-5.7')),
    patternChapter(6, 'RAG & Memory', 'Let the assistant search your documents without showing them to the wrong person or obeying them.', 'The path from a question to a grounded answer.', [page('Why RAG needs its own controls', 'Three properties that ordinary document search does not have.', ['BP-6.3']), mapPage(6, 'BP-6.4')], closing('BP-6.5', 'BP-6.6', 'BP-6.7', 'BP-6.8')),
    patternChapter(7, 'Vector Stores & Embeddings', 'The database under the search holds a readable copy of your documents. Treat it that way.', 'The store itself: isolation, keys, snapshots, resilience.', [page('Why vector stores need their own controls', 'Three properties that ordinary databases do not have.', ['BP-7.3']), mapPage(7, 'BP-7.4')], closing('BP-7.5', 'BP-7.6', 'BP-7.7', 'BP-7.8')),
    patternChapter(8, 'Agentic AI & Multi-Agent Systems', 'Agents act. Give each one an identity, short-lived rights and a person who approves what matters.', 'Identity, rights, memory and approval for systems that act.', [page('Why agents need their own controls', 'Three properties that ordinary applications do not have.', ['BP-8.3']), mapPage(8, 'BP-8.4')], closing('BP-8.5', 'BP-8.6', 'BP-8.7', 'BP-8.8')),
    patternChapter(9, 'Tools, Plugins, Skills & MCP', 'What happens between the model and the systems it can call.', 'The point where a model’s request becomes a real action.', [page('Why tools need their own controls', 'More tools than anyone tracks, and calls that drift from the request.', ['BP-9.3']), mapPage(9, 'BP-9.4')], [
      page('The tiers in one table', 'All nine patterns, by tier.', ['BP-9.5']),
      page('Putting it in place', 'The order to work in, and common mistakes.', ['BP-9.6']),
      page('Tools and compliance', 'Example tools for each capability, and the rules each pattern helps with.', ['BP-9.7', 'BP-9.8']),
    ]),
    {
      id: 'credits', title: 'Credits',
      pages: [{
        id: 'credits', title: 'Credits and editorial notes', summary: 'Who wrote the series, where the four documents are, and what this site changed.',
        sections: [
          {
            id: 'credits', title: 'Acknowledgements', text: plainText([credits.authors, credits.contributors, credits.reviewers]),
            render: () => (
              <>
                <SubHeading>Authors</SubHeading><Bullets items={credits.authors} plain />
                <SubHeading>Contributors</SubHeading><Bullets items={credits.contributors} plain />
                <SubHeading>Reviewers</SubHeading><Bullets items={credits.reviewers} plain />
              </>
            ),
          },
          {
            id: 'source-documents', title: 'The four documents', text: plainText(BEST_PRACTICES_META.parts.map((p) => p.label)),
            render: () => <ul className="space-y-2">{BEST_PRACTICES_META.parts.map((p) => <li key={p.url}><ExtLink href={p.url}>{p.label}</ExtLink></li>)}</ul>,
          },
          {
            id: 'supporters', title: 'Project sponsors and supporters', text: plainText([supporters.sponsorsNote, supporters.supporters]),
            render: () => (
              <>
                {supporters.sponsorsNote.map((p) => <p key={p} className="max-w-prose leading-7 text-slate-300">{p}</p>)}
                <p className="max-w-prose leading-7 text-slate-300">The documents show the sponsors as logos; the current list is on the <ExtLink href="https://genai.owasp.org/sponsors/">project’s site</ExtLink>.</p>
                <p className="max-w-prose leading-7 text-slate-300">Project supporters lend their resources and expertise to support the goals of the project.</p>
                <p className="max-w-prose text-sm leading-7 text-slate-400">{supporters.supporters.join(', ')}</p>
              </>
            ),
          },
          { id: 'editorial-notes', title: 'Editorial notes', summary: 'Everything on these pages that differs from the source.', text: plainText(BEST_PRACTICES_EDITORIAL_NOTES), render: () => <Bullets items={BEST_PRACTICES_EDITORIAL_NOTES} plain /> },
        ],
      }],
    },
  ],
};

const DataSecurityPracticesView: React.FC<{ targetId?: string | null }> = ({ targetId }) => <GuideReader guide={GUIDE} targetId={targetId} />;

export default DataSecurityPracticesView;
