import React from 'react';
import { Search } from 'lucide-react';
import { TEST_DATA } from '../data/data';
import { FrameworkList, GuideList, SystemPicker, TopicList } from './IndexLists';
import HashLink from './HashLink';
import { ReadingRing } from './ReadingProgress';

const HomeView: React.FC<{ onOpenSearch: () => void }> = ({ onOpenSearch }) => (
  <div className="mx-auto max-w-6xl px-4 md:px-8">
    <section className="py-12 md:py-16">
      <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-ink md:text-5xl md:leading-[1.1]">
        Find an AI security risk, understand it, test for it.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-400">
        OWASP, Google SAIF and MITRE ATLAS in one place, linked to {TEST_DATA.length} practical tests.
      </p>
      <button
        type="button"
        onClick={onOpenSearch}
        data-opens-search=""
        className="mt-8 flex w-full max-w-2xl items-center gap-3 rounded border border-slate-600 bg-slate-900 px-4 py-3 text-left text-slate-500 hover:border-cyan-500"
      >
        <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
        Search a risk, a code such as LLM01, or a tool
      </button>
    </section>

    <section aria-labelledby="home-start" className="mb-14 border-y border-slate-800 py-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id="home-start" className="text-xl font-semibold text-ink">New here? Choose what you work with</h2>
        <HashLink href="#/start" className="group flex items-center gap-2 text-cyan-400"><span className="group-hover:underline">Learn the basics</span><ReadingRing route="start" /></HashLink>
      </div>
      <SystemPicker brief />
    </section>

    <section aria-labelledby="home-topics">
      <h2 id="home-topics" className="mb-4 text-xl font-semibold text-ink">Browse by topic</h2>
      <TopicList brief />
    </section>

    <section aria-labelledby="home-frameworks" className="mt-14">
      <h2 id="home-frameworks" className="mb-4 text-xl font-semibold text-ink">Or go straight to a framework</h2>
      <FrameworkList brief />
    </section>

    <section aria-labelledby="home-guides" className="mt-14">
      <h2 id="home-guides" className="mb-4 text-xl font-semibold text-ink">Guides for building and testing</h2>
      <GuideList brief />
      <p className="mt-6 text-sm text-slate-400">
        Also here: the <HashLink href="#/audit-checklist" className="text-cyan-400 hover:underline">audit checklist</HashLink>,
        a <HashLink href="#/tools" className="text-cyan-400 hover:underline">tool directory</HashLink> and
        documented <HashLink href="#/incidents" className="text-cyan-400 hover:underline">incidents and research</HashLink>.
      </p>
    </section>
  </div>
);

export default HomeView;
