import React, { useState } from 'react';
import { ATTACK_PATHS } from '../data/data_attack_paths';
import {
  GENAI_DATA_SECURITY_ACKNOWLEDGEMENTS, GENAI_DATA_SECURITY_EDITORIAL_NOTES, GENAI_DATA_SECURITY_GROUPS, GENAI_DATA_SECURITY_META,
  GENAI_DATA_SECURITY_RISKS, GENAI_DATA_SECURITY_UPDATES, GENAI_DSPM_CAPABILITIES, GenAiDataSecurityRisk,
} from '../data/data_genai_data_security';
import {
  DATA_SECURITY_RISK_TEXTS, DATA_SECURITY_SECTIONS, DataSecurityRiskText, DataSecurityTier, DSPM_PARTS, GenAiDataSecurityTier,
} from '../data/data_genai_data_security_text';
import { TOPICS } from '../data/data_topics';
import { GuideBlock, guideBlockText, plainInline } from '../data/guide_blocks';
import { DATA_SECURITY_SECTION_PICTURES } from '../data/guide_figures_data_security';
import { hrefForId } from '../navigation';
import { AttackPathFigure } from './figures/AttackPathFigure';
import { FiguredBlocks } from './figures/FiguredBlocks';
import HashLink from './HashLink';
import { BlockView, InlineMarks, Paragraphs } from './guide/blocks';
import { DataSecurityFigure } from './guide/DataSecurityFigures';
import GuideReader from './guide/GuideReader';
import { GuideDoc, GuidePage, GuideSection, plainText } from './guide/model';
import { Bullets, ExtLink, Fields, Note, SubHeading } from './guide/parts';

const ROUTE = 'genai-data-security';

const THEMES = GENAI_DATA_SECURITY_GROUPS.map((g) => g.title);
const TIERS = DATA_SECURITY_RISK_TEXTS[0].tiers.map((t) => [t.tier, t.label] as const);
const TEXTS = new Map(DATA_SECURITY_RISK_TEXTS.map((t) => [t.id, t]));
const textFor = (id: string): DataSecurityRiskText => {
  const text = TEXTS.get(id);
  if (!text) throw new Error(`No text for ${id}`);
  return text;
};

/** DSGAI1, dsgai-01 and DSGAI01 all name the same risk. */
export const normalizeRiskId = (id: string | null | undefined): string | null => {
  const match = id?.trim().toUpperCase().match(/^DSGAI-?(\d{1,2})$/);
  return match ? `DSGAI${match[1].padStart(2, '0')}` : id?.trim() || null;
};

const Blocks: React.FC<{ blocks: GuideBlock[]; id?: string }> = ({ blocks, id = '' }) => (
  <InlineMarks value={{}}><FiguredBlocks blocks={blocks} figures={DATA_SECURITY_SECTION_PICTURES[id]} view={(b) => <BlockView block={b} figure={() => null} />} /></InlineMarks>
);
const blocksText = (blocks: GuideBlock[]): string => blocks.map(guideBlockText).join(' ');

const Update: React.FC<{ section: string }> = ({ section }) => {
  const update = GENAI_DATA_SECURITY_UPDATES[section];
  return update ? (
    <Note title="Update by this site">
      <p>{update.text}</p>
      {update.links.map((l) => <p key={l.url} className="text-sm"><ExtLink href={l.url}>{l.label}</ExtLink></p>)}
    </Note>
  ) : null;
};

const Controls: React.FC<{ group: DataSecurityTier }> = ({ group }) => (
  <InlineMarks value={{}}>
    <ul className="border-b border-slate-800">
      {group.items.map((item) => (
        <li key={item.label} className="grid gap-x-6 gap-y-1 border-t border-slate-800 py-3.5 md:grid-cols-[12rem_minmax(0,1fr)]">
          <p className="break-words font-semibold leading-7 text-ink">{item.label}<span className="sr-only">: </span></p>
          <div className="min-w-0">
            <Paragraphs text={item.text} />
            <p className="mt-1 text-sm text-slate-500">Scope: {item.scope}</p>
          </div>
        </li>
      ))}
    </ul>
  </InlineMarks>
);

