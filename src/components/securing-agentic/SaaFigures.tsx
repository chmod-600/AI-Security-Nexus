import React from 'react';
import { ArrowDown, ArrowRight, ShieldCheck, X } from 'lucide-react';
import HashLink from '../HashLink';
import { SaaFigureId } from '../../data/data_securing_agentic_apps';
import { Box, Flow } from './labParts';

/** Still diagrams of the Securing Agentic Applications guide. All drawn by this site from the text next to them. */

const sectionHref = (n: string) => `#/securing-agentic-apps/SAA-${n}`;
const SectionLinks: React.FC<{ items: [string, string][] }> = ({ items }) => (
  <ul className="mt-1 space-y-0.5">
    {items.map(([n, label]) => (
      <li key={n}><HashLink href={sectionHref(n)} className="text-cyan-400 hover:underline">{n} {label}</HashLink></li>
    ))}
  </ul>
);

const LifecycleFigure = () => (
  <Flow
    label="The three phases of this chapter"
    steps={[
      <Box key="d" title="Design and develop">
        Decide limits before code exists.
        <SectionLinks items={[['3.1.1', 'Threat model'], ['3.1.2', 'System prompt'], ['3.1.3', 'Secure coding'], ['3.1.4', 'Moderation'], ['3.1.5', 'Human approval'], ['3.1.6', 'Memory'], ['3.1.7', 'Validation'], ['3.1.8', 'Identity and access']]} />
      </Box>,
      <Box key="b" title="Build and deploy">
        Check and isolate what you ship.
        <SectionLinks items={[['3.2.1', 'Code scanning'], ['3.2.2', 'Dependencies'], ['3.2.3', 'Sandboxing'], ['3.2.4', 'Configuration'], ['3.2.5', 'Fuzzing and pen tests']]} />
      </Box>,
      <Box key="o" title="Operate">
        Watch, block and respond while it runs.
        <SectionLinks items={[['3.3.1', 'Monitoring'], ['3.3.2', 'Guardrails'], ['3.3.3', 'Logging'], ['3.3.4', 'Runtime scanning'], ['3.3.5', 'Incident response'], ['3.3.6', 'Bot identity'], ['3.3.7', 'Hooks'], ['3.3.8', 'Circuit breakers']]} />
      </Box>,
    ]}
  />
);

const COMPONENTS: [string, string][] = [['KC1', 'Models'], ['KC2', 'Orchestration'], ['KC3', 'Reasoning'], ['KC4', 'Memory'], ['KC5', 'Tools'], ['KC6', 'Environment']];
const CONCERNS: [string, string, string][] = [
  ['2.7.1', 'Agent control plane', 'Which inputs may steer the agent, and how far each is trusted'],
  ['2.7.2', 'Identity and delegation', 'Who the agent acts for, and with how much authority'],
  ['2.7.3', 'Capability composition', 'What its permissions add up to when combined'],
];
const CrossCuttingFigure = () => (
  <div className="space-y-2">
    {CONCERNS.map(([n, name, text]) => (
      <div key={n} className="rounded border border-cyan-500 px-3 py-2 text-sm leading-6 text-slate-400">
        <HashLink href={sectionHref(n)} className="font-medium text-cyan-400 hover:underline">{n} {name}</HashLink>
        <span className="block sm:ml-2 sm:inline">{text}</span>
      </div>
    ))}
    <ul aria-label="Key components they all cut across" className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3 md:grid-cols-6">
      {COMPONENTS.map(([id, name]) => (
        <li key={id} className="rounded border border-slate-700 bg-slate-900 p-2 text-center text-sm leading-5 text-slate-400">
          <span className="block font-mono text-xs text-ink">{id}</span>{name}
        </li>
      ))}
    </ul>
  </div>
);

