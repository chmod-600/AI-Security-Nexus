import React from 'react';
import { TEST_DATA } from '../../data/data';
import { ATTACK_PATHS, PLACES } from '../../data/data_attack_paths';
import { GOALS, GoalId, LESSON_GROUPS, START_SYSTEMS, StartSystem } from '../../data/data_start';
import { planHref, START_CHOICES } from '../../data/start_choices';
import { TOPICS } from '../../data/data_topics';
import { findCatalogueEntry } from '../../data/frameworks';
import { hrefForId } from '../../navigation';
import { shortId } from '../../utils/testsForRisk';
import { PLACE_ICONS } from '../figures/placeIcons';
import HashLink from '../HashLink';

const LESSONS = LESSON_GROUPS.flatMap((g) => g.lessons);

const Item: React.FC<{ href: string; title: string; code?: string; children?: React.ReactNode }> = ({ href, title, code, children }) => (
  <li className="border-t border-slate-800 py-3">
    <HashLink href={href} className="group block">
      <span className="font-medium text-ink group-hover:text-cyan-400">{title}</span>
      {code && <span className="ml-2 font-mono text-sm text-slate-500">{code}</span>}
      <span className="mt-0.5 block max-w-prose leading-7 text-slate-400">{children}</span>
    </HashLink>
  </li>
);
const Part: React.FC<{ title: string; intro?: React.ReactNode; children: React.ReactNode }> = ({ title, intro, children }) => (
  <section>
    <h2 className="text-xl font-semibold text-ink">{title}</h2>
    {intro && <p className="mt-1 max-w-prose leading-7 text-slate-400">{intro}</p>}
    <div className="mt-4">{children}</div>
  </section>
);
const TextLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => <HashLink href={href} className="text-cyan-400 hover:underline">{children}</HashLink>;

const Lessons: React.FC<{ system: StartSystem; first: boolean }> = ({ system, first }) => (
  <Part title={first ? 'Learn these first' : 'If something is not clear'} intro={first ? 'Three short lessons with an exercise each.' : 'Three short lessons explain the words and ideas used above.'}>
    <ul className="border-b border-slate-800">
      {system.lessons.map((id) => {
        const lesson = LESSONS.find((l) => l.id === id);
        return lesson && <Item key={id} href={`#/start/${id}`} title={lesson.title}>{lesson.summary}</Item>;
      })}
    </ul>
  </Part>
);
const Risks: React.FC<{ system: StartSystem }> = ({ system }) => (
  <Part title="The five risks that matter most here" intro="Our choice, from the published lists. Each page has an attack drawn step by step and the ways to stop it.">
    <ul className="border-b border-slate-800">
      {system.risks.map(({ id, here }) => <Item key={id} href={hrefForId(id)} title={findCatalogueEntry(id)?.entry.title ?? id} code={shortId(id)}>{ATTACK_PATHS[id].gist} <span className="text-slate-300">{here}</span></Item>)}
    </ul>
  </Part>
);