/** The controls of a risk in the order of effort the document gives them. The full text is further down. */
const EFFORT: Record<GenAiDataSecurityTier, string> = {
  1: 'Likely one sprint, with the tools you have',
  2: 'New tools or changes to the architecture',
  3: 'For a mature security program',
};
const TierLadder: React.FC<{ risk: string; tiers: DataSecurityTier[] }> = ({ risk, tiers }) => (
  <figure className="rounded border border-slate-800 bg-slate-900 p-4 md:p-5">
    <ol className="grid gap-4 md:grid-cols-3">
      {tiers.map((t) => (
        <li key={t.tier} className="rounded border border-slate-700 p-4">
          <p className="font-semibold text-ink">{t.tier}. {t.label}</p>
          <p className="mt-0.5 text-sm leading-6 text-slate-500">{EFFORT[t.tier]}</p>
          <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-300">
            {t.items.map((i) => <li key={i.label} className="border-t border-slate-800 pt-2">{i.label}</li>)}
          </ul>
        </li>
      ))}
    </ol>
    <figcaption className="mt-4 text-sm leading-6 text-slate-500">
      Where to begin: the controls by tier, from the quickest to the most demanding. <HashLink href={`#/${ROUTE}/${risk}-controls`} className="text-cyan-400 hover:underline">Read each one in full</HashLink>. Diagram by AI Security Nexus.
    </figcaption>
  </figure>
);

export const filterRisks = (theme: string, tier: GenAiDataSecurityTier | null): { risk: GenAiDataSecurityRisk; groups: DataSecurityTier[] }[] =>
  GENAI_DATA_SECURITY_RISKS
    .filter((risk) => theme === 'All' || risk.theme === theme)
    .map((risk) => ({ risk, groups: tier === null ? [] : textFor(risk.id).tiers.filter((m) => m.tier === tier) }));

