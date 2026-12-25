import React from 'react';
import { incidentRef } from '../routing';
import { RealWorldIncident } from '../types';
import Dialog from './Dialog';
import HashLink from './HashLink';
import { IncidentRecord } from './IncidentRecord';
import RiskChips from './RiskChips';
import { ExtLink } from './guide/parts';

interface IncidentDetailModalProps {
  incident: RealWorldIncident | null;
  onClose: () => void;
  onNavigateToOwasp?: (threatId: string) => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({ incident, onClose, onNavigateToOwasp }) => {
  if (!incident) return null;
  return (
    <Dialog
      titleId="incident-modal-title"
      title={incident.title}
      kicker={incident.year}
      onClose={onClose}
      footer={(
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
          {incident.url && <ExtLink href={incident.url}>Read the source</ExtLink>}
          <HashLink href={incidentRef(incident.title)} onClick={onClose} className="text-cyan-400 hover:underline">Open as a page</HashLink>
        </div>
      )}
    >
      <IncidentRecord incident={incident} heading="h3" />
      {incident.mappedThreats && incident.mappedThreats.length > 0 && (
        <RiskChips title="Related risks" ids={incident.mappedThreats} onSelect={onNavigateToOwasp && ((id) => { onClose(); onNavigateToOwasp(id); })} />
      )}
    </Dialog>
  );
};

export default IncidentDetailModal;