const SUB_AGENTS: [string, string][] = [['Calendar agent', 'Calendar API'], ['Email agent', 'Email API'], ['Slack agent', 'Slack API'], ['Drive agent', 'Storage API']];
const CopilotFigure = () => (
  <div className="space-y-2 text-sm leading-6 text-slate-400">
    <Box title="User">Sends one request, gets one answer.</Box>
    <ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />
    <Box title="Orchestrator agent">Breaks the request into sub-tasks (KC3.1), routes each to an agent, joins the answers.</Box>
    <p className="rounded border border-dashed border-slate-600 px-3 py-2">
      <span className="font-medium text-ink">Shared session memory (KC4.2)</span> The agents talk to each other through it, so what one writes the others read.
    </p>
    <ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {SUB_AGENTS.map(([agent, api]) => (
        <li key={agent} className="flex flex-col gap-2">
          <Box title={agent} />
          <span className="flex items-center justify-center gap-1 text-amber-400"><ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />T2, T6, T9</span>
          <Box title={api} dashed>KC6.1.1</Box>
        </li>
      ))}
    </ul>
    <p>The three threats below act where the model fills in the parameters of an API call.</p>
  </div>
);

const TokenVaultFigure = () => (
  <Flow
    label="Token vault pattern"
    steps={[
      <Box key="a" title="1. Agent">Proves its identity and says which task it is doing. Stores no credentials.</Box>,
      <Box key="v" title="2. Token vault">Checks both, then issues a token limited in scope and time.</Box>,
      <Box key="s" title="3. Other trust domain">For example GitHub or a calendar. Accepts the token until it expires.</Box>,
    ]}
  />
);

