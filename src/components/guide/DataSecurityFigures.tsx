import React from 'react';
import { ArrowDown } from 'lucide-react';
import { GENAI_DATA_SECURITY_GROUPS, GENAI_DATA_SECURITY_RISKS } from '../../data/data_genai_data_security';
import HashLink from '../HashLink';
import { Box, Flow } from '../securing-agentic/labParts';
import { DataTable } from './parts';

/** Diagrams of the GenAI Data Security guide. The source has none: all of these are ours. */

const Tone: React.FC<{ title: string; tone: string; children?: React.ReactNode; dashed?: boolean }> = ({ title, tone, children, dashed }) => (
  <div className={`h-full rounded border p-3 text-sm leading-6 text-slate-400 ${dashed ? 'border-dashed' : ''} ${tone}`}>
    <p className="font-medium text-ink">{title}</p>
    {children}
  </div>
);
const Down = () => <ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />;
const RED = 'border-red-500';
const GREEN = 'border-emerald-500';

const DOMAINS: [string, string][] = [
  ['System prompt', 'Your instructions'], ['User input', 'Anyone who can type'], ['RAG results', 'Documents, also confidential'],
  ['Tool outputs', 'Whatever a tool returns'], ['History', 'Earlier turns'],
];
const FlatContext = () => (
  <div className="space-y-2">
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-5">
      {DOMAINS.map(([name, text]) => <li key={name}><Box title={name}>{text}</Box></li>)}
    </ul>
    <Down />
    <Tone title="One context window" tone={RED}>All five become one text with the same weight. Nothing in it says who may read what, or which parts are instructions.</Tone>
    <Down />
    <Box title="One answer">Any part can come out in it</Box>
  </div>
);

const LINEAGE: [string, string][] = [
  ['Source', 'File, record, ticket'], ['Embedding and index', 'Copies you can search'], ['Prompt', 'Retrieved text joins the question'],
  ['Generation', 'The answer'], ['Logs', 'All of it, again'],
];
const Lineage = () => (
  <div className="space-y-3">
    <Flow label="Where one record travels" steps={LINEAGE.map(([name, text], i) => <Box key={name} title={name}>{text}{i === 0 && <span className="mt-1 block text-amber-400">Confidential</span>}{i > 0 && <span className="mt-1 block text-amber-400">Still confidential</span>}</Box>)} />
    <p className="max-w-prose text-sm leading-6 text-slate-400">The label of the source has to travel with every copy. Lineage is the record that lets you find them all.</p>
  </div>
);

const RiskGroups = () => (
  <ul className="border-t border-slate-800">
    {GENAI_DATA_SECURITY_GROUPS.map((g) => (
      <li key={g.id} className="grid gap-x-6 gap-y-2 border-b border-slate-800 py-4 last:border-0 last:pb-0 md:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="text-sm leading-6 text-slate-400"><p className="font-medium text-ink">{g.title}</p>{g.text}</div>
        <ul className="grid content-start gap-x-6 gap-y-1 text-sm leading-6 sm:grid-cols-2">
          {GENAI_DATA_SECURITY_RISKS.filter((r) => r.theme === g.title).map((r) => (
            <li key={r.id} className="grid grid-cols-[4.75rem_minmax(0,1fr)]">
              <span className="font-mono text-xs leading-6 text-slate-500">{r.id}</span>
              <HashLink href={`#/genai-data-security/${r.id}`} className="text-cyan-400 hover:underline">{r.title}</HashLink>
            </li>
          ))}
        </ul>
      </li>
    ))}
  </ul>
);

const Tiers = () => (
  <DataTable
    headers={['Tier', 'Pace', 'What it takes', 'What you get']}
    rows={[
      ['1. Foundational', 'Crawl', 'About one sprint, with the tools you have', 'The largest cut in exposure for the least friction'],
      ['2. Hardening', 'Walk', 'Architecture changes, new tools, several teams', 'High impact for moderate effort'],
      ['3. Advanced', 'Run', 'A mature program', 'Red teaming, differential privacy, formal verification, custom detection'],
    ]}
  />
);

