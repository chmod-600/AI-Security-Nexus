import React from 'react';
import { RealWorldIncident, SecurityTool } from '../types';
import { incidentRef, toolRef } from '../routing';
import { hasToolPage } from '../utils/catalogue';
import HashLink from './HashLink';
import { Severity } from './guide/parts';

/** A plain click opens the record over the list; any other way of following the link opens its page. */
const openHere = (open: () => void) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  open();
};

/** Tools and incidents look the same wherever they are listed; the full record opens in a dialog and has its own page. */
const TOOL_ROW = 'group flex h-full w-full flex-col items-stretch justify-start py-3 text-left';

export function ToolRows<T extends SecurityTool>({ tools, onOpen }: { tools: T[]; onOpen: (tool: T) => void }) {
  return (
    <ul className="grid gap-x-10 border-t border-slate-800 md:grid-cols-2">
      {tools.map((tool) => {
        const row = (
          <>
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium text-ink group-hover:text-cyan-400 group-hover:underline">{tool.name}</span>
              <span className="shrink-0 text-sm text-slate-500">{tool.cost}</span>
            </span>
            <span className="mt-0.5 block text-sm leading-6 text-slate-400">{tool.description}</span>
          </>
        );
        return (
          <li key={tool.name} className="content-auto border-b border-slate-800 [contain-intrinsic-size:auto_5.5rem]">
            {hasToolPage(tool.name)
              ? <HashLink href={toolRef(tool.name)} onClick={openHere(() => onOpen(tool))} className={TOOL_ROW}>{row}</HashLink>
              : <button type="button" onClick={() => onOpen(tool)} className={TOOL_ROW}>{row}</button>}
          </li>
        );
      })}
    </ul>
  );
}

export function IncidentRows<T extends RealWorldIncident>({ incidents, onOpen, victim }: { incidents: T[]; onOpen: (incident: T) => void; victim?: boolean }) {
  return (
    <ul className="border-t border-slate-800">
      {incidents.map((incident) => (
        <li key={incident.url + incident.title} className="content-auto border-b border-slate-800 [contain-intrinsic-size:auto_3.5rem]">
          <HashLink href={incidentRef(incident.title)} onClick={openHere(() => onOpen(incident))} className="group grid w-full grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-3 text-left sm:grid-cols-[3rem_minmax(0,1fr)_5rem]">
            <span className="text-sm tabular-nums text-slate-500">{incident.year}</span>
            <span>
              <span className="block text-ink group-hover:text-cyan-400 group-hover:underline">{incident.title}</span>
              {victim && incident.targetOrVictim && <span className="block text-sm leading-6 text-slate-500">{incident.targetOrVictim}</span>}
            </span>
            <span className="col-start-2 text-sm sm:col-start-auto sm:text-right">{incident.severity && <Severity level={incident.severity} />}</span>
          </HashLink>
        </li>
      ))}
    </ul>
  );
}
