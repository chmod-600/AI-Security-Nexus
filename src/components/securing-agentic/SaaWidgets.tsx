import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  SAA_ARCHITECTURE_PATTERNS, SAA_ASSURANCE_CHAIN, SAA_CAPABILITIES, SAA_CIRCUIT_BREAKER_EXAMPLES,
  SAA_CIRCUIT_BREAKER_SCHEMA, SAA_CIRCUIT_BREAKER_TIERS, SAA_CONTROL_PLANE_INPUTS, SAA_HOOK_CONTROL_MAP,
  SAA_HOOK_DISPOSITIONS, SAA_HOOKS, SAA_KEY_COMPONENTS, SAA_MEMORY_SCOPES, SAA_THREATS, SAA_TOOL_LIFECYCLE,
  SaaSubcomponent, SaaTrustLevel, SaaWidgetId,
} from '../../data/data_securing_agentic_apps';
import { hrefForId } from '../../navigation';
import HashLink from '../HashLink';
import { DataTable } from '../guide/parts';
import { Box, Choice, Choices, Code, Flow, Meter, Reset, Small, Term, Verdict } from './labParts';

export interface SaaWidgetProps {
  onJumpToSection?: (sectionId: string) => void;
  focusThreat?: string | null;
}

const threatOf = (id: string) => SAA_THREATS.find((t) => t.id === id);
const RelatedAsi: React.FC<{ asi?: string }> = ({ asi }) => (
  asi ? <HashLink href={hrefForId(asi)} className="text-sm text-cyan-400 hover:underline">Related: {asi}</HashLink> : null
);

// 1. Key components

const Subcomponent: React.FC<{ sc: SaaSubcomponent }> = ({ sc }) => (
  <Term name={<><Code>{sc.id}</Code>{sc.name}</>}>
    {sc.description}
    {sc.children && (
      <ul className="mt-2 space-y-2 border-l border-slate-800 pl-4">
        {sc.children.map((c) => (
          <li key={c.id}>
            {!c.id.includes('-') && <Code>{c.id}</Code>}
            <strong className="font-semibold text-ink">{c.name}:</strong> {c.description}
          </li>
        ))}
      </ul>
    )}
  </Term>
);

