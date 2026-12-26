import React from 'react';
import {
  AppWindow, Banknote, Bot, BrainCircuit, ClipboardList, Cloud, Crosshair, Database, DatabaseZap, DoorOpen, FileSearch, Fingerprint, FlaskConical, Grid3x3,
  LucideIcon, MessageSquare, MessageSquareWarning, Network, Package, PlugZap, Puzzle, ScanSearch, ShieldCheck, TerminalSquare, UserX, Workflow,
} from 'lucide-react';
import { TOPICS } from '../data/data_topics';
import { FRAMEWORKS } from '../data/frameworks';
import { GUIDES } from '../data/guides';
import { planHref, START_CHOICES, StartChoiceId } from '../data/start_choices';
import HashLink from './HashLink';
import { ReadingRing } from './ReadingProgress';

const TOPIC_ICONS: Record<string, LucideIcon> = {
  'prompt-injection': MessageSquareWarning,
  'data-leakage': DoorOpen,
  'agents-and-tools': Bot,
  'identity-and-access': Fingerprint,
  'supply-chain': Package,
  'poisoning-and-backdoors': FlaskConical,
  'rag-and-memory': Database,
  'output-and-code-execution': TerminalSquare,
  'evasion-and-model-theft': Crosshair,
  'availability-and-cost': Banknote,
  'governance-and-monitoring': ClipboardList,
  'misinformation-and-trust': UserX,
};

const FRAMEWORK_ICONS: Record<string, LucideIcon> = {
  llm: BrainCircuit, asi: Bot, ast: Puzzle, mcp: PlugZap, ml: Workflow, dsgai: Database, saif: Cloud, atlas: Grid3x3,
};

const GUIDE_ICONS: Record<string, LucideIcon> = {
  '#/securing-agentic-apps': Network, '#/secure-mcp-guide': ShieldCheck, '#/red-teaming-manual': ScanSearch,
  '#/data-security-best-practices': DatabaseZap,
};

const SYSTEM_ICONS: Record<StartChoiceId, LucideIcon> = {
  chatbot: MessageSquare, rag: FileSearch, agent: Bot, mcp: PlugZap, model: Workflow, use: AppWindow,
};

const TILE = 'group flex h-full rounded border border-slate-800 bg-slate-900 p-4 hover:border-cyan-500';
const TileIcon: React.FC<{ icon?: LucideIcon }> = ({ icon: Icon }) =>
  Icon ? <Icon className="tile-icon h-6 w-6 shrink-0 text-cyan-400" strokeWidth={1.6} aria-hidden="true" /> : null;

/** "What are you working with?": each choice opens a short reading plan. */
export const SystemPicker: React.FC<{ brief?: boolean }> = ({ brief }) => (
  <ul className={brief ? 'grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3' : 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'}>
    {START_CHOICES.map((s) => (
      <li key={s.id}>
        <HashLink href={planHref(s.id)} className={brief ? 'group flex items-center gap-3 py-2.5' : `${TILE} items-start gap-3`}>
          <TileIcon icon={SYSTEM_ICONS[s.id]} />
          <span className="min-w-0">
            <span className="block font-medium leading-snug text-ink group-hover:text-cyan-400">{s.title}</span>
            {!brief && <span className="mt-1 block text-sm leading-6 text-slate-400">{s.hint}</span>}
          </span>
        </HashLink>
      </li>
    ))}
  </ul>
);

/** brief: name only, for pages where people choose and move on. */
export const TopicList: React.FC<{ brief?: boolean }> = ({ brief }) => (
  <ul className={brief ? 'grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4' : 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'}>
    {TOPICS.map((topic) => (
      <li key={topic.id}>
        <HashLink href={`#/topics/${topic.id}`} className={`${TILE} flex-col ${brief ? 'min-h-[7rem] justify-between gap-3' : 'gap-3'}`}>
          <TileIcon icon={TOPIC_ICONS[topic.id]} />
          <span>
            <span className="block font-medium leading-snug text-ink group-hover:text-cyan-400">{topic.title}</span>
            {!brief && <span className="mt-1.5 block text-sm leading-6 text-slate-400">{topic.summary}</span>}
          </span>
        </HashLink>
      </li>
    ))}
  </ul>
);

export const FrameworkList: React.FC<{ brief?: boolean }> = ({ brief }) => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {FRAMEWORKS.map((f) => (
      <li key={f.id}>
        <HashLink href={f.href} className={`${TILE} relative gap-3 ${brief ? 'items-start' : 'flex-col'}`}>
          <TileIcon icon={FRAMEWORK_ICONS[f.id]} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm text-slate-500">{f.publisher}</span>
            <span className="font-medium leading-snug text-ink group-hover:text-cyan-400">{f.title}</span>
            {!brief && <span className="mt-1.5 text-sm leading-6 text-slate-400">{f.covers}</span>}
            <span className="mt-1.5 text-sm text-slate-500">{f.size}{!brief && `, ${f.edition}`}</span>
          </span>
          {/* The only list here that is read page by page, like a guide */}
          {f.id === 'dsgai' && <ReadingRing route="genai-data-security" className={brief ? '-mr-1 -mt-1' : 'absolute right-3 top-3'} />}
        </HashLink>
      </li>
    ))}
  </ul>
);

export const GuideList: React.FC<{ brief?: boolean }> = ({ brief }) => (
  <ul className="grid gap-3 md:grid-cols-3">
    {GUIDES.map((g) => (
      <li key={g.href}>
        <HashLink href={g.href} className={`${TILE} flex-col gap-3`}>
          <span className="flex items-start justify-between">
            <TileIcon icon={GUIDE_ICONS[g.href]} />
            <ReadingRing route={g.href.slice(2)} className="-mr-1 -mt-1" />
          </span>
          <span>
            <span className="block text-lg font-medium leading-snug text-ink group-hover:text-cyan-400">{g.title}</span>
            <span className="mt-0.5 block text-sm text-slate-500">OWASP, {g.edition}</span>
            {!brief && <span className="mt-2 block text-sm leading-6 text-slate-400">{g.useWhen}</span>}
          </span>
        </HashLink>
      </li>
    ))}
  </ul>
);
