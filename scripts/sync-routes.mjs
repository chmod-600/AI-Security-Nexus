#!/usr/bin/env node
/**
 * Writes src/routes.generated.ts, the table of public addresses, from the data of the site.
 * An id keeps the address it already has, even if its title changes: published links never break.
 * Usage: node scripts/sync-routes.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadSource, rootDir } from '../tests/helpers/load-ts.mjs';

const file = path.join(rootDir, 'src/routes.generated.ts');
const { rows, table } = await loadSource(`
  import { routeRows } from './server/catalogue';
  import { ROUTE_TABLE } from './routes.generated';
  export const rows = routeRows();
  export const table = ROUTE_TABLE;
`);

const kept = new Map(table.flatMap(([view, base, pages]) =>
  pages.trim().split('\n').filter(Boolean).map((line) => {
    const [slug, ids] = line.split('=');
    return [`${view} ${base} ${ids.split(/[ ;]/)[0]}`, slug];
  })));

const groups = new Map();
for (const { view, base, slug, ...ids } of rows) {
  // A few former ids contain a space, which separates ids in the table
  const [tops, inside] = [ids.tops, ids.inside].map((list) => list.map((id) => id.replaceAll(' ', '%20')));
  const key = `${view} ${base}`;
  if (!groups.has(key)) groups.set(key, { view, base, lines: [], slugs: new Set() });
  const group = groups.get(key);
  const final = kept.get(`${view} ${base} ${tops[0]}`) ?? slug;
  if (!final || group.slugs.has(final)) throw new Error(`Two pages share the address ${base}/${final}`);
  const odd = [...tops, ...inside].filter((id) => /[\s=;`$\\]/.test(id));
  if (odd.length) throw new Error(`"${odd.join(`", "`)}": an id of ${base}/${final} has a character the table uses`);
  group.slugs.add(final);
  group.lines.push(`${final}=${tops.join(' ')}${inside.length ? `;${inside.join(' ')}` : ''}`);
}

const out = `/**
 * Public addresses of the pages. Written by scripts/sync-routes.mjs: run \`npm run routes:sync\`, do not edit.
 * Each line is \`slug=id other-ids;ids-inside-the-page old-id>id\`.
 */
import type { AppView } from './navigation';

export const ROUTE_TABLE: readonly (readonly [view: AppView, base: string, pages: string])[] = [
${[...groups.values()].map((g) => `  ['${g.view}', '${g.base}', \`\n${g.lines.join('\n')}\n\`],`).join('\n')}
];
`;

if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8') !== out) {
    console.error('✖ The table of addresses is out of date. Run `npm run routes:sync`.');
    process.exit(1);
  }
  console.log(`✔ ${rows.length} addresses are up to date.`);
} else {
  fs.writeFileSync(file, out);
  console.log(`✔ ${rows.length} addresses written.`);
}
