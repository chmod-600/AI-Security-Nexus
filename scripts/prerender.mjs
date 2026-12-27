#!/usr/bin/env node
/**
 * Second half of `npm run build`: writes each page of the site as complete HTML, so that search
 * engines and AI assistants, most of which do not run scripts, read the same text as people.
 * Also writes the sitemap, robots.txt, llms.txt, the redirects, the "not found" page and the headers for Cloudflare.
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadSource, rootDir } from '../tests/helpers/load-ts.mjs';

// A warning from React would be repeated on every page: stop at the first one
console.error = (...words) => { throw new Error(words.map(String).join(' ').slice(0, 600)); };

const dist = path.join(rootDir, 'dist');
const started = Date.now();
const site = await loadSource("export * from './server/render';");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.writeFileSync(path.join(dist, file), text);
};

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const HEAD = /<!-- page:[\s\S]*?<!-- \/page -->/;
const ROOT = /<div id="root">[\s\S]*?<\/div>\s*<\/div>|<div id="root">[\s\S]*<\/div>(?=\s*(?:<!--[\s\S]*?-->\s*)?<\/body>)/;
if (!HEAD.test(template) || !ROOT.test(template)) throw new Error('index.html has lost the marks the pages are built on');

// The parts of the program each page needs, asked for early
const manifestFile = path.join(dist, '.vite/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const VIEW_FILES = {
  start: 'StartView', tests: 'TestList', detail: 'TestDetail', 'threat-model': 'ThreatModelling', 'mitre-atlas': 'MitreAtlasView',
  'owasp-top10': 'OwaspTop10View', 'owasp-ml-top10': 'OwaspTop10View', 'owasp-agent-top10': 'AgenticTop10View', 'owasp-saif-top10': 'OwaspTop10View',
  'owasp-mcp-top10': 'OwaspTop10View', 'secure-mcp-guide': 'SecureMcpGuideView', 'genai-data-security': 'GenAiDataSecurityView',
  'data-security-best-practices': 'DataSecurityPracticesView', 'red-teaming-manual': 'RedTeamingManualView',
  'securing-agentic-apps': 'SecuringAgenticAppsView', 'audit-checklist': 'AuditChecklistView', tools: 'ToolsDirectoryView', incidents: 'IncidentsDirectoryView',
};
const filesOf = (key, found = new Set()) => {
  if (!key || found.has(key)) return found;
  found.add(key);
  manifest[key].imports?.forEach((k) => filesOf(k, found));
  return found;
};
const preloads = (view) => {
  if (!VIEW_FILES[view]) return '';
  const key = `src/components/${VIEW_FILES[view]}.tsx`;
  if (!manifest[key]) throw new Error(`${key} is not in the build`);
  return [...filesOf(key)].map((k) => manifest[k].file).filter((f) => f.endsWith('.js') && !template.includes(f))
    .map((f) => `<link rel="modulepreload" fetchpriority="low" crossorigin href="${site.BASE}assets/${path.basename(f)}">`).join('\n    ');
};

const compose = ({ head, body, view }) => template
  .replace(HEAD, () => head)
  .replace(ROOT, () => `<div id="root" data-drawn="true">${body}</div>`)
  .replace('</head>', () => `${preloads(view)}\n  </head>`);

const pages = site.sitePages();
const drawn = [];
for (const page of pages) {
  const result = await site.buildPage(page);
  const folder = new URL(result.url).pathname.slice(site.BASE.length);
  write(`${folder}index.html`, compose({ ...result, view: site.parseRef(page.ref).view }));
  drawn.push(result);
}
write('404.html', compose({ ...(await site.buildNotFound()), view: '' }));

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${drawn.map((d) => `  <url><loc>${xml(d.url)}</loc><lastmod>${site.CONTENT_DATE}</lastmod></url>`).join('\n')}
</urlset>
`);

// https://llmstxt.org: a map of the site in plain Markdown, for AI assistants
const line = (d) => `- [${d.heading}](${d.url}): ${d.page.description}`;
const kinds = [
  ['Risks (OWASP Top 10 lists and Google SAIF)', (d) => d.page.kind === 'risk'],
  ['Topics', (d) => d.page.ref.startsWith('#/topics')],
  ['Frameworks and lists', (d) => d.page.kind === 'list' && !d.page.ref.startsWith('#/topics') && !/^#\/AML/.test(d.page.ref)],
  ['Guides, page by page', (d) => d.page.kind === 'guide'],
  ['Lessons for beginners', (d) => d.page.kind === 'lesson'],
  ['Security tests', (d) => d.page.kind === 'test'],
  ['Working pages', (d) => d.page.kind === 'page'],
  ['Optional', (d) => ['technique', 'tool', 'incident'].includes(d.page.kind) || /^#\/AML/.test(d.page.ref)],
];
write('llms.txt', `# ${site.SITE_NAME}

> ${drawn[0].page.description}

An independent reference, not endorsed by OWASP, Google or MITRE. Framework texts are summarised or adapted, and every page links its original source: cite that source for what the framework says. Topics, diagrams, tests and beginners' lessons are written by ${site.SITE_NAME}. Contents reviewed on ${site.CONTENT_DATE}.

${kinds.map(([name, is]) => `## ${name}\n\n${drawn.filter(is).map(line).join('\n')}`).join('\n\n')}
`);

write('robots.txt', `User-agent: *
Allow: /

Sitemap: ${site.SITE_URL}sitemap.xml
`);

// The site was in this folder of thatsabyte.com for a few hours; the Worker still answers there.
// One rule for each folder, never `/ai-security-nexus/*`: there the rest of the address could be
// `/another-site.com`, and Cloudflare would send the visitor to that site.
const folders = fs.readdirSync(dist, { withFileTypes: true }).filter((f) => f.isDirectory() && f.name !== 'assets' && !f.name.startsWith('.')).map((f) => f.name).sort();
write('_redirects', `${[
  `/ai-security-nexus ${site.SITE_URL} 301`,
  `/ai-security-nexus/ ${site.SITE_URL} 301`,
  ...folders.flatMap((f) => [`/ai-security-nexus/${f} ${site.SITE_URL}${f}/ 301`, `/ai-security-nexus/${f}/* ${site.SITE_URL}${f}/:splat 301`]),
].join('\n')}\n`);

// The policy written in the pages by vite.config.ts, sent by the server too: it then counts from the first byte and for every file
const policy = /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(template)?.[1].replace(/&#39;/g, "'");
if (!policy?.includes("script-src 'self' 'sha256-") || /[&\n]/.test(policy)) throw new Error('The security policy of the pages was not found');

// Only the author's own site and thatsabyte.com may show this one in a frame (their projects windows). X-Frame-Options cannot
// name a site, so `frame-ancestors` does the job alone: never add the other header back, or widen this list.
write('_headers', `${site.BASE}*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: ${policy}; frame-ancestors 'self' https://gabrielemossino.com https://www.gabrielemossino.com https://thatsabyte.com https://www.thatsabyte.com

${site.BASE}assets/*
  Cache-Control: public, max-age=31536000, immutable

${site.BASE}llms.txt
  Content-Type: text/plain; charset=utf-8
`);

fs.rmSync(path.join(dist, '.vite'), { recursive: true });
fs.rmSync(path.join(dist, '.nojekyll'), { force: true });
console.log(`✔ ${drawn.length} pages written in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
