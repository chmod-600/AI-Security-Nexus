/** Reading progress, kept in the browser. Dependency-free so the sanitizer can be tested directly. */

export const progressKey = (route: string): string => `ai-nexus-${route}-read-v1`;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Deserialize stored read-progress against a strict whitelist of known section IDs.
 * Anything that is not an array of known, unique section-ID strings is discarded,
 * which also neutralizes prototype-poisoning payloads (`__proto__`, `constructor`).
 */
export const sanitizeReadProgress = (raw: unknown, validIds: ReadonlySet<string>): string[] => {
  if (!Array.isArray(raw)) return [];
  const out = new Set<string>();
  for (const v of raw.slice(0, 500)) {
    if (typeof v === 'string' && v.length <= 64 && !FORBIDDEN_KEYS.has(v) && validIds.has(v)) out.add(v);
  }
  return [...out];
};
