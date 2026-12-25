import React, { useMemo, useState } from 'react';
import { GlobalDomain, SecurityTool } from '../types';
import {
  HOSTINGS, Hosting, PRICES, PURPOSES, Price, Purpose, catalogueTools, matchesPrice, matchesPurpose, toolMatches,
} from '../utils/catalogue';
import { ToolPage } from './RecordPage';
import { ToolRows } from './CatalogueLists';
import { FilterRow, NoResults, PageHead, SearchBox, Select } from './Filters';

const ToolsDirectoryView: React.FC<{ globalDomain: GlobalDomain; onSelectTool: (tool: SecurityTool) => void }> = ({ globalDomain, onSelectTool }) => {
  const [query, setQuery] = useState('');
  const [purpose, setPurpose] = useState<Purpose>('all');
  const [hosting, setHosting] = useState<Hosting>('all');
  const [price, setPrice] = useState<Price>('all');

  const tools = useMemo(() => catalogueTools(globalDomain), [globalDomain]);
  const shown = tools.filter((t) =>
    matchesPurpose(t, purpose) && matchesPrice(t, price) && (hosting === 'all' || t.type === hosting) && toolMatches(t, query));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <PageHead title="Security tools">Scanners, guardrails and testing kits. Open one to see what it does, how to install it and which risks it covers.</PageHead>
      <FilterRow count={shown.length === tools.length ? `${tools.length} tools` : `${shown.length} of ${tools.length} tools`}>
        <SearchBox label="Search tools" placeholder="Search tools, for example garak or guardrail" value={query} onChange={setQuery} />
        <Select label="Purpose" value={purpose} options={PURPOSES} onChange={setPurpose} />
        <Select label="Hosting" value={hosting} options={HOSTINGS} onChange={setHosting} />
        <Select label="Price" value={price} options={PRICES} onChange={setPrice} />
      </FilterRow>
      <div className="mt-6">
        {shown.length > 0
          ? <ToolRows tools={shown} onOpen={onSelectTool} />
          : <NoResults onClear={() => { setQuery(''); setPurpose('all'); setHosting('all'); setPrice('all'); }} />}
      </div>
    </div>
  );
};

/** The list, or one tool. */
const ToolsView: React.FC<{ slug?: string | null; globalDomain: GlobalDomain; onSelectTool: (tool: SecurityTool) => void }> = ({ slug, ...rest }) =>
  (slug ? <ToolPage slug={slug} /> : <ToolsDirectoryView {...rest} />);

export default ToolsView;