const RiskNavigator: React.FC = () => {
  const [theme, setTheme] = useState('All');
  const [tier, setTier] = useState<GenAiDataSecurityTier | null>(null);
  const shown = filterRisks(theme, tier);
  const select = 'mt-1 block h-10 w-full rounded border border-slate-600 bg-slate-900 px-2 text-sm text-slate-200';
  return (
    <div className="space-y-6">
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-500">
          Group
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className={select}>
            <option value="All">All groups</option>
            {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="text-sm text-slate-500">
          Show the controls of
          <select
            value={tier ?? ''}
            onChange={(e) => setTier(e.target.value ? Number(e.target.value) as GenAiDataSecurityTier : null)}
            className={select}
          >
            <option value="">No tier, only the risks</option>
            {TIERS.map(([n, label]) => <option key={n} value={n}>Tier {n}: {label}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="text-sm text-slate-500">{shown.length} of {GENAI_DATA_SECURITY_RISKS.length} risks</p>
      {shown.map(({ risk, groups }) => (
        <article key={risk.id} className="space-y-3 border-t border-slate-800 pt-4">
          <h3 className="font-semibold">
            <HashLink href={`#/${ROUTE}/${risk.id}`} className="text-ink hover:text-cyan-400">
              <span className="mr-2 font-mono text-sm font-normal text-slate-500">{risk.id}</span>{risk.title}
            </HashLink>
          </h3>
          <p className="max-w-prose leading-7 text-slate-400">{risk.summary}</p>
          {groups.map((g) => <Controls key={g.tier} group={g} />)}
        </article>
      ))}
    </div>
  );
};

const IdLinks: React.FC<{ ids: string[] }> = ({ ids }) => (
  <span className="flex flex-wrap gap-x-5 gap-y-1">
    {ids.map((id) => <HashLink key={id} href={hrefForId(id)} className="font-mono text-cyan-400 hover:underline">{id}</HashLink>)}
  </span>
);

/** Two pages for each risk: how it happens, then what to do about it. */
const riskPages = (risk: GenAiDataSecurityRisk): GuidePage[] => {
  const text = textFor(risk.id);
  const path = ATTACK_PATHS[risk.id];
  const part = (key: string, title: string, blocks: GuideBlock[], extra?: React.ReactNode, more = ''): GuideSection => {
    const id = `${risk.id}-${key}`;
    return {
      id, title, text: [blocksText(blocks), GENAI_DATA_SECURITY_UPDATES[id]?.text, more].filter(Boolean).join(' '),
      summary: key === 'mitigations' ? `For ${risk.title}.` : undefined,
      render: () => <>{key === 'mitigations' && <TierLadder risk={risk.id} tiers={text.tiers} />}<Blocks blocks={blocks.slice(0, 1)} /><DataSecurityFigure section={id} /><Blocks blocks={blocks.slice(1)} />{extra}<Update section={id} /></>,
    };
  };
  const atlas = risk.mitreAtlasRefs ?? [];
  const topic = TOPICS.find((t) => t.threatIds.includes(risk.id));
  const controls = `${risk.id}-controls`;
  return [
    {
      id: risk.id,
      title: `${risk.id} ${risk.title}`,
      summary: path.gist,
      sections: [
        {
          id: risk.id,
          title: 'In short',
          text: [risk.title, path.gist, risk.summary, risk.theme, plainText(risk.keywords), blocksText(text.intro ?? [])].join(' '),
          render: () => <><p className="max-w-prose text-lg leading-8 text-slate-300">{path.gist}</p>{text.intro && <Blocks blocks={text.intro} />}</>,
        },
        part('attack', text.attackTitle, text.attack),
        part('capabilities', 'Attacker capabilities', text.capabilities),
        part('scenario', 'Illustrative scenario', text.scenario, <AttackPathFigure path={path} />, plainText(path.steps.map((s) => s.text))),
        part('impact', 'Impact', text.impact),
      ],
    },
    {
      id: `${risk.id}-mitigations`,
      title: `${risk.id} What to do`,
      summary: `Mitigations for ${risk.title}, controls in three tiers and known cases.`,
      sections: [
        part('mitigations', 'Mitigations', text.mitigations),
        ...(text.regulatory ? [part('regulatory', 'Regulatory mapping', text.regulatory)] : []),
        {
          id: controls,
          title: 'Controls by tier',
          text: text.tiers.map((t) => `Tier ${t.tier} ${t.label} ${t.items.map((i) => plainInline(`${i.label} ${i.text} ${i.scope}`)).join(' ')}`).join(' '),
          render: () => (
            <>
              <DataSecurityFigure section={controls} />
              {text.tiers.map((group) => <div key={group.tier} className="space-y-3"><SubHeading>Tier {group.tier} ({group.label})</SubHeading><Controls group={group} /></div>)}
            </>
          ),
        },
        part('sources', 'Known CVEs and exploits', text.cases),
        ...(text.references ? [part('references', 'References', text.references)] : []),
        {
          id: `${risk.id}-related`,
          title: 'Related on this site',
          summary: 'Added by this site.',
          text: [topic?.title, ...(risk.related ?? []), ...atlas].join(' '),
          render: () => (
            <Fields rows={[
              ...(topic ? [['Topic', <HashLink key="t" href={`#/topics/${topic.id}`} className="text-cyan-400 hover:underline">{topic.title}</HashLink>] as [string, React.ReactNode]] : []),
              ...(risk.related ? [['In other lists', <IdLinks key="r" ids={risk.related} />] as [string, React.ReactNode]] : []),
              ...(atlas.length > 0 ? [['MITRE ATLAS', <IdLinks key="a" ids={atlas} />] as [string, React.ReactNode]] : []),
            ]} />
          ),
        },
      ],
    },
  ];
};

const sourceSection = (id: string): GuideSection => {
  const s = DATA_SECURITY_SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown section of the data security guide: ${id}`);
  const summary = id === 'ai-dspm-01' ? DSPM_PARTS[0].detail : undefined;
  return { id, title: s.title, summary, text: blocksText(s.blocks), render: () => <><Blocks id={id} blocks={s.blocks} /><DataSecurityFigure section={id} /></> };
};
const page = (title: string, summary: string, ids: string[], more: Partial<GuidePage> = {}): GuidePage =>
  ({ id: ids[0], title, summary, sections: ids.map(sourceSection), ...more });
const capabilities = (from: number, to: number) => GENAI_DSPM_CAPABILITIES.slice(from - 1, to).map((c) => c.id);

const credits = GENAI_DATA_SECURITY_ACKNOWLEDGEMENTS;

export const GUIDE: GuideDoc = {
  route: ROUTE,
  title: GENAI_DATA_SECURITY_META.title,
  edition: `v1.0, ${GENAI_DATA_SECURITY_META.publicationDate}`,
  publisher: 'OWASP GenAI Security Project',
  intro: `${GENAI_DATA_SECURITY_RISKS.length} ways data leaks, breaks or gets stolen in GenAI systems, each with a scenario and controls in three tiers. Before them, ${GENAI_DSPM_CAPABILITIES.length} capabilities for keeping track of your data.`,
  sourceUrl: GENAI_DATA_SECURITY_META.resourceUrl,
  license: { name: 'CC BY-SA 4.0', url: GENAI_DATA_SECURITY_META.license.url },
  changes: 'Changes: split into linked pages, long paragraphs divided, risks put in named groups, diagrams, MITRE ATLAS links and dated updates added, typing slips and old cross-references corrected (listed in the editorial notes).',
  disclaimer: GENAI_DATA_SECURITY_META.disclaimer,
  related: [
    { label: 'OWASP LLM Top 10', href: '#/owasp-top10' },
    { label: 'Topics', href: '#/topics' },
  ],
  chapters: [
    {
      id: 'context', title: 'Start here', tagline: 'What the document covers and what makes data in GenAI different.',
      pages: [
        page('Document Scope and Objectives', 'Why this list exists and how it relates to the Top 10s.', ['document-scope']),
        page('What data security means in GenAI', 'The data to protect, and the property that makes GenAI different.', ['genai-data-security-context', 'genai-data-security-context-1', 'genai-data-security-context-window', 'genai-data-security-context-2', 'genai-data-security-context-3']),
      ],
    },
    {
      id: 'dspm', title: 'AI-DSPM capabilities', tagline: 'Data security posture management: know where your data is, how it moves and who can reach it.',
      pages: [
        page('DSPM for Gen AI (AI-DSPM)', 'The idea in two paragraphs.', ['ai-dspm'], { aliases: ['dspm-framework'] }),
        page(DSPM_PARTS[0].title, 'Capabilities 1 to 4.', capabilities(1, 4), { aliases: ['ai-dspm-extend'] }),
        page(`${DSPM_PARTS[1].title}: prompts, stores and logs`, 'Capabilities 5 to 8.', capabilities(5, 8), { aliases: ['ai-dspm-genai'] }),
        page(`${DSPM_PARTS[1].title}: vendors, lifecycle and people`, 'Capabilities 9 to 13.', capabilities(9, 13)),
      ],
    },
    {
      id: 'risks', title: 'The risks at a glance', tagline: 'How the 21 entries are ordered and how each one is built.',
      pages: [
        page('GenAI data risks', 'All 21 on one page, and what the three tiers mean.', ['genai-data-risks', 'genai-data-risks-tiers']),
        {
          id: 'risk-navigator',
          title: 'Compare risks and controls',
          summary: 'Filter by group, or list one tier of controls across every risk.',
          tools: [{ label: 'Filter risks by group and control tier', id: 'risk-navigator' }],
          sections: [{
            id: 'risk-navigator',
            title: 'Compare risks and controls',
            summary: 'Added by this site. Filter by group, or list one tier of controls across every risk.',
            text: `${THEMES.join(' ')} tier foundational hardening advanced`,
            render: () => <RiskNavigator />,
          }],
        },
      ],
    },
    ...GENAI_DATA_SECURITY_GROUPS.map((g) => ({
      id: g.id, title: g.title, tagline: g.text,
      pages: GENAI_DATA_SECURITY_RISKS.filter((r) => r.theme === g.title).flatMap(riskPages),
    })),
    {
      id: 'credits', title: 'Credits',
      pages: [{
        id: 'credits', title: 'Credits and editorial notes', summary: 'Who wrote the document, who supports it, and what this site changed.',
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
            id: 'supporters', title: 'Project sponsors and supporters', text: plainText([credits.sponsorsNote, credits.supporters]),
            render: () => (
              <>
                {credits.sponsorsNote.map((p) => <p key={p} className="max-w-prose leading-7 text-slate-300">{p}</p>)}
                <p className="max-w-prose leading-7 text-slate-300">The document shows the sponsors as logos; the current list is on the <ExtLink href="https://genai.owasp.org/sponsors/">project’s site</ExtLink>.</p>
                <p className="max-w-prose leading-7 text-slate-300">Project supporters lend their resources and expertise to support the goals of the project.</p>
                <p className="max-w-prose text-sm leading-7 text-slate-400">{credits.supporters.join(', ')}</p>
              </>
            ),
          },
          { id: 'editorial-notes', title: 'Editorial notes', summary: 'Everything on these pages that differs from the source.', text: plainText(GENAI_DATA_SECURITY_EDITORIAL_NOTES), render: () => <Bullets items={GENAI_DATA_SECURITY_EDITORIAL_NOTES} plain /> },
        ],
      }],
    },
  ],
};

const GenAiDataSecurityView: React.FC<{ targetId?: string | null }> = ({ targetId }) => (
  <GuideReader guide={GUIDE} targetId={normalizeRiskId(targetId)} />
);

export default GenAiDataSecurityView;
