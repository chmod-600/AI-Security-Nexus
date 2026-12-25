import { loadSource } from './load-ts.mjs';

/** The real guide views, their data and a server renderer, bundled once per test file. */
export const loadGuides = () => loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import GuideReader from './components/guide/GuideReader';
  import { GUIDE as mcp, sanitizeChecklist } from './components/SecureMcpGuideView';
  import { GUIDE as dataSecurity, normalizeRiskId, filterRisks } from './components/GenAiDataSecurityView';
  import { GUIDE as bestPractices } from './components/DataSecurityPracticesView';
  import { GUIDE as redTeaming } from './components/RedTeamingManualView';
  import { buildGuide } from './components/SecuringAgenticAppsView';
  export * as model from './components/guide/model';
  export * as metrics from './components/guide/metrics';
  export * as tools from './components/guide/RedTeamingTools';
  export * as parts from './components/guide/parts';
  export * as progress from './components/guide/readProgress';
  export * as mcpData from './data/data_secure_mcp_guide';
  export * as mcpMore from './data/data_secure_mcp_additions';
  export { SECURE_MCP_FIGURES as mcpFigures } from './components/guide/SecureMcpFigures';
  export * as redData from './data/data_red_teaming_manual';
  export * as redText from './data/data_red_teaming_manual_text';
  export { guideBlockText } from './data/guide_blocks';
  export { RED_TEAMING_SECTION_FIGURES as redPictures } from './data/guide_figures_red_teaming';
  export { SECURING_AGENTIC_SECTION_FIGURES as saaPictures } from './data/guide_figures_securing_agentic';
  export { BEST_PRACTICES_SECTION_PICTURES as bpPictures, DATA_SECURITY_SECTION_PICTURES as dsPictures } from './data/guide_figures_data_security';
  export { figurePlace } from './components/figures/FiguredBlocks';
  export { RED_TEAMING_FIGURES as redFigures } from './components/guide/RedTeamingFigures';
  export * as dsData from './data/data_genai_data_security';
  export * as dsText from './data/data_genai_data_security_text';
  export { DATA_SECURITY_FIGURES as dsFigures } from './components/guide/DataSecurityFigures';
  export * as bpData from './data/data_best_practices';
  export { BEST_PRACTICES_FIGURES as bpFigures, neighbours } from './components/guide/BestPracticesFigures';
  export { BEST_PRACTICES_SECTIONS_1 } from './data/data_best_practices_part1';
  export { BEST_PRACTICES_SECTIONS_2, BEST_PRACTICES_PATTERNS_2 } from './data/data_best_practices_part2';
  export { BEST_PRACTICES_SECTIONS_3, BEST_PRACTICES_PATTERNS_3 } from './data/data_best_practices_part3';
  export { BEST_PRACTICES_SECTIONS_4, BEST_PRACTICES_PATTERNS_4 } from './data/data_best_practices_part4';
  export { ATTACK_PATHS as attackPaths } from './data/data_attack_paths';
  export * as saaData from './data/data_securing_agentic_apps';
  export { SAA_WIDGET_LABELS as labLabels } from './components/securing-agentic/SaaWidgets';
  export { SAA_FIGURES as figures } from './components/securing-agentic/SaaFigures';
  export { sanitizeChecklist, normalizeRiskId, filterRisks };
  export const guides = { saa: buildGuide(null, () => {}), mcp, redTeaming, dataSecurity, bestPractices };
  export const render = (guide, targetId) => renderToStaticMarkup(React.createElement(GuideReader, { guide, targetId }));
`);

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };
/** Visible text of a piece of markup, spacing collapsed so words can be compared. */
export const visibleText = (html) => html
  .replace(/<[^>]+>/g, ' ')
  .replace(/&(?:amp|lt|gt|quot|#x27);/g, (e) => ENTITIES[e]);
export const squash = (s) => s.replace(/[\s•]+/g, '');
