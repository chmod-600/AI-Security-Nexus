import React, { useMemo } from 'react';
import { TOPICS } from '../data/data_topics';
import { FRAMEWORKS, findCatalogueEntry } from '../data/frameworks';
import { TestItem } from '../types';
import { hrefForId } from '../navigation';
import { shortId, testsForRisks } from '../utils/testsForRisk';
import { ATTACK_PATHS } from '../data/data_attack_paths';
import HashLink from './HashLink';
import NotFound from './NotFound';
import { AttackRoute } from './figures/SystemMap';

const RISK_COLOR: Record<TestItem['riskLevel'], string> = {
  Critical: 'text-red-400', High: 'text-orange-400', Medium: 'text-amber-400', Low: 'text-slate-500',
};

/** One line for the list; the entry's own page holds the full text. */
const gistOf = (id: string, description: string) =>
  ATTACK_PATHS[id]?.gist ?? /^[\s\S]*?[.!?](?=\s|$)/.exec(description)?.[0] ?? description;

const TopicView: React.FC<{ topicId: string }> = ({ topicId }) => {
  const topic = TOPICS.find((t) => t.id === topicId);

  const groups = useMemo(() => {
    if (!topic) return [];
    return FRAMEWORKS
      .map((framework) => ({
        framework,
        entries: topic.threatIds.flatMap((id) => {
          const hit = findCatalogueEntry(id);
          return hit && hit.framework.id === framework.id ? [hit.entry] : [];
        }),
      }))
      .filter((g) => g.entries.length > 0);
  }, [topic]);

  const tests = useMemo(() => (topic ? testsForRisks(topic.threatIds) : []), [topic]);

  if (!topic) return <NotFound what="topic" list={{ href: '#/topics', label: 'All topics' }} />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 text-sm">
        <HashLink href="#/topics" className="text-cyan-400 hover:underline">Topics</HashLink>
      </nav>
      <h1 className="text-3xl font-semibold text-ink md:text-4xl">{topic.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-400">{topic.summary}</p>

      <section aria-labelledby="topic-entries" className="mt-10">
        <h2 id="topic-entries" className="text-xl font-semibold text-ink">What the frameworks say</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">Open an entry for the full text. The line with arrows is the route its example attack takes through a system.</p>
        {groups.map(({ framework, entries }) => (
          <div key={framework.id} className="grid gap-x-8 border-t border-slate-800 py-4 md:grid-cols-[13rem_minmax(0,1fr)]">
            <h3 className="pb-1 text-sm font-medium text-slate-500 md:pt-0.5">
              {framework.publisher} {framework.title}
              <span className="block font-normal">{framework.edition}</span>
            </h3>
            <ul className="space-y-5">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <HashLink href={hrefForId(entry.id)} className="group block">
                    <span className="min-w-0">
                      <span className="mr-2 font-mono text-sm text-slate-500">{shortId(entry.id)}</span>
                      <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{entry.title}</span>
                      <span className="mt-0.5 block max-w-2xl text-sm leading-6 text-slate-400">{gistOf(entry.id, entry.description)}</span>
                      {ATTACK_PATHS[entry.id] && <AttackRoute places={ATTACK_PATHS[entry.id].steps.map((s) => s.at)} />}
                    </span>
                  </HashLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="topic-tests" className="mt-12">
        <h2 id="topic-tests" className="text-xl font-semibold text-ink">Tests for this topic</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">
          {tests.length > 0
            ? 'Tests that reference at least one entry above, closest match first.'
            : 'No test references these entries yet.'}
        </p>
        {tests.length > 0 && (
          <ul className="border-t border-slate-800">
            {tests.map(({ test, matched }) => (
              <li key={test.id} className="border-b border-slate-800">
                <HashLink href={`#/detail/${test.id}`} className="group grid items-baseline gap-x-4 py-3 sm:grid-cols-[7.5rem_minmax(0,1fr)_minmax(0,14rem)_4.5rem]">
                  <span className="font-mono text-sm text-slate-500">{test.id}</span>
                  <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{test.title}</span>
                  <span className="font-mono text-xs text-slate-500">{matched.map(shortId).join(', ')}</span>
                  <span className={`text-sm sm:text-right ${RISK_COLOR[test.riskLevel]}`}>{test.riskLevel}</span>
                </HashLink>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default TopicView;
