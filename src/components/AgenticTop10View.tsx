import React from 'react';
import {
  AGENTIC_APPLICATIONS_OVERVIEW,
  AGENTIC_SKILLS_OVERVIEW,
  OWASP_AGENTIC_APPLICATIONS_DATA,
  OWASP_AGENTIC_THREATS_DATA,
} from '../data';
import HashLink from './HashLink';
import OwaspTop10View from './OwaspTop10View';

interface AgenticTop10ViewProps {
  initialExpandedId?: string | null;
  onNavigateToOwasp?: (threatId: string) => void;
}

const LISTS = {
  applications: {
    label: 'Applications (ASI)',
    href: '#/owasp-agent-top10',
    title: 'OWASP Top 10 for Agentic Applications (2026)',
    description: 'Risks of agents that plan, use tools and work with other agents.',
    sourceUrl: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/',
    data: OWASP_AGENTIC_APPLICATIONS_DATA,
    overview: AGENTIC_APPLICATIONS_OVERVIEW,
  },
  skills: {
    label: 'Skills (AST)',
    href: '#/owasp-agent-top10/skills',
    title: 'OWASP Agentic Skills Top 10',
    description: 'Risks of the installable skills and extensions that agents load.',
    sourceUrl: 'https://owasp.org/www-project-agentic-skills-top-10/',
    data: OWASP_AGENTIC_THREATS_DATA,
    overview: AGENTIC_SKILLS_OVERVIEW,
  },
} as const;

type ListKey = keyof typeof LISTS;

const AgenticTop10View: React.FC<AgenticTop10ViewProps> = ({ initialExpandedId, onNavigateToOwasp }) => {
  const id = initialExpandedId?.toUpperCase() ?? '';
  const isRisk = id.startsWith('ASI') || id.startsWith('AST');
  const key: ListKey = id.startsWith('AST') || id === 'SKILLS' ? 'skills' : 'applications';
  const list = LISTS[key];

  return (
    <div>
      {!isRisk && (
        <nav aria-label="Agentic lists" className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
          <ul className="flex gap-6 border-b border-slate-800">
            {(Object.keys(LISTS) as ListKey[]).map((k) => (
              <li key={k}>
                <HashLink href={LISTS[k].href} aria-current={k === key ? 'page' : undefined} className={`-mb-px block border-b-2 pb-3 pt-1 ${k === key ? 'border-cyan-500 font-medium text-ink' : 'border-transparent text-slate-400 hover:text-ink'}`}>
                  {LISTS[k].label}
                </HashLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <OwaspTop10View
        key={key}
        initialExpandedId={isRisk ? initialExpandedId : null}
        data={list.data}
        title={list.title}
        description={list.description}
        indexHref={list.href}
        sourceUrl={list.sourceUrl}
        frameworkOverview={list.overview}
        onNavigateToOwasp={onNavigateToOwasp}
      />
    </div>
  );
};

export default AgenticTop10View;