const GoalPart: React.FC<{ system: StartSystem; goal: GoalId }> = ({ system, goal }) => {
  switch (goal) {
    case 'build':
      return (
        <Part title="Read these while you build" intro="In this order. Each one opens the exact page.">
          <ul className="border-b border-slate-800">{system.build.map((l) => <Item key={l.href} href={l.href} title={l.label}>{l.why}</Item>)}</ul>
        </Part>
      );
    case 'test':
      return (
        <Part title="Run these tests" intro={<>Only on systems you are allowed to test. If it is your first time, read <TextLink href="#/start/test">Your first test</TextLink>.</>}>
          <ul className="border-b border-slate-800">
            {system.tests.map(({ id, why }) => <Item key={id} href={`#/detail/${id}`} title={TEST_DATA.find((t) => t.id === id)?.title ?? id} code={id}>{why}</Item>)}
          </ul>
          <p className="mt-4 max-w-prose leading-7 text-slate-400">For a complete exercise with a plan and a report, use the <TextLink href="#/red-teaming-manual">Red Teaming Manual</TextLink>.</p>
        </Part>
      );
    case 'decide':
      return (
        <Part title="Ask these questions" intro="Before you say yes. “I don’t know” is also an answer, and it tells you where to begin.">
          <ol className="max-w-prose list-decimal space-y-2 pl-5 leading-7 text-slate-300 marker:text-slate-500">{system.questions.map((q) => <li key={q} className="pl-1">{q}</li>)}</ol>
          <p className="mt-4 max-w-prose leading-7 text-slate-400">
            To record the answers, use the <TextLink href="#/audit-checklist">audit checklist</TextLink>. For who should do what, see the <TextLink href="#/data-security-best-practices/BP-3.3">operating model</TextLink> of the data security guide.
          </p>
        </Part>
      );
    default:
      return (
        <Part title="Then widen the view" intro="Everything the frameworks say about the subjects closest to your system.">
          <ul className="border-b border-slate-800">
            {system.topics.map((id) => {
              const topic = TOPICS.find((t) => t.id === id);
              return topic && <Item key={id} href={`#/topics/${id}`} title={topic.title}>{topic.summary}</Item>;
            })}
          </ul>
          <p className="mt-4 text-slate-400">See also the <TextLink href="#/incidents">incidents and research</TextLink> collected on this site.</p>
        </Part>
      );
  }
};

/** Reads `plan-<system>-<goal>`; anything else is not a plan. */
export const parsePlan = (id: string | null | undefined): { system: StartSystem; goal: GoalId } | null => {
  const [, systemId, goalId] = /^plan-([a-z]+)(?:-([a-z]+))?$/.exec(id?.toLowerCase() ?? '') ?? [];
  const system = START_SYSTEMS.find((s) => s.id === systemId);
  if (!system) return null;
  return { system, goal: GOALS.find((g) => g.id === goalId)?.id ?? 'understand' };
};

const StartPlan: React.FC<{ system: StartSystem; goal: GoalId }> = ({ system, goal }) => {
  const learning = goal === 'understand';
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <header className="max-w-3xl">
        <p className="text-sm text-slate-500"><HashLink href="#/start" className="hover:text-ink hover:underline">Start here</HashLink> › Your plan</p>
        <h1 className="mt-1 text-3xl font-semibold leading-tight text-ink md:text-4xl">{START_CHOICES.find((c) => c.id === system.id)?.title}</h1>
        <p className="mt-3 text-lg leading-8 text-slate-400">{system.key}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
          <span className="text-slate-500">Parts to watch:</span>
          {system.places.map((place) => {
            const Icon = PLACE_ICONS[place];
            return <span key={place} className="inline-flex items-center gap-1.5"><Icon className="h-4 w-4 text-cyan-400" aria-hidden="true" />{PLACES[place]}</span>;
          })}
        </p>
      </header>
      <nav aria-label="What do you need to do?" className="mt-8">
        <p className="mb-2 text-sm text-slate-500">What do you need to do?</p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {GOALS.map((g) => (
            <li key={g.id}>
              <HashLink
                href={planHref(system.id, g.id)}
                aria-current={g.id === goal ? 'page' : undefined}
                className={`block rounded border px-4 py-3 ${g.id === goal ? 'border-cyan-500 bg-slate-900 font-medium text-cyan-400' : 'border-slate-700 text-slate-300 hover:border-cyan-500 hover:text-ink'}`}
              >
                {g.title}
              </HashLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-10 max-w-3xl space-y-12">
        {learning && <Lessons system={system} first />}
        {!learning && <GoalPart system={system} goal={goal} />}
        <Risks system={system} />
        {learning ? <GoalPart system={system} goal={goal} /> : <Lessons system={system} first={false} />}
      </div>
      <p className="mt-12 border-t border-slate-800 pt-5 text-slate-400">Not your case? <TextLink href="#/start">Choose another system</TextLink>.</p>
    </div>
  );
};

export default StartPlan;