const KcExplorer: React.FC = () => {
  const [selected, setSelected] = useState('KC1');
  const kc = SAA_KEY_COMPONENTS.find((k) => k.id === selected) ?? SAA_KEY_COMPONENTS[0];
  return (
    <div className="space-y-6">
      <div role="group" aria-label="Key components" className="grid [&>button]:flex [&>button]:flex-col grid-cols-2 gap-2 md:grid-cols-3">
        {SAA_KEY_COMPONENTS.map((k) => (
          <Choice key={k.id} on={k === kc} onClick={() => setSelected(k.id)}>
            <span className="block font-mono text-xs text-slate-500">{k.id}</span>
            {k.name}
            <span className="block text-xs font-normal text-slate-500">{k.subcomponents.length} parts, {k.threats.length} threats</span>
          </Choice>
        ))}
      </div>
      <div className="space-y-6" aria-live="polite">
        <div>
          <h4 className="text-lg font-semibold text-ink"><Code>{kc.id}</Code>{kc.name}</h4>
          <p className="mt-2 max-w-prose leading-7 text-slate-300">{kc.definition}</p>
        </div>
        <div>
          <h5 className="mb-3 font-semibold text-ink">What it is made of</h5>
          <dl className="max-w-prose space-y-4">{kc.subcomponents.map((sc) => <Subcomponent key={sc.id} sc={sc} />)}</dl>
        </div>
        <div>
          <h5 className="font-semibold text-ink">What can go wrong <span className="font-normal text-slate-500">(2.2)</span></h5>
          <p className="mt-1 max-w-prose leading-7 text-slate-400">{kc.riskSummary}</p>
          <ul className="mt-3 border-t border-slate-800">
            {kc.threats.map((t) => (
              <li key={t.id} className="border-b border-slate-800 py-3 leading-7 text-slate-300">
                <p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-medium text-ink"><Code>{t.id}</Code>{threatOf(t.id)?.name}</span><RelatedAsi asi={threatOf(t.id)?.relatedAsi} /></p>
                {t.text}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h5 className="mb-3 font-semibold text-ink">When to cut the power <span className="font-normal text-slate-500">(circuit breaker, 3.3.8)</span></h5>
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            <Term name="Watch">{kc.breaker.detect}</Term>
            <Term name="Kill-switch actions">{kc.breaker.actions}</Term>
          </dl>
        </div>
      </div>
    </div>
  );
};

// 2. Memory scopes

const MemoryMatrix: React.FC = () => {
  const cols = ['Session', 'Cross-session', 'Cross-user'] as const;
  const rows = [['In agent', 'Single agent'], ['Cross-agent', 'Shared across agents']] as const;
  return (
    <div className="space-y-3">
      <div className="space-y-6">
        {rows.map(([sharing, name]) => (
          <section key={sharing} aria-label={name}>
            <h4 className="mb-2 font-semibold text-ink">{name}</h4>
            <ul className="grid gap-3 md:grid-cols-3">
              {cols.map((c) => {
                const m = SAA_MEMORY_SCOPES.find((x) => x.sharing === sharing && x.persistence === c);
                return m && (
                  <li key={c} className="flex flex-col gap-2 rounded border border-slate-700 bg-slate-900 p-3">
                    <Meter value={m.blastRadius} max={6} label={`Relative blast radius ${m.blastRadius} of 6`} tone={m.blastRadius >= 5 ? 'bg-red-500' : m.blastRadius >= 3 ? 'bg-amber-500' : 'bg-cyan-500'} />
                    <p className="text-sm text-slate-500">{c}</p>
                    <p className="font-medium leading-snug text-ink"><Code>{m.id}</Code>{m.name}</p>
                    <p className="text-sm leading-6 text-slate-300">{m.compromise}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <Small>The longer the bar, the further one compromise can spread. The bars are our visual reading of each definition, not a score from the guide.</Small>
    </div>
  );
};

// 3. Threats and components

const ThreatHeatmap: React.FC<SaaWidgetProps> = ({ focusThreat }) => {
  const [threat, setThreat] = useState<string | null>(focusThreat ?? null);
  const [kcSel, setKcSel] = useState<string | null>(null);
  const th = threat ? threatOf(threat) : undefined;
  const cellClass = (on: boolean) => (on ? 'font-semibold text-cyan-400' : 'text-slate-300 hover:text-cyan-400');
  return (
    <div className="space-y-4">
      <Small>Choose a threat or a component to read how they meet. The marks follow the lists in 2.2.1 to 2.2.6.</Small>
      <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Threats by component">
        <table className="w-full min-w-[32rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th scope="col" className="py-2 pr-3 text-left font-semibold text-ink">Threat</th>
              {SAA_KEY_COMPONENTS.map((k) => (
                <th key={k.id} scope="col" className="px-1 font-normal">
                  <button type="button" title={k.name} aria-pressed={kcSel === k.id} onClick={() => setKcSel(kcSel === k.id ? null : k.id)} className={`h-9 w-full font-mono ${cellClass(kcSel === k.id)}`}>{k.id}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SAA_THREATS.map((t) => (
              <tr key={t.id} className={`border-b border-slate-800 ${threat === t.id ? 'bg-slate-900' : ''}`}>
                <th scope="row" className="pr-3 text-left font-normal">
                  <button type="button" aria-pressed={threat === t.id} onClick={() => setThreat(threat === t.id ? null : t.id)} className={`min-h-[2.25rem] text-left ${cellClass(threat === t.id)}`}>
                    <span className="mr-2 inline-block w-8 font-mono text-slate-500">{t.id}</span>{t.name}
                  </button>
                </th>
                {SAA_KEY_COMPONENTS.map((k) => {
                  const hit = k.threats.some((x) => x.id === t.id);
                  return (
                    <td key={k.id} className={`text-center ${kcSel === k.id ? 'bg-slate-900' : ''}`}>
                      {hit && <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-500 align-middle" />}
                      <span className="sr-only">{hit ? `${t.id} affects ${k.id}` : `${t.id} not listed for ${k.id}`}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Small>{SAA_KEY_COMPONENTS.map((k) => `${k.id} ${k.name}`).join(', ')}.</Small>
      {(th || kcSel) && (
        <div aria-live="polite" className="max-w-prose space-y-3">
          {th && (
            <div>
              <p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-semibold text-ink"><Code>{th.id}</Code>{th.name}</span><RelatedAsi asi={th.relatedAsi} /></p>
              <p className="leading-7 text-slate-300">{th.summary}</p>
            </div>
          )}
          <dl className="space-y-3">
            {SAA_KEY_COMPONENTS.filter((k) => !kcSel || k.id === kcSel).flatMap((k) => k.threats.filter((t) => !threat || t.id === threat).map((t) => (
              <Term key={`${k.id}-${t.id}`} name={<><Code>{k.id}</Code>{threat ? k.name : `${t.id} ${threatOf(t.id)?.name}`}</>}>{t.text}</Term>
            )))}
          </dl>
        </div>
      )}
    </div>
  );
};

// 4. Architecture patterns

const FLOWS: Record<string, string[]> = {
  sequential: ['User input', 'Single LLM agent', 'Tool execution', 'Output'],
  reactive: ['Input', 'Reason', 'Act (tool)', 'Observe, then reason again'],
  knowledge: ['Query', 'Retrieve', 'Augment', 'Generate'],
};
const PEERS = [[30, 25], [170, 25], [30, 85], [170, 85], [100, 55]];

const Topology: React.FC<{ id: string }> = ({ id }) => {
  if (FLOWS[id]) return <Flow label="How a request moves" steps={FLOWS[id].map((s) => <Box key={s} title={s} />)} />;
  if (id === 'hierarchical') {
    return (
      <Flow label="How a request moves" stacked steps={[
        <Box title="User input" />,
        <Box title="Orchestrator agent" />,
        <ul className="grid grid-cols-3 gap-2">{['Calendar', 'Email', 'Drive'].map((s) => <li key={s}><Box title={`${s} sub-agent`} /></li>)}</ul>,
      ]} />
    );
  }
  return (
    <svg viewBox="0 0 200 110" className="h-auto w-full max-w-xs" role="img" aria-label="Peer agents fully connected in a mesh">
      {PEERS.flatMap(([x1, y1], i) => PEERS.slice(i + 1).map(([x2, y2], j) => <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-slate-600" />))}
      {PEERS.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="13" className="fill-slate-900 stroke-slate-500" />
          <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" className="fill-slate-200">P{i + 1}</text>
        </g>
      ))}
    </svg>
  );
};

const ArchitecturePatterns: React.FC = () => {
  const [sel, setSel] = useState('sequential');
  const [view, setView] = useState<'profile' | 'comprehensive'>('profile');
  const pat = SAA_ARCHITECTURE_PATTERNS.find((x) => x.id === sel) ?? SAA_ARCHITECTURE_PATTERNS[0];
  const rows: [string, string, keyof typeof pat.profile][] = [
    ['KC1', 'Brain', 'brain'], ['KC2', 'Control', 'control'], ['KC3', 'Reasoning', 'reasoning'],
    ['KC4', 'Memory', 'memory'], ['KC5', 'Tools', 'tools'], ['KC6', 'Environment', 'environment'],
  ];
  return (
    <div className="space-y-5">
      <Choices label="Pattern">
        {SAA_ARCHITECTURE_PATTERNS.map((x) => <Choice key={x.id} on={x === pat} onClick={() => setSel(x.id)}>{x.name}</Choice>)}
      </Choices>
      <Topology id={pat.id} />
      <p className="max-w-prose leading-7 text-slate-300">{pat.summary}</p>
      <dl className="max-w-prose space-y-3">
        {pat.trustModel && <Term name="Trust model">{pat.trustModel}</Term>}
        <Term name="Seen in">{pat.frameworks.join(', ')}</Term>
      </dl>
      <Choices label="Components, as described in">
        <Choice on={view === 'profile'} onClick={() => setView('profile')}>Section 2.3</Choice>
        <Choice on={view === 'comprehensive'} onClick={() => setView('comprehensive')}>Table in 2.5</Choice>
      </Choices>
      <DataTable headers={['Component', 'In this pattern']} rows={rows.map(([kc, label, key]) => [<><Code>{kc}</Code>{label}</>, pat[view][key]])} />
    </div>
  );
};

// 5. Control plane

const TRUST_TONE: Record<SaaTrustLevel, string> = { System: 'text-emerald-400', Vetted: 'text-emerald-400', User: 'text-amber-400', Untrusted: 'text-red-400' };

const ControlPlane: React.FC = () => (
  <div className="space-y-5">
    <DataTable
      headers={['What reaches the model', 'Trust', 'How it gets in']}
      rows={SAA_CONTROL_PLANE_INPUTS.map((i) => [i.input, <span className={`font-medium ${TRUST_TONE[i.trust]}`}>{i.trust}</span>, i.path])}
    />
    <Flow label="From input to action" steps={[
      <Box title="Labelled inputs">Each one carries its trust level.</Box>,
      <Box title="Model (KC1)">Roles and delimiters are provenance cues, not boundaries.</Box>,
      <div className="h-full rounded border border-emerald-500 bg-slate-900 p-3 text-sm leading-6 text-slate-400">
        <p className="font-medium text-ink">Deterministic policy &amp; authorization at the action sink</p>
        Receives the <em>proposed</em> action. Only authorized actions continue.
      </div>,
      <Box title="Outside systems" dashed />,
    ]} />
    <Small>System prompts and tool definitions are verified against approved hashes at session start and at checkpoints.</Small>
  </div>
);

// 6. Effective scope

const SCOPE_PERMS = ['calendar:read', 'calendar:write', 'email:read', 'email:send', 'drive:read', 'drive:share', 'drive:delete', 'payments:transfer'];
type ScopeSet = 'user' | 'agent' | 'intent' | 'consent';
const SCOPE_LABELS: Record<ScopeSet, string> = { user: 'User permission', agent: 'Agent capability', intent: 'Bound intent', consent: 'Consented scope' };
const INITIAL_SCOPES: Record<ScopeSet, string[]> = {
  user: ['calendar:read', 'calendar:write', 'email:read', 'email:send', 'drive:read', 'drive:share', 'drive:delete'],
  agent: ['calendar:read', 'calendar:write', 'email:read', 'email:send', 'drive:read', 'drive:share', 'payments:transfer'],
  intent: ['calendar:read', 'calendar:write', 'email:send'],
  consent: ['calendar:read', 'calendar:write', 'email:read', 'email:send'],
};

const EffectiveScope: React.FC = () => {
  const [sets, setSets] = useState<Record<ScopeSet, string[]>>(INITIAL_SCOPES);
  const [userPresent, setUserPresent] = useState(true);
  const active: ScopeSet[] = userPresent ? ['user', 'agent', 'intent', 'consent'] : ['user', 'agent', 'intent'];
  const toggle = (s: ScopeSet, p: string) =>
    setSets((prev) => ({ ...prev, [s]: prev[s].includes(p) ? prev[s].filter((x) => x !== p) : [...prev[s], p] }));
  const effective = SCOPE_PERMS.filter((p) => active.every((s) => sets[s].includes(p)));
  const ambient = SCOPE_PERMS.filter((p) => sets.user.includes(p) || sets.agent.includes(p));
  return (
    <div className="space-y-4">
      <p className="max-w-prose leading-7 text-slate-300">An example: a copilot is asked to “schedule a meeting and send the invite”. Change any cell and see what the agent may still do.</p>
      <Choices label="Who is there">
        <Choice on={userPresent} onClick={() => setUserPresent(true)}>User present (Auth Code + PKCE)</Choice>
        <Choice on={!userPresent} onClick={() => setUserPresent(false)}>No user (Client Credentials)</Choice>
        <Reset onClick={() => setSets(INITIAL_SCOPES)} />
      </Choices>
      <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Permissions and scopes">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-ink">
              <th scope="col" className="py-2 pr-2 text-left font-semibold">Permission</th>
              {active.map((s) => <th key={s} scope="col" className="px-2 font-semibold">{SCOPE_LABELS[s]}</th>)}
              <th scope="col" className="px-2 font-semibold">Result</th>
            </tr>
          </thead>
          <tbody>
            {SCOPE_PERMS.map((p) => (
              <tr key={p} className="border-b border-slate-800">
                <th scope="row" className="py-1.5 pr-2 text-left font-mono font-normal text-slate-300">{p}</th>
                {active.map((s) => {
                  const on = sets[s].includes(p);
                  return (
                    <td key={s} className="px-2 text-center">
                      <button type="button" aria-pressed={on} aria-label={`${SCOPE_LABELS[s]} includes ${p}`} onClick={() => toggle(s, p)} className={`inline-flex h-8 w-8 items-center justify-center rounded border ${on ? 'border-slate-500 bg-slate-900 text-ink' : 'border-slate-800 text-slate-500 hover:border-slate-500'}`}>
                        {on ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                    </td>
                  );
                })}
                <td className={`px-2 text-center font-medium ${effective.includes(p) ? 'text-emerald-400' : 'text-slate-500'}`}>{effective.includes(p) ? 'Allowed' : 'Denied'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl aria-live="polite" className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        <Term name={`Effective scope: ${effective.length} of ${SCOPE_PERMS.length}`}><span className="font-mono text-sm">{effective.length > 0 ? effective.join(', ') : 'Empty: nothing may run'}</span></Term>
        <Term name={`Ambient authority, what not to do: ${ambient.length} of ${SCOPE_PERMS.length}`}><span className="font-mono text-sm">{ambient.join(', ')}</span></Term>
      </dl>
    </div>
  );
};

// 7. Rule of Two

const LEGS = [
  { id: 'sensitive', label: 'Accesses private or sensitive data/systems' },
  { id: 'untrusted', label: 'Processes untrusted content' },
  { id: 'external', label: 'Communicates externally or changes state' },
] as const;
type LegId = typeof LEGS[number]['id'];
const PRESETS: { name: string; legs: LegId[]; note: string }[] = [
  { name: 'Coding / computer-use agent', legs: ['sensitive', 'untrusted', 'external'], note: 'A Lethal Trifecta by definition (5.5.1).' },
  { name: 'Inbox assistant that can send mail', legs: ['sensitive', 'untrusted', 'external'], note: 'Reads attacker-controllable email, holds private data, and can send.' },
  { name: 'Internal RAG Q&A without egress', legs: ['sensitive', 'untrusted'], note: 'Retrieved documents are untrusted; no external channel or state change.' },
  { name: 'Public web research summarizer', legs: ['untrusted', 'external'], note: 'No private data in reach.' },
];

const RuleOfTwo: React.FC = () => {
  const [legs, setLegs] = useState<LegId[]>(['sensitive', 'untrusted']);
  const [preset, setPreset] = useState<string | null>(null);
  const count = legs.length;
  const toggle = (id: LegId) => { setPreset(null); setLegs((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };
  return (
    <div className="space-y-5">
      <Choices label="Examples">
        {PRESETS.map((pr) => <Choice key={pr.name} on={preset === pr.name} onClick={() => { setPreset(pr.name); setLegs(pr.legs); }}>{pr.name}</Choice>)}
      </Choices>
      {preset && <Small>{PRESETS.find((p) => p.name === preset)?.note}</Small>}
      <fieldset>
        <legend className="mb-2 font-semibold text-ink">What can your agent do?</legend>
        <div className="border-t border-slate-800">
          {LEGS.map((l) => (
            <label key={l.id} className="flex cursor-pointer items-center gap-3 border-b border-slate-800 py-3 text-slate-300 hover:text-ink">
              <input type="checkbox" checked={legs.includes(l.id)} onChange={() => toggle(l.id)} className="h-4 w-4 shrink-0 accent-cyan-500" />{l.label}
            </label>
          ))}
        </div>
      </fieldset>
      {count === 3 ? (
        <Verdict good={false} title="Lethal Trifecta: 3 of 3">
          This agent can be manipulated into exfiltrating data. Default: remove one capability, or split the legs across independently authorized components with hard information-flow and egress boundaries. Any exception needs layered deterministic enforcement, tested information-flow/egress controls, documented residual-risk ownership, and HITL or monitoring only as a supporting control.
        </Verdict>
      ) : (
        <Verdict good title={`Within the Rule of Two: ${count} of 3`}>
          {count === 2
            ? 'Acceptable composition, but every newly acquired capability must be re-checked: adding the third leg at runtime would create the trifecta.'
            : 'Low composition risk. Still apply the per-capability controls from Section 5.'}
        </Verdict>
      )}
    </div>
  );
};

// 8. Two validation gates

const Gate: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <div className="h-full rounded border border-cyan-500 bg-slate-900 p-3 text-sm leading-6 text-slate-400">
    <p className="text-xs text-cyan-400">Gate {n}</p>
    <p className="font-medium text-ink">{title}</p>
    {children}
  </div>
);

const ValidationGates: React.FC = () => (
  <div className="space-y-5">
    <Flow label="From untrusted content to the outside world" stacked steps={[
      <Box title="Untrusted content" dashed>User input, web pages, RAG results, tool/API outputs, MCP tool descriptions, agent messages, non-text media</Box>,
      <Gate n={1} title="Context admission validation">Before content enters the model context</Gate>,
      <Box title="Model context (KC1)" />,
      <Gate n={2} title="Action execution validation">Before anything affects the world</Gate>,
      <Box title="Outside world" dashed>API calls, code execution, DB writes, email/send, file writes, browser actions, OS commands</Box>,
    ]} />
    <Small>Tool/API outputs and other results return as untrusted content, back through gate 1.</Small>
    <dl className="max-w-prose space-y-4">
      <Term name="Gate 1: context admission">Keeps instruction-like or malicious content from being admitted as trusted instruction. Fragmented multi-layer payloads evade content filters, so schema enforcement and runtime isolation come before content sanitization. Media goes through the same trust policy: OCR or speech-to-text output is still untrusted.</Term>
      <Term name="Gate 2: action execution">Confirms the action is authorized, in scope, and matches the agent’s declared intent before it executes. Parse once into a canonical typed structure, then authorize every operation against actor, intent, target, resource, and current policy. Schema conformance is not authorization.</Term>
    </dl>
  </div>
);

// 9. Guardrail placement

const GUARDRAILS = [
  { name: 'API Gateway (input layer)', what: 'Deterministic controls on inputs and access: only valid, authorized, safe queries come in.', visibility: 1, note: 'Network-based: may lack the session history needed to catch multi-turn prompt injection.' },
  { name: 'LLM (model)', what: 'Model alignment and behavior rules: system prompt & policies, fine-tuning / RLHF.', visibility: 2, note: 'Probabilistic: a best-effort layer.' },
  { name: 'Agent (reasoning & tools)', what: 'Orchestration and tool-use guardrails: tool permissions, step-wise validation, memory controls.', visibility: 3, note: 'In the application/agent code space: full visibility and context.' },
  { name: 'Output (post-process)', what: 'Final output filtering and correction: safe for the user, correct, compliant, and on-objective.', visibility: 3, note: 'In the application code space; sees the full response.' },
];

const GuardrailPlacement: React.FC = () => (
  <div className="space-y-4">
    <Flow label="Guardrails along the request path" stacked steps={GUARDRAILS.map((g) => (
      <div className="grid gap-x-6 gap-y-2 rounded border border-slate-700 bg-slate-900 p-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
        <div className="text-sm leading-6 text-slate-300">
          <p className="font-medium text-ink">{g.name}</p>
          {g.what} <span className="text-slate-500">{g.note}</span>
        </div>
        <div>
          <p className="mb-1.5 text-xs text-slate-500">Sees of the session: {['', 'little', 'part', 'all'][g.visibility]}</p>
          <Meter value={g.visibility} max={3} label={`Session visibility ${g.visibility} of 3`} />
        </div>
      </div>
    ))} />
    <Small>In a multi-agent workflow, weight placement by each agent’s influence on the output: in a sequential architecture the last agent influences it most.</Small>
  </div>
);

// 10. Hooks

const HookExplorer: React.FC = () => {
  const [disp, setDisp] = useState('ALL');
  const [sel, setSel] = useState('toolCallRequest');
  const [failure, setFailure] = useState(false);
  const isAudit = (d: string) => d.startsWith('Audit');
  const matches = (h: typeof SAA_HOOKS[number]) => disp === 'ALL' || h.dispositions.some((d) => (disp === 'Audit' ? isAudit(d) : d === disp));
  const hook = SAA_HOOKS.find((h) => h.id === sel) ?? SAA_HOOKS[0];
  const related = SAA_HOOK_CONTROL_MAP.filter((m) => hook.id.split(' / ').some((part) => m.hooks.includes(part)));
  const safe = hook.dispositions.includes('Escalate') ? 'Deny or Escalate' : hook.dispositions.includes('Deny') ? 'Deny' : 'halt and alert (audit-only hook must not silently pass)';
  return (
    <div className="space-y-6">
      <Choices label="Can answer with">
        {['ALL', 'Allow', 'Deny', 'Modify', 'Escalate', 'Defer', 'Audit'].map((d) => <Choice key={d} on={disp === d} onClick={() => setDisp(d)}>{d === 'ALL' ? `All ${SAA_HOOKS.length} hooks` : d}</Choice>)}
      </Choices>
      <div className="space-y-4">
        {(['Session', 'Turn', 'Inner'] as const).map((scope) => {
          const hooks = SAA_HOOKS.filter((h) => h.scope === scope && matches(h));
          return (
            <section key={scope} aria-label={`${scope} hooks`} className="grid gap-2 sm:grid-cols-[7rem_minmax(0,1fr)]">
              <h4 className="font-semibold text-ink sm:pt-1.5">{scope}{scope === 'Inner' && <span className="block text-xs font-normal text-slate-500">Not strictly in order</span>}</h4>
              <div className="flex flex-wrap gap-2">
                {hooks.map((h) => (
                  <Choice key={h.id} on={h === hook} onClick={() => setSel(h.id)}>
                    <span className="font-mono">{h.id}</span>
                    {h.priority && <span className="ml-2 text-xs font-normal text-slate-500">{h.priority === 'first' ? 'wire first' : 'wire next'}</span>}
                    {h.dispositions.every(isAudit) && <span className="ml-2 text-xs font-normal text-slate-500">audit only</span>}
                  </Choice>
                ))}
                {hooks.length === 0 && <p className="py-1.5 text-sm text-slate-500">None</p>}
              </div>
            </section>
          );
        })}
      </div>
      <div aria-live="polite" className="space-y-3 border-t border-slate-800 pt-5">
        <h4 className="break-words font-mono text-lg font-semibold text-ink">{hook.id}</h4>
        <p className="max-w-prose leading-7 text-slate-300">{hook.controls}</p>
        <dl className="max-w-prose space-y-3">
          <Term name="Runs in">{hook.scope} scope{hook.priority ? `. ${hook.priority === 'first' ? 'Wire this first, it is available almost everywhere' : 'Wire this next'}.` : ''}</Term>
          <Term name="Can answer">{hook.dispositions.join(', ')}</Term>
          {related.map((r) => <Term key={r.control} name={<>{r.control} <span className="font-normal text-slate-500">({r.ref})</span></>}>{r.hooks}</Term>)}
        </dl>
        <Choice on={failure} onClick={() => setFailure(!failure)}>What if the hook times out?</Choice>
        {failure && (
          <Verdict good={false} title={`Fail closed: ${safe}`}>
            The hook cannot decide, so it must never Allow by default. A hook that fails open can be bypassed by anyone able to make it fail.
          </Verdict>
        )}
      </div>
      <div className="border-t border-slate-800 pt-5">
        <h4 className="mb-3 font-semibold text-ink">What the answers mean</h4>
        <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">{SAA_HOOK_DISPOSITIONS.map((d) => <Term key={d.id} name={d.id}>{d.description}</Term>)}</dl>
      </div>
    </div>
  );
};

// 11. Circuit breaker

const TIER_TONE = ['bg-cyan-500', 'bg-amber-500', 'bg-orange-500', 'bg-red-500'];

const CircuitBreaker: React.FC = () => {
  const [tier, setTier] = useState(0);
  const [kc, setKc] = useState('KC5');
  const comp = SAA_KEY_COMPONENTS.find((k) => k.id === kc) ?? SAA_KEY_COMPONENTS[0];
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Choices label="Response">
          {SAA_CIRCUIT_BREAKER_TIERS.map((t, i) => <Choice key={t.id} on={tier === i} onClick={() => setTier(i)}>{i + 1}. {t.id}</Choice>)}
        </Choices>
        <Meter value={tier + 1} max={SAA_CIRCUIT_BREAKER_TIERS.length} label={`Step ${tier + 1} of ${SAA_CIRCUIT_BREAKER_TIERS.length}`} tone={TIER_TONE[tier]} />
        <div aria-live="polite" className="max-w-prose leading-7 text-slate-300">
          <p>{SAA_CIRCUIT_BREAKER_TIERS[tier].description}</p>
          {tier === 3 && <p className="mt-2">Capture the incident snapshot (frozen context window + tamper-evident provenance chain) before kill or rollback.</p>}
        </div>
      </div>
      <div className="border-t border-slate-800 pt-5">
        <h4 className="mb-3 font-semibold text-ink">What a breaker needs</h4>
        <dl className="max-w-prose space-y-4">{SAA_CIRCUIT_BREAKER_SCHEMA.map((s) => <Term key={s.id} name={s.id}>{s.text}</Term>)}</dl>
      </div>
      <div className="space-y-4 border-t border-slate-800 pt-5">
        <h4 className="font-semibold text-ink">For each component</h4>
        <Choices label="Component">{SAA_KEY_COMPONENTS.map((k) => <Choice key={k.id} on={k === comp} onClick={() => setKc(k.id)}><span className="font-mono">{k.id}</span></Choice>)}</Choices>
        <p aria-live="polite" className="font-medium text-ink">{comp.name}</p>
        <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
          <Term name="Detection space">{comp.breaker.detect}</Term>
          <Term name="Kill-switch actions">{comp.breaker.actions}</Term>
        </dl>
      </div>
      <details className="border-t border-slate-800 pt-5">
        <summary className="cursor-pointer font-semibold text-ink hover:text-cyan-400">Worked trigger examples ({SAA_CIRCUIT_BREAKER_EXAMPLES.length})</summary>
        <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 leading-7 text-slate-300 marker:text-slate-500">
          {SAA_CIRCUIT_BREAKER_EXAMPLES.map((e) => <li key={e} className="pl-1">{e}</li>)}
        </ul>
      </details>
    </div>
  );
};

// 12. Capability matrix

const legTone = (v: string) => (/^(yes|often)/i.test(v) ? 'text-red-400' : /^(possibly|via|bounded)/i.test(v) ? 'text-amber-400' : 'text-slate-300');

const CapabilityMatrix: React.FC<SaaWidgetProps> = ({ onJumpToSection }) => {
  const [held, setHeld] = useState<string[]>(['CAP-DB']);
  const [boundedCounts, setBoundedCounts] = useState(true);
  const toggle = (id: string) => setHeld((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));
  const caps = SAA_CAPABILITIES.filter((c) => held.includes(c.id));
  const legs: [string, boolean][] = [
    ['Sensitive data', caps.some((c) => c.legs.sensitive)],
    ['Untrusted input', caps.some((c) => c.legs.untrusted)],
    ['External / state change', caps.some((c) => (boundedCounts ? c.legs.external || c.externalComms === 'Bounded' : c.externalComms === 'Yes'))],
  ];
  const count = legs.filter(([, on]) => on).length;
  return (
    <div className="space-y-5">
      <p className="max-w-prose leading-7 text-slate-300">Tick what your agent can do. The result below shows how the capabilities add up.</p>
      <ul className="border-t border-slate-800">
        {SAA_CAPABILITIES.map((c) => (
          <li key={c.id} className="space-y-3 border-b border-slate-800 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <label className="flex cursor-pointer items-center gap-3 font-semibold text-ink">
                <input type="checkbox" checked={held.includes(c.id)} onChange={() => toggle(c.id)} className="h-4 w-4 shrink-0 accent-cyan-500" />
                <span>{c.name} <span className="ml-1 font-mono text-sm font-normal text-slate-500">{c.kc}</span></span>
              </label>
              {onJumpToSection && <button type="button" onClick={() => onJumpToSection(c.sectionId)} className="text-sm text-cyan-400 hover:underline">Controls in {c.sectionId.replace('SAA-', '')}</button>}
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm leading-6 md:grid-cols-4">
              <div><dt className="text-slate-500">Class</dt><dd className="text-slate-300">{c.capabilityClass}</dd></div>
              <div><dt className="text-slate-500">Sensitive data?</dt><dd className={`font-medium ${legTone(c.sensitiveData)}`}>{c.sensitiveData}</dd></div>
              <div><dt className="text-slate-500">Untrusted input?</dt><dd className={`font-medium ${legTone(c.untrustedInput)}`}>{c.untrustedInput}</dd></div>
              <div><dt className="text-slate-500">External / state change?</dt><dd className={`font-medium ${legTone(c.externalComms)}`}>{c.externalComms}</dd></div>
              <div className="col-span-2"><dt className="text-slate-500">Required controls</dt><dd className="text-slate-300">{c.requiredControls}</dd></div>
              <div className="col-span-2"><dt className="text-slate-500">Escalation trigger</dt><dd className="text-slate-300">{c.escalationTrigger}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
      <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-300">
        <input type="checkbox" checked={boundedCounts} onChange={() => setBoundedCounts(!boundedCounts)} className="h-4 w-4 shrink-0 accent-cyan-500" />Count bounded egress as external
      </label>
      <Verdict good={count < 3} title={`Composed agent (${held.length} ${held.length === 1 ? 'capability' : 'capabilities'}): ${count} of 3 trifecta legs`}>
        <ul className="flex flex-wrap gap-x-6">
          {legs.map(([name, on]) => <li key={name}>{name}: <span className="font-medium text-ink">{on ? 'yes' : 'no'}</span></li>)}
        </ul>
        <p>{count === 3
          ? 'The combination covers all three legs: add sandboxing, HITL, runtime monitoring, or architectural separation, or remove a leg (2.7.3).'
          : 'Below the trifecta. Re-run this check whenever the agent acquires a capability dynamically.'}</p>
      </Verdict>
    </div>
  );
};

// 13. On-Behalf-Of delegation

const HOPS = [
  { name: 'User', width: 'w-full', ttl: '' },
  { name: 'Orchestrator agent', width: 'w-[70%]', ttl: '15 min' },
  { name: 'Sub-agent', width: 'w-[45%]', ttl: '5 min' },
  { name: 'Sub-agent (next hop)', width: 'w-1/4', ttl: '2 min' },
];

const OboChain: React.FC = () => {
  const [revokedAt, setRevokedAt] = useState<number | null>(null);
  const [depthLimit, setDepthLimit] = useState(3);
  return (
    <div className="space-y-4">
      <p className="max-w-prose leading-7 text-slate-300">A signed, immutable, intent-locked task descriptor travels unchanged down the chain. The rights shrink at every hop.</p>
      <Choices label="Depth limit">
        {[1, 2, 3].map((d) => <Choice key={d} on={depthLimit === d} onClick={() => setDepthLimit(d)}>{d}</Choice>)}
        {revokedAt !== null && <Reset onClick={() => setRevokedAt(null)}>Undo the revocation</Reset>}
      </Choices>
      <ol aria-live="polite" className="border-t border-slate-800">
        {HOPS.map((h, i) => {
          const refused = i > depthLimit;
          const revoked = !refused && revokedAt !== null && i >= revokedAt;
          const dead = refused || revoked;
          return (
            <li key={h.name} className="space-y-2 border-b border-slate-800 py-3">
              <div className="flex min-h-[2rem] items-center justify-between gap-4">
                <p className={dead ? 'text-slate-500' : 'text-ink'}>
                  <span className="font-medium">{h.name}</span>
                  <span className={`ml-3 text-sm ${dead ? 'text-red-400' : 'text-slate-500'}`}>
                    {i === 0 ? 'full user permission' : refused ? 'exchange refused: depth limit' : revoked ? 'revoked (cascade)' : `token narrower than its parent, lives ${h.ttl}`}
                  </span>
                </p>
                {i > 0 && !dead && <button type="button" aria-label={`Revoke ${h.name}`} onClick={() => setRevokedAt(i)} className="h-8 shrink-0 rounded border border-slate-600 px-3 text-sm text-ink hover:border-red-500">Revoke</button>}
              </div>
              <div aria-hidden="true" className="h-2 bg-slate-800"><div className={`h-full ${h.width} ${dead ? 'bg-slate-700' : 'bg-cyan-500'}`} /></div>
            </li>
          );
        })}
      </ol>
      <Small>Each hop performs its own OAuth 2.0 Token Exchange (RFC 8693) and receives a short-lived, task-bound, audience-bound token that is a proper subset of its parent. Revoking a hop cascades downstream. Bar widths and TTLs are illustrative.</Small>
    </div>
  );
};

// 14. Tool lifecycle

const ToolLifecycle: React.FC = () => {
  const [changed, setChanged] = useState(false);
  const [ttlExpired, setTtlExpired] = useState(false);
  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 font-semibold text-ink">Once, before the tool is used</h4>
        <Flow label="Onboarding steps" stacked steps={SAA_TOOL_LIFECYCLE.onboard.map((s, i) => <Box key={s.id} title={`${i + 1}. ${s.id}`}>{s.detail}</Box>)} />
      </div>
      <div className="space-y-4">
        <h4 className="font-semibold text-ink">Every session, while it runs</h4>
        <Flow label="Checks at run time" steps={SAA_TOOL_LIFECYCLE.run.map((s) => <Box key={s.id} title={s.id}>{s.detail}</Box>)} />
        <Choices label="Try">
          <Choice on={changed} onClick={() => setChanged(!changed)}>Live definition changed since approval</Choice>
          <Choice on={ttlExpired} onClick={() => setTtlExpired(!ttlExpired)}>Approval TTL expired</Choice>
        </Choices>
        <Verdict good={!changed} title={changed ? 'Digest mismatch' : 'Digest matches'}>
          <p>{changed ? SAA_TOOL_LIFECYCLE.mismatch : SAA_TOOL_LIFECYCLE.match}</p>
          {ttlExpired && <p>TTL expired: automatic re-validation first, never silent re-approval.</p>}
        </Verdict>
      </div>
    </div>
  );
};

// 15. Assurance chain

const AssuranceChain: React.FC = () => (
  <div className="space-y-4">
    <Flow label="Assurance chain" stacked steps={SAA_ASSURANCE_CHAIN.map((s, i) => <Box key={s.id} title={`${i + 1}. ${s.label}`}>{s.detail}</Box>)} />
    <Small>A regression trigger loops back to the design scope: partial replay of the affected design checks, red-team scenarios, and behavioral cases. An undocumented decision to skip revalidation is itself an assurance gap.</Small>
  </div>
);

export const SAA_WIDGET_LABELS: Record<SaaWidgetId, string> = {
  'kc-explorer': 'Key component explorer',
  'memory-matrix': 'Memory scopes',
  'threat-heatmap': 'Threats by component',
  'architecture-patterns': 'Compare architecture patterns',
  'control-plane': 'Control plane and trust',
  'effective-scope': 'Effective scope calculator',
  'rule-of-two': 'Rule of Two checker',
  'validation-gates': 'Two validation gates',
  'guardrail-placement': 'Guardrail placement',
  'hooks': 'Hook explorer',
  'circuit-breaker': 'Circuit breaker designer',
  'capability-matrix': 'Capability composition',
  'obo-chain': 'On-Behalf-Of delegation chain',
  'tool-lifecycle': 'Tool lifecycle and rug-pull check',
  'assurance-chain': 'Assurance chain',
};

export const SaaWidget: React.FC<SaaWidgetProps & { id: SaaWidgetId }> = ({ id, ...props }) => {
  switch (id) {
    case 'kc-explorer': return <KcExplorer />;
    case 'memory-matrix': return <MemoryMatrix />;
    case 'threat-heatmap': return <ThreatHeatmap key={props.focusThreat ?? 'none'} {...props} />;
    case 'architecture-patterns': return <ArchitecturePatterns />;
    case 'control-plane': return <ControlPlane />;
    case 'effective-scope': return <EffectiveScope />;
    case 'rule-of-two': return <RuleOfTwo />;
    case 'validation-gates': return <ValidationGates />;
    case 'guardrail-placement': return <GuardrailPlacement />;
    case 'hooks': return <HookExplorer />;
    case 'circuit-breaker': return <CircuitBreaker />;
    case 'capability-matrix': return <CapabilityMatrix {...props} />;
    case 'obo-chain': return <OboChain />;
    case 'tool-lifecycle': return <ToolLifecycle />;
    case 'assurance-chain': return <AssuranceChain />;
  }
};
