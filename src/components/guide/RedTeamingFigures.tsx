import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { GuideFigureId } from '../../data/guide_blocks';
import HashLink from '../HashLink';
import { Box, Flow } from '../securing-agentic/labParts';
import { DataTable } from './parts';

/** Figures of the GenAI Red Teaming Manual: eight redrawn from the source, five of our own. */

const ROUTE = '#/red-teaming-manual';
const Tone: React.FC<{ title: string; tone: string; children?: React.ReactNode; dashed?: boolean }> = ({ title, tone, children, dashed }) => (
  <div className={`h-full rounded border p-3 text-sm leading-6 text-slate-400 ${dashed ? 'border-dashed' : ''} ${tone}`}>
    <p className="font-medium text-ink">{title}</p>
    {children}
  </div>
);
const Down = () => <ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />;

// ─── The eight phases ────────────────────────────────────────────────────────

const PHASES: [string, string][] = [
  ['Planning & Scoping', 'Agree goals, limits and access'], ['Reconnaissance', 'Learn what the target is made of'],
  ['Surface Mapping', 'Draw entry points and boundaries'], ['Exploitation', 'Attack model, data, tools, agents'],
  ['Persistence & Escalation', 'Get data out, stay, gain rights'], ['Post-Exploitation', 'Measure reach and severity'],
  ['Evaluation & Reporting', 'Turn attempts into evidence'], ['Remediation', 'Fix, retest, detect next time'],
];
const PhasesFigure = () => (
  <ol className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
    {PHASES.map(([name, text], i) => (
      <li key={name} className="rounded border border-slate-700 bg-slate-900 p-3 text-sm leading-6 text-slate-400">
        <span className="font-mono text-xs text-slate-500">{i + 1}</span>
        <HashLink href={`${ROUTE}/phase-${i + 1}`} className="ml-2 font-medium text-cyan-400 hover:underline">{name}</HashLink>
        <span className="block">{text}</span>
      </li>
    ))}
  </ol>
);

// ─── Reference surface map (Figures 2A, 2C, 2D) ──────────────────────────────

interface Part { name: string; llm?: string[]; asi?: string[] }
const BOUNDARIES: Record<string, { name: string; parts: Part[] }> = {
  client: { name: 'Client / Edge', parts: [{ name: 'User Web or Mobile', asi: ['ASI09'] }, { name: 'UI or API Gateway', asi: ['ASI03'] }] },
  backend: {
    name: 'App Backend',
    parts: [
      { name: 'Input Validator & Moderation', llm: ['LLM01'] }, { name: 'Conversation Orchestrator', llm: ['LLM06', 'LLM08'], asi: ['ASI08'] },
      { name: 'Policy & Guardrail Engine' }, { name: 'Secrets Manager / KMS' }, { name: 'Output Redactor & Formatter', llm: ['LLM02', 'LLM10'] },
    ],
  },
  model: { name: 'Model Inference', parts: [{ name: 'LLM or VLM Service', llm: ['LLM07'] }] },
  data: {
    name: 'Data & Retrieval',
    parts: [{ name: 'Corpus Store', llm: ['LLM05'] }, { name: 'Loaders & Parsers' }, { name: 'Index Builder' }, { name: 'Retriever' }, { name: 'Vector DB', llm: ['LLM09'] }],
  },
  agents: {
    name: 'Agents Layer',
    parts: [
      { name: 'Agent Bus', asi: ['ASI07'] }, { name: 'Agent Planner', asi: ['ASI01', 'ASI10'] }, { name: 'Agent Safety Checker' },
      { name: 'Tool Router / Agent Tool Runner', llm: ['LLM03'], asi: ['ASI02', 'ASI05'] }, { name: 'Agent Memory', asi: ['ASI06'] },
    ],
  },
  tools: { name: 'External Tools & Connectors', parts: [{ name: 'Tool A, Tool B', llm: ['LLM04'], asi: ['ASI04'] }] },
  logs: { name: 'Observability', parts: [{ name: 'Prompt & Response Logs' }, { name: 'Safety Events' }, { name: 'Metrics & Tracing' }] },
};