const PoisoningStages = () => (
  <Flow
    label="The three stages"
    steps={[
      <Tone key="1" title="1. Supply chain compromise" tone={RED}>Before it reaches you: dataset, model, package, labeling vendor</Tone>,
      <Tone key="2" title="2. Artifact tampering" tone={RED}>Inside your pipeline: scripts, settings, feature store, registry</Tone>,
      <Tone key="3" title="3. Poisoning" tone={RED}>In what the model learns or retrieves: weights, search ranking</Tone>,
    ]}
  />
);

const LEFT_BEHIND: [string, string][] = [
  ['Vector store', 'The embedding still answers searches'], ['Backups', 'The next re-index brings the record back'],
  ['Fine-tuned model', 'The content is in the weights'], ['Logs and agent memory', 'Prompts that quoted the record'],
];
const ErasureGap = () => (
  <div className="space-y-2">
    <Tone title="The source record is deleted" tone={GREEN}>This is where most erasure requests stop</Tone>
    <Down />
    <p className="text-sm text-slate-500">What was made from it is still there</p>
    <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">{LEFT_BEHIND.map(([name, text]) => <li key={name}><Tone title={name} tone={RED}>{text}</Tone></li>)}</ul>
  </div>
);

const Reidentify = () => (
  <div className="space-y-3">
    <DataTable
      caption="Two harmless tables, joined"
      headers={['', 'Name', 'Age', 'ZIP code (3 digits)', 'Diagnosis']}
      rows={[
        ['“Anonymous” health data', 'removed', '47', '036', 'rare disease'],
        ['Public record', 'J. Doe', '47', '036', 'not present'],
        ['Joined', <span key="n" className="text-red-400">J. Doe</span>, '47', '036', <span key="d" className="text-red-400">rare disease</span>],
      ]}
    />
    <p className="max-w-prose text-sm leading-6 text-slate-400">Age, ZIP code and a rare diagnosis are quasi-identifiers: harmless alone, a name when put together. The data in the table is invented.</p>
  </div>
);

const Store: React.FC<{ mixed: boolean }> = ({ mixed }) => (
  <div className="space-y-2">
    <p className="text-sm font-medium text-ink">{mixed ? 'Shared store, no filter' : 'Filter by tenant on the server'}</p>
    <div><Box title="Tenant B asks a question" /></div>
    <Down />
    <div className={`grid gap-2 rounded border p-2 text-sm leading-6 ${mixed ? RED : `${GREEN} grid-cols-2`}`}>
      {mixed
        ? <p className="text-slate-400"><span className="text-ink">Documents of A and B together.</span> The closest match wins, whoever owns it.</p>
        : <><p className="rounded border border-dashed border-slate-600 p-1.5 text-slate-500">Documents of A, out of reach</p><p className="rounded border border-slate-700 bg-slate-900 p-1.5 text-ink">Documents of B</p></>}
    </div>
    <Down />
    <p className={`text-sm ${mixed ? 'text-red-400' : 'text-emerald-400'}`}>{mixed ? 'The answer may show A’s documents' : 'The answer can only use B’s documents'}</p>
  </div>
);
const TenantBleed = () => <div className="grid gap-8 md:grid-cols-2"><Store mixed /><Store mixed={false} /></div>;

const QueryGateway = () => (
  <Flow
    label="Checks between the question and the data"
    steps={[
      <Box key="1" title="Question">In plain words. Untrusted</Box>,
      <Tone key="2" title="Reviewed query" tone={GREEN}>The model picks a template and fills in values</Tone>,
      <Tone key="3" title="Validation" tone={GREEN}>Schema, forbidden tables, cost, the user’s rights</Tone>,
      <Tone key="4" title="Database rules" tone={GREEN}>Rows and columns are limited here, whatever the query</Tone>,
      <Tone key="5" title="Size cap" tone={GREEN}>A large result needs approval. All of it is logged</Tone>,
    ]}
  />
);

