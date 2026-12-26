import React from 'react';
import HashLink from './HashLink';
import { ReadingRing } from './ReadingProgress';
import { FrameworkList, GuideList, TopicList } from './IndexLists';

type IndexKind = 'topics' | 'frameworks' | 'guides';

const COPY: Record<IndexKind, { title: string; intro: string; List: React.FC<{ brief?: boolean }> }> = {
  topics: {
    title: 'Topics',
    intro: 'One subject, every framework that covers it. The grouping is ours, not an official classification.',
    List: TopicList,
  },
  frameworks: {
    title: 'Frameworks',
    intro: 'Published risk lists and threat matrices, each in its own order and with its own codes.',
    List: FrameworkList,
  },
  guides: {
    title: 'Guides',
    intro: 'Longer OWASP documents that explain how to build, harden and test AI systems.',
    List: GuideList,
  },
};

const SectionIndexView: React.FC<{ kind: IndexKind }> = ({ kind }) => {
  const { title, intro, List } = COPY[kind];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="text-3xl font-semibold text-ink">{title}</h1>
      <p className="mb-8 mt-2 max-w-2xl text-slate-400">{intro}</p>
      {kind === 'guides' && (
        <div className="mb-8 flex items-center justify-between gap-4 border-y border-slate-800 py-4 text-slate-300">
          <p>New to the subject? <HashLink href="#/start" className="text-cyan-400 hover:underline">Start here</HashLink>: ten short lessons in plain English, and a reading plan for your system.</p>
          <ReadingRing route="start" />
        </div>
      )}
      <List />
    </div>
  );
};

export default SectionIndexView;
