import React from 'react';
import { getEnrichedTool } from '../data/tool_details_catalog';
import { toolRef } from '../routing';
import { SecurityTool } from '../types';
import { hasToolPage } from '../utils/catalogue';
import Dialog from './Dialog';
import HashLink from './HashLink';
import RiskChips from './RiskChips';
import { ToolRecord } from './ToolRecord';
import { ExtLink } from './guide/parts';

export interface ToolDetailModalProps {
  tool: (SecurityTool & { mappedThreats?: string[] }) | null;
  onClose: () => void;
  onNavigateToOwasp?: (threatId: string) => void;
}

export const ToolDetailModal: React.FC<ToolDetailModalProps> = ({ tool, onClose, onNavigateToOwasp }) => {
  if (!tool) return null;
  return (
    <Dialog
      titleId="tool-modal-title"
      title={tool.name}
      kicker={getEnrichedTool(tool).authorOrMaintainer}
      onClose={onClose}
      footer={(
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
          <ExtLink href={tool.url}>Website and documentation</ExtLink>
          {hasToolPage(tool.name) && <HashLink href={toolRef(tool.name)} onClick={onClose} className="text-cyan-400 hover:underline">Open as a page</HashLink>}
        </div>
      )}
    >
      <ToolRecord tool={tool} heading="h3" />
      {tool.mappedThreats && tool.mappedThreats.length > 0 && (
        <RiskChips title="Risks it helps with" ids={tool.mappedThreats} onSelect={onNavigateToOwasp && ((id) => { onClose(); onNavigateToOwasp(id); })} />
      )}
    </Dialog>
  );
};
export default ToolDetailModal;
