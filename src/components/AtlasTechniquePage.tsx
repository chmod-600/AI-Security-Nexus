import React, { useMemo } from 'react';
import {
  GENAI_DATA_SECURITY_RISKS, OWASP_AGENTIC_APPLICATIONS_DATA, OWASP_AGENTIC_THREATS_DATA, OWASP_MCP_TOP_10_DATA,
  OWASP_ML_TOP_10_DATA, OWASP_SAIF_THREATS_DATA, OWASP_TOP_10_DATA, TEST_DATA,
} from '../data';
import { MitreAtlasTactic, MitreAtlasTechnique } from '../types';
import { hrefForId } from '../navigation';
import { shortId } from '../utils/testsForRisk';
import { useFold } from '../utils/useFold';
import AtlasText from './AtlasText';
import DetailLayout, { DetailSection } from './DetailLayout';
import HashLink from './HashLink';
import { AtlasCaseSteps, AtlasGoals } from './figures/AtlasFigures';
import { ExtLink, Fields, Severity } from './guide/parts';

/** What MITRE means by each level of evidence. */
const MATURITY: Record<string, string> = {
  Realized: 'used by attackers in a real incident',
  Demonstrated: 'shown to work on a realistic system, for example by a red team',
  Feasible: 'shown to work in research',
};

const ALL_RISKS: { id: string; title: string; mitreAtlasRef?: string; mitreAtlasRefs?: string[] }[] = [
  ...OWASP_TOP_10_DATA, ...OWASP_AGENTIC_APPLICATIONS_DATA, ...OWASP_AGENTIC_THREATS_DATA, ...OWASP_MCP_TOP_10_DATA,
  ...OWASP_ML_TOP_10_DATA, ...OWASP_SAIF_THREATS_DATA, ...GENAI_DATA_SECURITY_RISKS,
];

const Row: React.FC<{ href: string; code: string; name: string; aside?: React.ReactNode }> = ({ href, code, name, aside }) => (
  <li className="border-b border-slate-800">
    <HashLink href={href} className="group grid items-baseline gap-x-4 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)_5rem]">
      <span className="font-mono text-sm text-slate-500">{code}</span>
      <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{name}</span>
      {aside && <span className="text-sm sm:text-right">{aside}</span>}
    </HashLink>
  </li>
);

const Procedures: React.FC<{ technique: MitreAtlasTechnique }> = ({ technique }) => {
  const examples = technique.procedureExamples ?? [];
  const [fold, more] = useFold(examples.length, 4);
  return (
    <div>
      <div className={fold}>{examples.map((p, i) => (
        <article key={`${p.caseStudyId}-${p.stepId}-${i}`} className="space-y-3 border-t border-slate-800 py-5">
          <h3 className="font-semibold text-ink"><span className="mr-2 font-mono text-sm font-normal text-slate-500">{p.caseStudyId}</span>{p.caseStudyName}</h3>
          <AtlasCaseSteps technique={technique} example={p} />
          <AtlasText text={p.description} references={technique.references} />
          <p className="text-sm"><ExtLink href={p.url}>Full case study</ExtLink></p>
        </article>
      ))}</div>
      {more}
    </div>
  );
};

