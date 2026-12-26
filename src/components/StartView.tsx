import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { GLOSSARY, Lesson, LESSON_GROUPS, LessonSection } from '../data/data_start';
import { guideBlockText } from '../data/guide_blocks';
import { BlockView, InlineMarks } from './guide/blocks';
import GuideReader from './guide/GuideReader';
import { findTarget, GuideDoc, GuidePage, pagesOf, plainText } from './guide/model';
import { progressKey, sanitizeReadProgress } from './guide/readProgress';
import { scrollToTop } from '../utils/navigate';
import HashLink from './HashLink';
import { ReadingBar } from './ReadingProgress';
import { SystemPicker } from './IndexLists';
import { Quiz } from './start/Quiz';
import { START_FIGURES, StartFigure } from './start/StartFigures';
import StartPlan, { parsePlan } from './start/StartPlan';

const Words: React.FC = () => (
  <dl className="max-w-3xl border-b border-slate-800">
    {GLOSSARY.map((w) => (
      <div key={w.term} className="grid gap-x-6 border-t border-slate-800 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <dt className="font-medium leading-7 text-ink">{w.term}</dt>
        <dd className="leading-7 text-slate-300">{w.means}{w.href && <> <HashLink href={w.href} aria-label={`More on ${w.term}`} className="whitespace-nowrap text-cyan-400 hover:underline">More</HashLink></>}</dd>
      </div>
    ))}
  </dl>
);

const Section: React.FC<{ section: LessonSection }> = ({ section }) => (
  <>
    <InlineMarks value={{}}>{section.blocks?.map((b, i) => <BlockView key={i} block={b} figure={() => null} />)}</InlineMarks>
    {section.figure && <StartFigure id={section.figure} />}
    {section.questions && <Quiz questions={section.questions} />}
    {section.id === 'words' && <Words />}
  </>
);

const NUMBERED = LESSON_GROUPS.filter((g) => g.id !== 'help').flatMap((g) => g.lessons);
const lessonPage = (lesson: Lesson): GuidePage => {
  const n = NUMBERED.indexOf(lesson) + 1;
  return {
    id: lesson.id,
    title: n > 0 ? `${n}. ${lesson.title}` : lesson.title,
    summary: lesson.summary,
    sections: lesson.sections.map((s, i) => ({
      id: s.id, title: s.title, summary: i === 0 ? lesson.summary : undefined,
      text: [s.blocks?.map(guideBlockText).join(' '), s.figure && START_FIGURES[s.figure].caption, s.questions && plainText(s.questions), s.id === 'words' && plainText(GLOSSARY.map((w) => [w.term, w.means]))].filter(Boolean).join(' '),
      render: () => <Section section={s} />,
    })),
  };
};

export const GUIDE: GuideDoc = {
  route: 'start',
  title: 'Start here',
  edition: 'December 2026',
  publisher: 'AI Security Nexus',
  intro: 'AI security from zero, in ten short steps.',
  changes: 'These lessons are written by AI Security Nexus for people new to the subject. They are not an OWASP, Google or MITRE publication. The shop is invented; the cases marked “It happened” link to their sources.',
  chapters: LESSON_GROUPS.map((g) => ({ id: `group-${g.id}`, title: g.title, tagline: g.tagline, lookup: g.id === 'help', pages: g.lessons.map(lessonPage) })),
};

const readSections = (): Set<string> => {
  try {
    const saved = localStorage.getItem(progressKey(GUIDE.route));
    return new Set(saved ? sanitizeReadProgress(JSON.parse(saved), new Set(pagesOf(GUIDE).flatMap((p) => p.sections.map((s) => s.id)))) : []);
  } catch {
    return new Set();
  }
};

const Cover: React.FC = () => {
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => { setRead(readSections()); }, []);
  const isRead = (p: GuidePage) => p.sections.every((s) => read.has(s.id));
  const steps = pagesOf(GUIDE).slice(0, NUMBERED.length);
  const next = steps.find((p) => !isRead(p));
  const started = steps.some(isRead);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold text-ink md:text-4xl">New to AI security?</h1>
        <p className="mt-3 text-lg leading-8 text-slate-400">Choose what you are working with and get a short plan. Or learn the basics first: no experience needed.</p>
      </header>

      <section aria-labelledby="start-system" className="mt-10">
        <h2 id="start-system" className="mb-4 text-xl font-semibold text-ink">What are you working with?</h2>
        <SystemPicker />
      </section>

      <section aria-labelledby="start-basics" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="start-basics" className="text-xl font-semibold text-ink">Learn the basics in ten steps</h2>
            <p className="mt-1 max-w-prose leading-7 text-slate-400">One example from beginning to end, with exercises. The last step is a case to solve.</p>
          </div>
          {next && <HashLink href={`#/start/${next.id}`} className="rounded bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-cyan-600">{started ? `Continue with step ${steps.indexOf(next) + 1}` : 'Begin with step 1'}</HashLink>}
        </div>
        <ReadingBar className="mt-5 flex" parts={GUIDE.chapters.filter((c) => !c.lookup).map((c) => ({ id: c.id, read: c.pages.filter(isRead).length, total: c.pages.length }))} />
        <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {GUIDE.chapters.slice(0, 3).map((chapter) => (
            <div key={chapter.id}>
              <h3 className="mb-2 font-medium text-ink">{chapter.title}</h3>
              <ol className="border-b border-slate-800">
                {chapter.pages.map((p) => (
                  <li key={p.id} className="border-t border-slate-800">
                    <HashLink href={`#/start/${p.id}`} className="flex items-baseline justify-between gap-3 py-2.5 text-slate-300 hover:text-cyan-400">
                      {p.title}{isRead(p) && <span className="shrink-0"><Check className="h-4 w-4 text-emerald-400" aria-hidden="true" /><span className="sr-only">read</span></span>}
                    </HashLink>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="start-help" className="mt-14">
        <h2 id="start-help" className="mb-4 text-xl font-semibold text-ink">Keep at hand</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {GUIDE.chapters[3].pages.map((p) => (
            <li key={p.id}>
              <HashLink href={`#/start/${p.id}`} className="group block h-full rounded border border-slate-800 bg-slate-900 p-4 hover:border-cyan-500">
                <span className="block font-medium text-ink group-hover:text-cyan-400">{p.title}</span>
                <span className="mt-1 block text-sm leading-6 text-slate-400">{p.summary}</span>
              </HashLink>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-12 max-w-prose border-t border-slate-800 pt-5 text-sm leading-6 text-slate-500">{GUIDE.changes}</p>
    </div>
  );
};

/** The cover, a plan for one kind of system, or a lesson in the shared reader. */
const StartView: React.FC<{ targetId?: string | null }> = ({ targetId }) => {
  const plan = parsePlan(targetId);
  const lesson = findTarget(GUIDE, targetId);
  const screen = plan ? plan.system.id : lesson ? 'lesson' : 'cover';
  useEffect(() => {
    if (screen !== 'lesson') scrollToTop();
  }, [screen]);
  if (plan) return <StartPlan {...plan} />;
  return lesson ? <GuideReader guide={GUIDE} targetId={targetId} /> : <Cover />;
};

export default StartView;