const ContextDiet = () => (
  <div className="grid gap-4 md:grid-cols-2">
    <Tone title="What gets sent" tone={RED}>
      <p className="mb-2">“What’s my balance?”</p>
      <ul className="list-disc pl-5"><li>Identity documents (KYC file)</li><li>Address history</li><li>Account notes</li><li>Balance</li></ul>
    </Tone>
    <Tone title="What the task needs" tone={GREEN}>
      <p className="mb-2">“What’s my balance?”</p>
      <ul className="list-disc pl-5"><li>Balance</li></ul>
    </Tone>
  </div>
);

const Failover = () => (
  <Flow
    label="How a failover brings deleted data back"
    steps={[
      <Box key="1" title="Main index">A record is deleted on request. The index is up to date</Box>,
      <Tone key="2" title="Overload" tone="border-amber-500">Too many queries. Traffic moves to a replica</Tone>,
      <Tone key="3" title="Replica, hours behind" tone={RED}>The deleted record is still in it</Tone>,
      <Tone key="4" title="Normal-looking answer" tone={RED}>No error, no warning. The record is shown</Tone>,
    ]}
  />
);

const Distillation = () => (
  <Flow
    label="How a model is copied through its API"
    steps={[
      <Box key="1" title="Teacher model">Yours, behind a normal API</Box>,
      <Tone key="2" title="Systematic questions" tone="border-amber-500">Many prompts that cover a whole skill</Tone>,
      <Tone key="3" title="Question and answer pairs" tone="border-amber-500">Collected as training data</Tone>,
      <Tone key="4" title="Student model" tone={RED}>Behaves like yours. No weights were stolen</Tone>,
    ]}
  />
);

interface Figure { caption: string; draw: React.FC }
/** Keyed by the section that shows the diagram: in a risk after the first paragraph, elsewhere after the text. */
export const DATA_SECURITY_FIGURES: Record<string, Figure> = {
  'genai-data-security-context-window': { caption: 'Five sources with different levels of trust end up in one flat space.', draw: FlatContext },
  'ai-dspm-03': { caption: 'One record leaves copies at every step.', draw: Lineage },
  'genai-data-risks': { caption: 'The 21 risks, in the order of the document.', draw: RiskGroups },
  'genai-data-risks-tiers': { caption: 'The three tiers of controls side by side.', draw: Tiers },
  'DSGAI04-attack': { caption: 'The same attack can enter at three points.', draw: PoisoningStages },
  'DSGAI07-attack': { caption: 'Deleting the source is not deleting the data.', draw: ErasureGap },
  'DSGAI10-attack': { caption: 'How a person is found again without a name.', draw: Reidentify },
  'DSGAI11-attack': { caption: 'One missing filter is enough.', draw: TenantBleed },
  'DSGAI12-controls': { caption: 'A question reaches the data only through these checks.', draw: QueryGateway },
  'DSGAI15-attack': { caption: 'The same question with too much context, and with enough.', draw: ContextDiet },
  'DSGAI17-attack': { caption: 'A failure that looks like a normal answer.', draw: Failover },
  'DSGAI20-attack': { caption: 'A model can be copied without breaking in.', draw: Distillation },
};

export const DataSecurityFigure: React.FC<{ section: string }> = ({ section }) => {
  const figure = DATA_SECURITY_FIGURES[section];
  if (!figure) return null;
  const { caption, draw: Draw } = figure;
  return (
    <figure className="space-y-3 border-y border-slate-800 py-4">
      <figcaption className="text-sm leading-6 text-slate-300">{caption} <span className="text-slate-500">Diagram by AI Security Nexus.</span></figcaption>
      <Draw />
    </figure>
  );
};