const ISOLATION: { name: string; layers: string[]; shared: string }[] = [
  { name: 'Container', layers: ['Agent code'], shared: 'Host kernel, shared with every other container' },
  { name: 'gVisor container', layers: ['Agent code', 'User-space kernel that handles system calls'], shared: 'Host kernel, reached through far fewer calls' },
  { name: 'VM or microVM', layers: ['Agent code', 'Its own guest kernel'], shared: 'Hypervisor and host kernel' },
];
const IsolationFigure = () => (
  <ul className="grid gap-4 md:grid-cols-3">
    {ISOLATION.map((o) => (
      <li key={o.name} className="flex flex-col gap-1 text-sm leading-6">
        <p className="font-medium text-ink">{o.name}</p>
        {o.layers.map((l) => <p key={l} className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-slate-300">{l}</p>)}
        <p className="mt-auto rounded border border-amber-500 px-3 py-2 text-slate-300">{o.shared}</p>
      </li>
    ))}
  </ul>
);

const CredentialFigure = () => (
  <Flow
    label="Checking a verifiable credential"
    steps={[
      <Box key="i" title="1. Issuer">Signs a credential that states what the agent is allowed or able to do.</Box>,
      <Box key="h" title="2. Agent">Presents the credential and proves that it controls its own DID.</Box>,
      <Box key="v" title="3. Other agent">Checks signature, issuer, freshness and revocation.</Box>,
      <Box key="p" title="4. Its own policy">Still decides whether this action on this resource is allowed.</Box>,
    ]}
  />
);

const GatewayFigure = () => (
  <div className="space-y-3">
    <Flow
      label="A tool call through the gateway"
      steps={[
        <Box key="a" title="Agent">Asks for a tool call with parameters.</Box>,
        <Box key="g" title="API or agent gateway">
          <ol className="list-decimal pl-5">
            <li>Who is calling?</li><li>May it use this tool with these parameters?</li><li>Is it within its rate limit?</li><li>Write it to the log.</li>
          </ol>
        </Box>,
        <Box key="t" title="Tool, API or MCP server">Receives only calls that passed.</Box>,
      ]}
    />
    <p className="flex items-start gap-2 text-sm leading-6 text-slate-400"><X className="mt-1 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />No direct path from agent to tool: a call that goes around the gateway is neither checked nor logged.</p>
  </div>
);

const CamelFigure = () => (
  <div className="space-y-2 text-sm leading-6">
    <div className="grid gap-x-4 gap-y-4 md:grid-cols-2">
      <Flow
        stacked
        label="Trusted side"
        steps={[<Box key="p" title="Trusted user prompt">What the user asked for</Box>, <Box key="l" title="Privileged LLM">Writes the plan: which steps, in which order. Never sees untrusted data.</Box>]}
      />
      <Flow
        stacked
        label="Untrusted side"
        steps={[<Box key="d" title="Untrusted data" dashed>Emails, web pages, documents</Box>, <Box key="q" title="Quarantined LLM" dashed>Reads the data and extracts values. Has no tools.</Box>]}
      />
    </div>
    <ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />
    <div className="flex items-start gap-3 rounded border border-emerald-500 p-3 text-slate-400">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
      <p><span className="font-medium text-ink">Interpreter</span> Runs the plan, remembers where each value came from, and applies the security policy before every tool call.</p>
    </div>
    <ArrowDown className="mx-auto h-4 w-4 text-slate-500" aria-hidden="true" />
    <Box title="Tools">An instruction hidden in the data can change a value, but not the plan.</Box>
  </div>
);

const Plane: React.FC<{ name: string; carries: string; checks: string; strong?: boolean }> = ({ name, carries, checks, strong }) => (
  <div className={`grid gap-1 rounded border p-3 text-sm leading-6 text-slate-400 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-4 ${strong ? 'border-cyan-500' : 'border-dashed border-slate-600'}`}>
    <p className="font-medium text-ink">{name}</p>
    <div><p>{carries}</p><p className="text-slate-300">{checks}</p></div>
  </div>
);
const PlanesFigure = () => (
  <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
    <div className="md:w-36"><Box title="Agent A" /></div>
    <ArrowDown className="h-4 w-4 shrink-0 self-center text-slate-500 md:hidden" aria-hidden="true" />
    <ArrowRight className="hidden h-4 w-4 shrink-0 self-center text-slate-500 md:block" aria-hidden="true" />
    <div className="flex-1 space-y-2">
      <Plane strong name="Control channel" carries="Task assignments, commands" checks="Stronger authentication, authorization and integrity checks" />
      <Plane name="Data channel" carries="Shared information, possibly untrusted" checks="Never treated as a command" />
    </div>
    <ArrowDown className="h-4 w-4 shrink-0 self-center text-slate-500 md:hidden" aria-hidden="true" />
    <ArrowRight className="hidden h-4 w-4 shrink-0 self-center text-slate-500 md:block" aria-hidden="true" />
    <div className="md:w-36"><Box title="Agent B" /></div>
  </div>
);

export const SAA_FIGURES: Record<SaaFigureId, { caption: string; Figure: React.FC }> = {
  copilot: { caption: 'The copilot of this case study, and where its threats act.', Figure: CopilotFigure },
  'cross-cutting': { caption: 'Three concerns that belong to no single component: each cuts across all six.', Figure: CrossCuttingFigure },
  lifecycle: { caption: 'What this chapter covers in each phase.', Figure: LifecycleFigure },
  'token-vault': { caption: 'The token vault pattern: the agent borrows access and never keeps it.', Figure: TokenVaultFigure },
  isolation: { caption: 'What stands between the agent and the host. The outlined layer is the last one before the host itself.', Figure: IsolationFigure },
  'credential-check': { caption: 'A valid credential proves a claim. It does not authorize the action.', Figure: CredentialFigure },
  gateway: { caption: 'Every tool call passes the same four checks.', Figure: GatewayFigure },
  camel: { caption: 'How the CaMeL design keeps untrusted data away from decisions.', Figure: CamelFigure },
  planes: { caption: 'Commands and information travel on separate channels.', Figure: PlanesFigure },
};

export const SaaFigure: React.FC<{ id: SaaFigureId }> = ({ id }) => {
  const { caption, Figure } = SAA_FIGURES[id];
  return (
    <figure className="space-y-3 border-y border-slate-800 py-4">
      <figcaption className="text-sm leading-6 text-slate-300">{caption} <span className="text-slate-500">Diagram by AI Security Nexus.</span></figcaption>
      <Figure />
    </figure>
  );
};
