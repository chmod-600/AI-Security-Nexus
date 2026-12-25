import React from 'react';
import { getEnrichedTool } from '../data/tool_details_catalog';
import { toolStages } from '../data/tool_stages';
import { SecurityTool } from '../types';
import { ToolStageStrip } from './figures/ToolStageStrip';
import { Bullets, CodeSample, Fields } from './guide/parts';

const DEPLOYMENT = { Local: 'Runs on your own systems', 'Third-party': 'Hosted by a third party' };

/** Everything the site knows about a tool. The dialog and the tool's own page show the same record. */
export const ToolRecord: React.FC<{ tool: SecurityTool; heading: 'h2' | 'h3' }> = ({ tool, heading: Heading }) => {
  const details = getEnrichedTool(tool);
  const stages = toolStages(tool.name);
  const rows: [string, React.ReactNode][] = [
    ['Used for', tool.category === 'Both' ? 'Attack and defence' : tool.category === 'Offensive' ? 'Attack (testing)' : 'Defence'],
    ['Cost', details.cost || tool.cost],
    ['Deployment', DEPLOYMENT[tool.type]],
  ];
  if (details.license) rows.push(['License', details.license]);
  if (details.ecosystem?.length) rows.push(['Works with', details.ecosystem.join(', ')]);

  return (
    <>
      <p className="max-w-prose text-lg leading-8 text-slate-300">{tool.description}</p>
      {stages && <ToolStageStrip stages={stages} />}
      <Fields rows={rows} />
      {details.typicalUseCase && (
        <section className="space-y-2">
          <Heading className="font-semibold text-ink">When to use it</Heading>
          <p className="max-w-prose leading-7 text-slate-300">{details.typicalUseCase}</p>
        </section>
      )}
      {details.keyFeatures && details.keyFeatures.length > 0 && (
        <section className="space-y-2">
          <Heading className="font-semibold text-ink">What it does</Heading>
          <Bullets items={details.keyFeatures} />
        </section>
      )}
      {details.longDescription && (
        <section className="space-y-2">
          <Heading className="font-semibold text-ink">How it works</Heading>
          <p className="max-w-prose leading-7 text-slate-300">{details.longDescription}</p>
        </section>
      )}
      {details.installationOrQuickstart && <CodeSample label="Get started" text={details.installationOrQuickstart} />}
    </>
  );
};
