/**
 * Functional tests — the interactive labs of Securing Agentic Applications, rendered for real.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from '../helpers/load-ts.mjs';
import { visibleText, squash } from '../helpers/guides.mjs';

const m = await loadSource(`
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server.browser';
  import { SaaWidget, SAA_WIDGET_LABELS } from './components/securing-agentic/SaaWidgets';
  export * as d from './data/data_securing_agentic_apps';
  export const labels = SAA_WIDGET_LABELS;
  export const lab = (id, props = {}) => renderToStaticMarkup(React.createElement(SaaWidget, { id, onJumpToSection: () => {}, ...props }));
`);
const { d, lab } = m;
const has = (id, values, props) => {
  const text = squash(visibleText(lab(id, props)));
  for (const v of values) assert.ok(text.includes(squash(v)), `${id} does not show "${v.slice(0, 90)}"`);
};

test('Labs - everything visible at once is complete', () => {
  has('kc-explorer', d.SAA_KEY_COMPONENTS.map((k) => k.name));
  has('memory-matrix', d.SAA_MEMORY_SCOPES.flatMap((x) => [x.id, x.name, x.compromise]));
  has('threat-heatmap', d.SAA_THREATS.map((t) => t.name));
  has('architecture-patterns', d.SAA_ARCHITECTURE_PATTERNS.map((p) => p.name));
  has('control-plane', d.SAA_CONTROL_PLANE_INPUTS.flatMap((x) => [x.input, x.trust, x.path]));
  has('hooks', [...d.SAA_HOOKS.map((h) => h.id), ...d.SAA_HOOK_DISPOSITIONS.map((x) => x.description)]);
  has('circuit-breaker', [...d.SAA_CIRCUIT_BREAKER_TIERS.map((t) => t.id), ...d.SAA_CIRCUIT_BREAKER_SCHEMA.map((s) => s.text), ...d.SAA_CIRCUIT_BREAKER_EXAMPLES]);
  has('capability-matrix', d.SAA_CAPABILITIES.flatMap((c) => [c.name, c.capabilityClass, c.sensitiveData, c.untrustedInput, c.externalComms, c.requiredControls, c.escalationTrigger]));
  has('tool-lifecycle', [...d.SAA_TOOL_LIFECYCLE.onboard, ...d.SAA_TOOL_LIFECYCLE.run].flatMap((s) => [s.id, s.detail]));
  has('assurance-chain', d.SAA_ASSURANCE_CHAIN.flatMap((s) => [s.label, s.detail]));
  has('validation-gates', ['Context admission validation', 'Action execution validation', 'Schema conformance is not authorization']);
  has('guardrail-placement', ['API Gateway', 'LLM (model)', 'Agent (reasoning & tools)', 'Output (post-process)']);
  has('obo-chain', ['Orchestrator agent', 'RFC 8693']);
});

test('Labs - the starting answers are right', () => {
  has('effective-scope', ['Effective scope: 3 of 8', 'calendar:read, calendar:write, email:send']);
  has('rule-of-two', ['Within the Rule of Two: 2 of 3']);
  has('capability-matrix', ['Composed agent (1 capability)']);
  has('tool-lifecycle', ['Digest matches', d.SAA_TOOL_LIFECYCLE.match]);
});

test('Labs - a threat chosen in the guide opens on the map', () => {
  for (const t of d.SAA_THREATS) {
    const places = d.SAA_KEY_COMPONENTS.flatMap((k) => k.threats.filter((x) => x.id === t.id).map((x) => x.text));
    has('threat-heatmap', [t.summary, ...places], { focusThreat: t.id });
  }
});

test('Labs - buttons, links and colours follow the site rules', () => {
  for (const id of Object.keys(m.labels)) {
    const markup = lab(id);
    for (const [tag] of markup.matchAll(/<button [^>]*>/g)) assert.ok(tag.includes('type="button"'), `${id}: ${tag}`);
    assert.ok(!/#[0-9a-f]{6}|rgb\(|uppercase|gradient|violet|rose-|text-2xs/.test(markup), `${id} uses the old style`);
  }
});