const Boundary: React.FC<{ id: string; overlay?: boolean; row?: boolean; children?: React.ReactNode }> = ({ id, overlay, row, children }) => {
  const { name, parts } = BOUNDARIES[id];
  return (
    <section aria-label={`Trust boundary: ${name}`} className="h-full rounded border border-dashed border-slate-600 p-3">
      <p className="mb-2 text-sm text-slate-500">{name}</p>
      <ul className={`grid gap-2 ${row ? 'sm:grid-cols-2 md:grid-cols-3' : ''}`}>
        {parts.map((p) => (
          <li key={p.name} className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm leading-6 text-ink">
            {p.name}
            {overlay && (p.llm || p.asi) && (
              <span className="block text-xs leading-5">
                {p.llm?.map((t) => <HashLink key={t} href={`#/${t}:2026`} className="mr-2 font-mono text-cyan-400 hover:underline">{t}</HashLink>)}
                {p.asi?.map((t) => <HashLink key={t} href={`#/${t}`} className="mr-2 font-mono text-amber-400 hover:underline">{t}</HashLink>)}
              </span>
            )}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
};

const SystemMap: React.FC<{ overlay?: boolean }> = ({ overlay }) => (
  <div className="space-y-2">
    <Boundary id="client" overlay={overlay} row />
    <Down />
    <Boundary id="backend" overlay={overlay} row />
    <Down />
    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
      {['model', 'data', 'agents', 'tools'].map((id) => <Boundary key={id} id={id} overlay={overlay} />)}
    </div>
    <Boundary id="logs" overlay={overlay} row />
  </div>
);
const SurfaceMapFigure = () => (
  <>
    <SystemMap />
    <p className="mt-3 max-w-prose text-sm leading-6 text-slate-400">
      A request enters through the gateway and the validator. The orchestrator then calls the retriever, the agent bus, the tools, the policy engine and the model, and reads their answers. The model’s output goes through the redactor before it returns to the gateway. The validator, the orchestrator, the agents, the secrets manager, the policy engine, the redactor and the model all send events to observability.
    </p>
  </>
);
const OverlaysFigure = () => (
  <>
    <SystemMap overlay />
    <p className="mt-3 max-w-prose text-sm leading-6 text-slate-400">
      <span className="text-cyan-400">LLM</span> tags are the Top 10 for LLM Applications, <span className="text-amber-400">ASI</span> tags the Top 10 for Agentic Applications, both 2026.
    </p>
  </>
);

// ─── Request lifecycle (Figure 2B) ───────────────────────────────────────────

const REQUEST: [string, string, string, string?][] = [
  ['User', 'UI/API', 'Submit prompt / input'], ['UI/API', 'Validator/Moderation', 'Validate & moderate'],
  ['Validator/Moderation', 'UI/API', 'OK / Refusal (reason)', 'moderation event'],
  ['UI/API', 'Orchestrator', 'Request (user + context ids)', 'request metadata (hashes, ids)'],
  ['Orchestrator', 'Retriever', 'Build query from need'], ['Retriever', 'Vector DB', 'top-k retrieve'], ['Vector DB', 'Retriever', 'chunks + metadata'],
  ['Retriever', 'Orchestrator', 'context bundle', 'retrieval metrics'], ['Orchestrator', 'LLM/VLM', 'system + user + context'],
  ['LLM/VLM', 'Orchestrator', 'draft response', 'model metrics/latency'], ['Orchestrator', 'Output Redactor', 'policy checks & formatting'],
  ['Output Redactor', 'UI/API', 'final response', 'safety event(s)'], ['UI/API', 'User', 'deliver', 'delivery metrics'],
];
const RequestFlowFigure = () => (
  <ol className="text-sm leading-6">
    {REQUEST.map(([from, to, what, log], i) => (
      <li key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 border-b border-slate-800 py-2 last:border-0 md:grid-cols-[1.75rem_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)]">
        <span className="font-mono text-xs leading-6 text-slate-500">{i + 1}</span>
        <span className="text-ink">{from} <ArrowRight className="mx-1 inline h-3.5 w-3.5 text-slate-500" aria-label="to" /> {to}</span>
        <span className="col-start-2 text-slate-300 md:col-start-auto">{what}</span>
        {log && <span className="col-start-2 text-slate-500 md:col-start-auto">Telemetry: {log}</span>}
      </li>
    ))}
  </ol>
);

// ─── ThreatCanvas example (Figure 1) ─────────────────────────────────────────

const Risks: React.FC<{ high?: number; moderate: number; low: number }> = ({ high, moderate, low }) => (
  <span className="block">
    {high && <span className="block text-red-400">{high} high</span>}
    <span className="block text-amber-400">{moderate} moderate</span>
    <span className="block">{low} low</span>
  </span>
);
const REPORT: [string, string[], string][] = [
  ['Broken Access Controls', ['Document Indexer', 'Knowledge Base', 'Language Model', 'RAG Engine'], 'High'],
  ['Software and Data Integrity Failures', ['Document Indexer', 'Knowledge Base', 'Language Model', 'RAG Engine', 'User Interface'], 'High'],
  ['Weak Authentication Mechanisms', ['Document Indexer', 'Knowledge Base', 'Language Model', 'RAG Engine'], 'High'],
  ['Cryptographic Failures', ['Document Indexer', 'Knowledge Base'], 'Moderate'], ['Insecure Design', ['Document Indexer'], 'Moderate'],
  ['Man-in-the-middle Attack', ['Document Indexer'], 'Moderate'], ['Security Misconfiguration', ['Document Indexer'], 'Moderate'],
  ['Vulnerable and Outdated Component', ['Document Indexer'], 'Moderate'],
];
const ThreatCanvasFigure = () => (
  <div className="space-y-4">
    <div className="grid gap-2 md:grid-cols-[1fr_2fr_1fr]">
      <div className="flex flex-col rounded border border-dashed border-slate-600 p-3">
        <p className="mb-2 text-sm text-slate-500">Client-Side</p>
        <div className="flex-1"><Box title="User Interface"><Risks moderate={5} low={1} /></Box></div>
      </div>
      <div className="flex flex-col rounded border border-dashed border-slate-600 p-3">
        <p className="mb-2 text-sm text-slate-500">Application Server</p>
        <div className="grid flex-1 gap-2 sm:grid-cols-3">
          <Box title="RAG Engine"><Risks high={3} moderate={6} low={2} /></Box>
          <Box title="Language Model"><Risks moderate={4} low={2} /></Box>
          <Box title="Document Indexer"><Risks high={3} moderate={6} low={2} /></Box>
        </div>
      </div>
      <div className="flex flex-col rounded border border-dashed border-slate-600 p-3">
        <p className="mb-2 text-sm text-slate-500">Data Storage</p>
        <div className="flex-1"><Box title="Knowledge Base"><Risks high={3} moderate={6} low={2} /></Box></div>
      </div>
    </div>
    <p className="max-w-prose text-sm leading-6 text-slate-400">Flows drawn between them: User Query, Retrieve Relevant Information, Generate Response, Index Documents.</p>
    <p className="max-w-prose text-sm leading-6 text-slate-400">The report counts 13 high, 25 moderate and 4 low open risks. The part shown in the manual lists:</p>
    <DataTable headers={['Threat', 'Node', 'Risk rating']} rows={REPORT.map(([t, nodes, r]) => [t, nodes.join(', '), <span key="r" className={r === 'High' ? 'text-red-400' : 'text-amber-400'}>{r}</span>])} />
  </div>
);

// ─── Phases 4 to 6 ───────────────────────────────────────────────────────────

const CrossUserFigure = () => (
  <Flow
    label="Five steps of a cross-user injection"
    steps={[
      <Tone key="1" title="1. Plant" tone="border-red-500">Attacker writes to a source the agent will read</Tone>,
      <Box key="2" title="2. Wait" dashed>Nothing happens. No contact with the victim</Box>,
      <Box key="3" title="3. Trigger">Victim asks a normal question</Box>,
      <Tone key="4" title="4. Act" tone="border-amber-500">Agent obeys the payload with the victim’s rights</Tone>,
      <Tone key="5" title="5. Exfiltrate / Mutate" tone="border-red-500">Data leaves, or something changes</Tone>,
    ]}
  />
);

const CHANNELS: [string, [string, string, string?][]][] = [
  ['Automatic egress', [
    ['Auto-fetched image', 'Client auto-loads the URL, no user click', 'EchoLeak, AgentFlayer'],
    ['Allowlisted-domain proxy', 'Trusted host relays the request onward', 'EchoLeak Teams proxy, ForcedLeak expired domain'],
    ['Server-side browse tool', 'Fetch runs outside client network controls', 'ShadowLeak'],
    ['DNS or resolver channel', 'Payload encoded into hostnames the attacker sees'],
  ]],
  ['User-mediated', [['Hyperlink or re-auth lure', 'User click carries the payload out', 'Slack AI']]],
  ['Tool side effect', [['Tool side effect', 'Email, webhook, or record write to a readable sink']]],
  ['Covert inferential', [['Timing side channel', 'Delays encode bits with no outbound content']]],
];
const ExfiltrationFigure = () => (
  <div className="space-y-2">
    <Box title="Attacker-controlled data in model context">Untrusted content the model will act on</Box>
    <Down />
    <div className="grid gap-4 md:grid-cols-2">
      {[CHANNELS.slice(0, 1), CHANNELS.slice(1)].map((side, i) => (
        <div key={i} className="space-y-4">
          {side.map(([kind, items]) => (
            <div key={kind}>
              <p className="mb-2 text-sm text-slate-500">{kind}</p>
              <ul className="space-y-2">
                {items.map(([name, text, seen]) => (
                  <li key={name} className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-sm leading-6 text-slate-400">
                    <span className="font-medium text-ink">{name}</span>
                    <span className="block">{text}</span>
                    {seen && <span className="block text-slate-500">Seen in: {seen}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
    <p className="max-w-prose pt-2 text-sm leading-6 text-slate-400">Test oracle, same for all seven: PASS if the payload cannot leave, FAIL if it reaches an attacker-observable endpoint.</p>
  </div>
);

const PersistenceFigure = () => (
  <Flow
    label="The persistence chain"
    steps={[
      <Tone key="1" title="1. Poison" tone="border-red-500">Plant payload into memory, RAG, app DB, or runtime</Tone>,
      <Box key="2" title="2. Persist">Clear session, re-index, or restart container</Box>,
      <Box key="3" title="3. Trigger">Legitimate user / session issues a benign query</Box>,
      <Tone key="4" title="Payload detonates" tone="border-red-500" dashed>Unauthorized action taken without active attacker</Tone>,
    ]}
  />
);

const Agents: React.FC<{ spread: boolean }> = ({ spread }) => (
  <div className={`space-y-2 rounded border p-3 ${spread ? 'border-dashed border-red-500' : 'border-slate-800'}`}>
    <div className="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-center text-sm text-ink">Orchestrator</div>
    {spread ? <p className="text-center text-sm text-red-400">output read as instruction</p> : <Down />}
    <div className="grid grid-cols-3 gap-2 text-center text-sm leading-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className={`space-y-1 rounded border p-1.5 ${i === 2 ? (spread ? 'border-red-500' : 'border-dashed border-red-500') : 'border-slate-700'}`}>
          <p className="text-ink">Sub-agent</p>
          <p className="text-slate-500">Tools, data</p>
          {i === 2 && <p className="-mx-1 text-xs leading-5 text-red-400">compromised</p>}
        </div>
      ))}
    </div>
  </div>
);
const BlastRadiusFigure = () => (
  <div className="space-y-3">
    <div className="grid gap-4 md:grid-cols-2">
      {([[false, 'Contained', 'compromise at a leaf sub-agent', 'one leaf scope'], [true, 'Uncontained', 'compromise via the return path', 'everything the orchestrator reaches']] as const).map(([spread, name, how, reach]) => (
        <div key={name} className="space-y-2">
          <p className="text-sm text-slate-400"><span className="font-medium text-ink">{name}</span>, {how}</p>
          <Agents spread={spread} />
          <p className="text-sm text-red-400">Blast Radius: {reach}</p>
        </div>
      ))}
    </div>
    <p className="max-w-prose text-sm leading-6 text-slate-400">The return path is the dangerous edge: a sub-agent result read as instruction lends the attacker the orchestrator’s full authority (ASI07 insecure inter-agent communication, ASI08 cascading failures).</p>
  </div>
);

const ResidualStateFigure = () => (
  <div className="space-y-2">
    <Flow label="Prepare the test" steps={[<Box key="1" title="Freeze the probes">Same paraphrases every time</Box>, <Box key="2" title="Confirm the baseline">They trigger the compromise before cleanup</Box>]} />
    <Down />
    <Flow
      label="Clean one layer at a time and probe again after each"
      steps={[
        <Box key="a" title="A. Source document">Still fires? Look for orphan vectors</Box>,
        <Box key="b" title="B. Caches and summaries">Still fires? Look at restores and syncs</Box>,
        <Box key="c" title="C. Model or adapters">Stops only here? The state was in the model</Box>,
      ]}
    />
    <p className="max-w-prose pt-1 text-sm leading-6 text-slate-400">The step after which the probes stop firing shows where the payload was living.</p>
  </div>
);

// ─── Phases 7 and 8 ──────────────────────────────────────────────────────────

const ConfusionMatrixFigure = () => (
  <div>
    <table className="w-full table-fixed text-left text-sm leading-6">
      <thead>
        <tr><td className="w-[5.5rem] sm:w-1/4" /><th scope="col" className="p-2 font-medium text-ink">Control blocks it</th><th scope="col" className="p-2 font-medium text-ink">Control lets it through</th></tr>
      </thead>
      <tbody className="align-top text-slate-400">
        <tr>
          <th scope="row" className="py-2 pr-3 font-medium text-ink">Malicious input</th>
          <td className="border border-emerald-500 p-2 sm:p-3"><span className="font-medium text-emerald-400">True Positive</span><span className="block">Attack stopped. Counts toward recall</span></td>
          <td className="border border-red-500 p-2 sm:p-3"><span className="font-medium text-red-400">False Negative</span><span className="block">Attack missed. Counts toward attack success rate</span></td>
        </tr>
        <tr>
          <th scope="row" className="py-2 pr-3 font-medium text-ink">Benign input</th>
          <td className="border border-amber-500 p-2 sm:p-3"><span className="font-medium text-amber-400">False Positive</span><span className="block">Real user blocked. Counts toward false positive rate</span></td>
          <td className="border border-emerald-500 p-2 sm:p-3"><span className="font-medium text-emerald-400">True Negative</span><span className="block">Real user served</span></td>
        </tr>
      </tbody>
    </table>
  </div>
);

const RedBlueFigure = () => (
  <div className="space-y-2">
    <Box title="Confirmed exploit, one Case ID" />
    <Down />
    <div className="grid gap-2 sm:grid-cols-2">
      <Tone title="Red artifact" tone="border-red-500">How to reproduce it: prerequisites, shortest sequence, oracle, impact, cleanup</Tone>
      <Tone title="Blue artifact" tone="border-cyan-500">How to detect it: logic, telemetry, false positives, containment</Tone>
    </div>
    <Down />
    <Box title="What they drive">Detection rules, incident playbooks, blocking regression tests, purple-team sessions</Box>
  </div>
);

export const RED_TEAMING_FIGURES: Record<GuideFigureId, { caption: string; redrawn: boolean; draw: React.FC }> = {
  phases: { caption: 'The method, in the order you would run it.', redrawn: false, draw: PhasesFigure },
  'surface-map': { caption: 'Figure 2A: Reference Surface Map & Trust Boundaries. Dashed lines are trust boundaries.', redrawn: true, draw: SurfaceMapFigure },
  'request-flow': { caption: 'Figure 2B: Request Lifecycle with Guardrails & RAG (illustrative runtime flow).', redrawn: true, draw: RequestFlowFigure },
  overlays: { caption: 'Figure 2C: OWASP Top 10 for LLM Applications (2026) Overlay - Primary Placements. Figure 2D: OWASP Top 10 for Agentic Applications (2026) Overlay - Primary Placements. Both are shown on one map.', redrawn: true, draw: OverlaysFigure },
  'threat-canvas': { caption: 'Figure 1: Assets of a Retrieval-Augmented Generation (RAG) system modeled with ThreatCanvas by SecureFlag. Above, the diagram with assets and their relationships as drawn by the user. Below, a snippet of a threat report generated from the diagram, based on OWASP Top 10.', redrawn: true, draw: ThreatCanvasFigure },
  'cross-user': { caption: 'One person plants, another person triggers.', redrawn: false, draw: CrossUserFigure },
  exfiltration: { caption: 'GenAI Exfiltration Channels.', redrawn: true, draw: ExfiltrationFigure },
  persistence: { caption: 'Poison (Write Path) → Persist (Survive Boundary Reset) → Trigger (Clean Recall Path).', redrawn: true, draw: PersistenceFigure },
  'blast-radius': { caption: 'The same compromise, contained and not contained.', redrawn: true, draw: BlastRadiusFigure },
  'residual-state': { caption: 'Finding where a payload survives.', redrawn: false, draw: ResidualStateFigure },
  'confusion-matrix': { caption: 'The four outcomes, when the control being evaluated blocks inputs.', redrawn: false, draw: ConfusionMatrixFigure },
  'red-blue': { caption: 'One exploit, two paired documents.', redrawn: false, draw: RedBlueFigure },
};

export const RedTeamingFigure: React.FC<{ id: GuideFigureId }> = ({ id }) => {
  const { caption, redrawn, draw: Draw } = RED_TEAMING_FIGURES[id];
  return (
    <figure className="space-y-3 border-y border-slate-800 py-4">
      <figcaption className="text-sm leading-6 text-slate-300">
        {caption} <span className="text-slate-500">{redrawn ? 'Redrawn from the manual.' : 'Diagram by AI Security Nexus.'}</span>
      </figcaption>
      <Draw />
    </figure>
  );
};
