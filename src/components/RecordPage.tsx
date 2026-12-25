import React from 'react';
import { incidentRef, toolRef } from '../routing';
import { catalogueIncidents, catalogueTools } from '../utils/catalogue';
import HashLink from './HashLink';
import { IncidentRecord } from './IncidentRecord';
import NotFound from './NotFound';
import RiskChips from './RiskChips';
import { ToolRecord } from './ToolRecord';
import { ExtLink } from './guide/parts';

const Neighbour: React.FC<{ label: string; name: string; href: string; end?: boolean }> = ({ label, name, href, end }) => (
  <HashLink href={href} className={`group block ${end ? 'sm:col-start-2 sm:text-right' : ''}`}>
    <span className="block text-sm text-slate-500">{label}</span>
    <span className="text-slate-200 group-hover:text-cyan-400">{name}</span>
  </HashLink>
);

interface FrameProps {
  list: { href: string; label: string };
  title: string;
  /** Who makes the tool, or when the incident happened. */
  kicker?: string;
  source?: React.ReactNode;
  risks: { title: string; ids: string[] };
  previous?: { name: string; href: string };
  next?: { name: string; href: string };
  children: React.ReactNode;
}

/** A tool or an incident on a page of its own, so that it can be linked, shared and found. */
const Frame: React.FC<FrameProps> = ({ list, title, kicker, source, risks, previous, next, children }) => (
  <article className="mx-auto max-w-6xl px-4 py-10 md:px-8">
    <nav aria-label="Breadcrumb" className="mb-3 text-sm"><HashLink href={list.href} className="text-cyan-400 hover:underline">{list.label}</HashLink></nav>
    <h1 className="max-w-3xl break-words text-3xl font-semibold leading-tight text-ink md:text-4xl">{title}</h1>
    {(kicker || source) && <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-slate-500">{kicker && <span>{kicker}</span>}{source}</p>}
    <div className="mt-8 max-w-3xl space-y-8">
      {children}
      {risks.ids.length > 0 && <RiskChips title={risks.title} ids={risks.ids} />}
    </div>
    <nav aria-label="Previous and next" className="mt-14 grid gap-4 border-t border-slate-800 pt-6 sm:grid-cols-2">
      {previous && <Neighbour label="Previous" {...previous} />}
      {next && <Neighbour label="Next" {...next} end />}
    </nav>
  </article>
);

export const ToolPage: React.FC<{ slug: string }> = ({ slug }) => {
  const tools = catalogueTools('ALL');
  const at = tools.findIndex((t) => toolRef(t.name) === `#/tools/${slug}`);
  const list = { href: '#/tools', label: 'Security tools' };
  if (at < 0) return <NotFound what="tool" list={list} />;
  const tool = tools[at];
  const link = (t: typeof tool | undefined) => t && { name: t.name, href: toolRef(t.name) };
  return (
    <Frame
      list={list} title={tool.name} kicker={tool.authorOrMaintainer} source={<ExtLink href={tool.url}>Website and documentation</ExtLink>}
      risks={{ title: 'Risks it helps with', ids: tool.mappedThreats }} previous={link(tools[at - 1])} next={link(tools[at + 1])}
    >
      <ToolRecord tool={tool} heading="h2" />
    </Frame>
  );
};

export const IncidentPage: React.FC<{ slug: string }> = ({ slug }) => {
  const incidents = catalogueIncidents('ALL');
  const at = incidents.findIndex((i) => incidentRef(i.title) === `#/incidents/${slug}`);
  const list = { href: '#/incidents', label: 'Incidents and research' };
  if (at < 0) return <NotFound what="incident" list={list} />;
  const incident = incidents[at];
  const link = (i: typeof incident | undefined) => i && { name: i.title, href: incidentRef(i.title) };
  return (
    <Frame
      list={list} title={incident.title} kicker={incident.year} source={incident.url && <ExtLink href={incident.url}>Read the source</ExtLink>}
      risks={{ title: 'Related risks', ids: incident.mappedThreats }} previous={link(incidents[at - 1])} next={link(incidents[at + 1])}
    >
      <IncidentRecord incident={incident} heading="h2" />
    </Frame>
  );
};
