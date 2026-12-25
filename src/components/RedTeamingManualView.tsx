import React from 'react';
import {
  RED_TEAMING_CASES, RED_TEAMING_CHAPTERS, RED_TEAMING_EDITORIAL_NOTES, RED_TEAMING_FORMER_IDS, RED_TEAMING_GLOSSARY, RED_TEAMING_GROUPS, RED_TEAMING_MANUAL_META,
} from '../data/data_red_teaming_manual';
import { RED_TEAMING_CONTRIBUTORS, RED_TEAMING_REFERENCES, RED_TEAMING_SECTIONS, RED_TEAMING_SUPPORTERS, RedTeamingSection } from '../data/data_red_teaming_manual_text';
import { guideBlockText } from '../data/guide_blocks';
import { RED_TEAMING_CASES_FIGURE, RED_TEAMING_SECTION_FIGURES } from '../data/guide_figures_red_teaming';
import { GuideFigure } from './figures/GuideFigure';
import { FiguredBlocks } from './figures/FiguredBlocks';
import HashLink from './HashLink';
import { BlockView, InlineMarks } from './guide/blocks';
import GuideReader from './guide/GuideReader';
import { GuideDoc, GuidePage, GuideSection, plainText } from './guide/model';
import { Bullets, DataTable, Entry, ExtLink, Fields, Note, SubHeading } from './guide/parts';
import { RedTeamingFigure } from './guide/RedTeamingFigures';
import { ArtifactTemplates, ConfusionCalculator, SampleSizeCalculator } from './guide/RedTeamingTools';

const ROUTE = 'red-teaming-manual';
const meta = RED_TEAMING_MANUAL_META;
const byId = new Map(RED_TEAMING_SECTIONS.map((s) => [s.id, s]));
const inline = { referenceHref: (n: number) => (n >= 1 && n <= RED_TEAMING_REFERENCES.length ? `#/${ROUTE}/REF-${n}` : null) };

const numbered = (s: RedTeamingSection) => {
  if (s.number.startsWith('Phase')) return `${s.number}: ${s.title}`;
  return s.number ? `${s.number} ${s.title}` : s.title;
};

const Blocks: React.FC<{ section: RedTeamingSection }> = ({ section }) => (
  <InlineMarks value={inline}>
    <FiguredBlocks blocks={section.blocks} figures={RED_TEAMING_SECTION_FIGURES[section.id]} view={(b) => <BlockView block={b} figure={(id) => <RedTeamingFigure id={id} />} />} />
  </InlineMarks>
);

const sourceSection = (id: string): GuideSection => {
  const s = byId.get(id);
  if (!s) throw new Error(`Unknown section of the red teaming manual: ${id}`);
  const group = RED_TEAMING_GROUPS[id];
  return { id, title: numbered(s), summary: group && `Part of ${group}`, text: s.blocks.map(guideBlockText).join(' '), aliases: RED_TEAMING_FORMER_IDS[id], render: () => <Blocks section={s} /> };
};

// ─── What this site adds, next to the section that needs it ──────────────────

const TOOLS: Record<string, GuideSection> = {
  'RTM-7.5': { id: 'metrics', title: 'Attack success rate calculator', summary: 'Added by this site. It uses the formulas in the table above.', text: 'confusion matrix ASR recall precision accuracy false positive rate', render: () => <ConfusionCalculator /> },
  'RTM-7.5-denominator': { id: 'sample-size', title: 'How many trials you need', summary: 'Added by this site. It uses the rule of three described above.', text: 'Rule of Three sample size confidence bound', render: () => <SampleSizeCalculator /> },
  'RTM-8.2': { id: 'report-templates', title: 'Red and blue report templates', summary: 'Added by this site, following 8.1.2 and 8.1.3.', text: 'red artifact blue artifact template case id reproduction evidence detection KQL Sigma SIEM', render: () => <ArtifactTemplates /> },
};

const single = (s: GuideSection, summary: string, aliases?: string[]): GuidePage => ({ id: s.id, title: s.title, summary, aliases, sections: [s] });

const casesPage = single({
  id: 'cases', title: 'Published cases', anchors: RED_TEAMING_CASES.map((c) => c.id), text: plainText(RED_TEAMING_CASES),
  render: () => (
    <>
      <p className="max-w-prose leading-7 text-slate-300">Seven vulnerabilities the manual refers to, summarized by this site from the linked advisories and checked in December 2026.</p>
      <GuideFigure figure={RED_TEAMING_CASES_FIGURE} />
      {RED_TEAMING_CASES.map((c) => (
        <Entry key={c.id} id={c.id} title={c.name} aside={c.cvss ? `CVSS ${c.cvss.toFixed(1)}` : undefined}>
          <p className="max-w-prose leading-7 text-slate-300">{c.summary}</p>
          <Fields rows={[
            ['Affected', c.target], ['Published as', <ExtLink key="a" href={c.url}>{c.advisory}</ExtLink>],
            ['In the manual', <HashLink key="m" href={`#/${ROUTE}/${c.section}`} className="text-cyan-400 hover:underline">{numbered(byId.get(c.section)!)}</HashLink>],
          ]} />
        </Entry>
      ))}
    </>
  ),
}, 'What went wrong in seven real systems, with the official advisory for each.');