const AtlasTechniquePage: React.FC<{ technique: MitreAtlasTechnique; tactic: MitreAtlasTactic }> = ({ technique, tactic }) => {
  const tests = useMemo(() => TEST_DATA.filter((t) => t.mitreAtlasRef === technique.id), [technique.id]);
  const risks = useMemo(() => ALL_RISKS.filter((r) => r.mitreAtlasRef === technique.id || r.mitreAtlasRefs?.includes(technique.id)), [technique.id]);
  const family = technique.parentTechniqueId ?? technique.id;
  // Top-level techniques of the tactic, plus the variants of the one being read
  const siblings = tactic.techniques.filter((t) => !t.isSubtechnique || t.parentTechniqueId === family);

  const facts: [string, React.ReactNode][] = [
    ['Attacker’s goal', <span className="flex flex-wrap gap-x-4">{(technique.tactics ?? [{ id: technique.tacticId, name: technique.tacticName }]).map((t) => <HashLink key={t.id} href={hrefForId(t.id)} className="text-cyan-400 hover:underline">{t.name}</HashLink>)}</span>],
  ];
  if (technique.parentTechniqueId) facts.push(['Variant of', <HashLink href={hrefForId(technique.parentTechniqueId)} className="text-cyan-400 hover:underline">{technique.parentTechniqueName} ({technique.parentTechniqueId})</HashLink>]);
  if (technique.maturity) facts.push(['Evidence', `${technique.maturity}: ${MATURITY[technique.maturity] ?? ''}`]);
  if (technique.platforms?.length) facts.push(['Applies to', technique.platforms.join(', ')]);
  if (technique.attackReference) facts.push(['In MITRE ATT&CK', <ExtLink href={technique.attackReference.url}>{technique.attackReference.id}</ExtLink>]);
  if (technique.createdDate) facts.push(['Published', `${technique.createdDate}${technique.modifiedDate && technique.modifiedDate !== technique.createdDate ? `, updated ${technique.modifiedDate}` : ''}`]);
  facts.push(['Source', <ExtLink href={technique.url}>MITRE ATLAS</ExtLink>]);

  const sections: DetailSection[] = [{ id: 'what-it-is', title: 'What it is', body: <AtlasText text={technique.description} references={technique.references} /> }];
  sections.push({ id: 'goal', title: 'What the attacker wants from it', body: <AtlasGoals technique={technique} /> });
  if (technique.subtechniques?.length) sections.push({
    id: 'variants', title: 'Variants',
    body: <ul className="border-t border-slate-800">{technique.subtechniques.map((s) => <Row key={s.id} href={hrefForId(s.id)} code={s.id} name={s.name} />)}</ul>,
  });
  if (technique.detection) sections.push({ id: 'detection', title: 'How to detect it', body: <AtlasText text={technique.detection} references={technique.references} /> });
  if (technique.procedureExamples?.length) sections.push({ id: 'in-practice', title: 'Seen in practice', body: <Procedures technique={technique} /> });
  if (technique.mitigations?.length) sections.push({
    id: 'mitigations', title: 'How to stop it',
    body: (
      <div>
        {technique.mitigations.map((m) => (
          <article key={m.id} className="space-y-3 border-t border-slate-800 py-5">
            <h3 className="font-semibold text-ink"><span className="mr-2 font-mono text-sm font-normal text-slate-500">{m.id}</span>{m.name}</h3>
            {m.useDescription && <AtlasText text={m.useDescription} references={technique.references} />}
            {m.useDescription && m.description !== m.useDescription ? (
              <details>
                <summary className="cursor-pointer text-sm text-cyan-400 hover:underline">About this mitigation in general</summary>
                <div className="space-y-3 pt-3"><AtlasText text={m.description} references={technique.references} /></div>
              </details>
            ) : <AtlasText text={m.description} references={technique.references} />}
            {m.url && <p className="text-sm"><ExtLink href={m.url}>{m.id} at MITRE ATLAS</ExtLink></p>}
          </article>
        ))}
      </div>
    ),
  });
  if (tests.length > 0) sections.push({
    id: 'tests', title: 'Test for it',
    body: <ul className="border-t border-slate-800">{tests.map((t) => <Row key={t.id} href={`#/detail/${t.id}`} code={t.id} name={t.title} aside={<Severity level={t.riskLevel} />} />)}</ul>,
  });
  if (risks.length > 0) sections.push({
    id: 'risks', title: 'Risks linked to this technique',
    body: <ul className="border-t border-slate-800">{risks.map((r) => <Row key={r.id} href={hrefForId(r.id)} code={shortId(r.id)} name={r.title} />)}</ul>,
  });
  if (technique.references?.length) sections.push({
    id: 'references', title: 'References',
    body: (
      <ol className="list-decimal space-y-2 pl-5 marker:text-slate-500">
        {technique.references.map((r, i) => <li key={i} className="pl-1">{r.url ? <ExtLink href={r.url}>{r.sourceName}</ExtLink> : r.sourceName}</li>)}
      </ol>
    ),
  });

  return (
    <DetailLayout
      id={technique.id}
      noun="technique"
      group={tactic.name}
      index={{ href: hrefForId(tactic.id), label: 'All techniques' }}
      siblings={siblings.map((t) => ({ id: t.id, code: t.id, title: t.name, href: hrefForId(t.id) }))}
      title={technique.parentTechniqueName ? `${technique.parentTechniqueName}: ${technique.name}` : technique.name}
      meta={<Fields rows={facts} />}
      sections={sections}
    />
  );
};

export default AtlasTechniquePage;