const glossarySource = byId.get('glossary')!;
const glossaryPage = single({
  id: 'glossary', title: 'Appendix A: Glossary of Terms', text: `${glossarySource.blocks.map(guideBlockText).join(' ')} ${plainText(RED_TEAMING_GLOSSARY)}`,
  render: () => (
    <>
      <Blocks section={glossarySource} />
      <SubHeading>Terms used most in this manual</SubHeading>
      <p className="text-sm text-slate-500">Short definitions written by this site.</p>
      <Fields rows={RED_TEAMING_GLOSSARY.map((g) => [g.term, g.definition])} />
    </>
  ),
}, 'Where the official glossary is, and the terms you will meet most.');

const examples = byId.get('worked-examples')!;
const examplesPage = single({ id: 'worked-examples', title: 'Appendix B: AI Red Teaming Examples', text: examples.blocks.map(guideBlockText).join(' '), render: () => <Blocks section={examples} /> },
  'Four manual techniques and two automated demonstrations.');

const REFERENCES_PER_PAGE = 62;
const referencesPage = (id: string, from: number): GuidePage => {
  const items = RED_TEAMING_REFERENCES.slice(from - 1, from - 1 + REFERENCES_PER_PAGE);
  const title = `References ${from}–${from + items.length - 1}`;
  return single({
    id, title, anchors: items.map((r) => `REF-${r.n}`), text: items.map((r) => r.text).join(' '),
    render: () => (
      <ul className="space-y-3 text-sm leading-6">
        {items.map((r) => (
          <li key={r.n} id={`REF-${r.n}`} className="grid scroll-mt-32 grid-cols-[2rem_minmax(0,1fr)] gap-2 text-slate-300 lg:scroll-mt-20">
            <span className="font-mono text-xs leading-6 text-slate-500">{r.n}</span>
            <span className="min-w-0 break-words">{r.text} <ExtLink href={r.url}>{new URL(r.url).hostname.replace(/^www\./, '')}</ExtLink></span>
          </li>
        ))}
      </ul>
    ),
  }, 'Numbered as in the manual, each with its link.');
};

const creditsPage: GuidePage = {
  id: 'acknowledgements', title: 'Acknowledgements and editorial notes', summary: 'Who wrote the manual, who supports the project, and what this site changed.',
  sections: [
    { id: 'acknowledgements', title: 'Acknowledgements', text: plainText(RED_TEAMING_CONTRIBUTORS), render: () => <DataTable headers={['Name', 'Organization and title']} rows={RED_TEAMING_CONTRIBUTORS.map(([name, ...rest]) => [name, rest.join(', ')])} /> },
    {
      id: 'sponsors', title: 'Project sponsors and supporters', text: RED_TEAMING_SUPPORTERS.join(' '),
      render: () => (
        <>
          <p className="max-w-prose leading-7 text-slate-300">The project is funded in part by sponsors, who receive recognition but no special say in how it is run. The manual shows the sponsors as logos; the current list is on the <ExtLink href="https://genai.owasp.org/sponsors/">project’s site</ExtLink>. Supporters lend resources and expertise. As of publication they were:</p>
          <p className="max-w-prose text-sm leading-7 text-slate-400">{RED_TEAMING_SUPPORTERS.join(', ')}.</p>
        </>
      ),
    },
    { id: 'RTM-NOTES', title: 'Editorial notes', summary: 'Everything on these pages that differs from the source.', text: plainText(RED_TEAMING_EDITORIAL_NOTES), render: () => <Bullets items={RED_TEAMING_EDITORIAL_NOTES} plain /> },
  ],
};

export const GUIDE: GuideDoc = {
  route: ROUTE,
  title: 'GenAI Red Teaming Manual',
  edition: `v${meta.version}, ${meta.publicationDate}`,
  publisher: meta.project,
  intro: `${meta.subtitle}. Eight phases, from scoping to remediation, covering models, agents, MCP tools, memory and multi-tenant systems.`,
  sourceUrl: meta.sourceDocUrl,
  license: meta.license,
  changes: 'Changes: split into linked pages, long paragraphs divided, wide tables shown as entries, figures redrawn, diagrams, calculators and report templates added, typing slips corrected (listed in the editorial notes).',
  disclaimer: meta.disclaimer,
  notice: <Note tone="warning" title="Test only systems you are authorised to test"><p>Agree scope and rules of engagement first. Some tests produce harmful or distressing content: read the <HashLink href={`#/${ROUTE}/advisory`} className="text-cyan-400 hover:underline">advisory</HashLink> before you begin.</p></Note>,
  related: [
    { label: 'Security tests on this site', href: '#/tests' },
    { label: 'Offensive and defensive tools', href: '#/tools' },
    { label: 'MITRE ATLAS', href: '#/mitre-atlas' },
  ],
  chapters: [
    ...RED_TEAMING_CHAPTERS.map((c) => ({
      id: c.id, title: c.title, tagline: c.tagline,
      pages: c.pages.map(({ title, summary, sections }): GuidePage => {
        const tools = sections.flatMap((id) => (TOOLS[id] ? [TOOLS[id]] : []));
        return {
          id: sections[0], title, summary, aliases: sections[0] === 'introduction' ? ['before-you-start'] : undefined,
          tools: tools.map((t) => ({ label: t.title, id: t.id })),
          sections: [...sections.map(sourceSection), ...tools],
        };
      }),
    })),
    { id: 'appendices', title: 'Cases and appendices', tagline: 'Real cases, terms, examples, references and credits.', pages: [casesPage, glossaryPage, examplesPage, referencesPage('references', 1), referencesPage('references-2', REFERENCES_PER_PAGE + 1), creditsPage] },
  ],
};

const RedTeamingManualView: React.FC<{ targetId?: string | null }> = ({ targetId }) => <GuideReader guide={GUIDE} targetId={targetId} />;

export default RedTeamingManualView;
