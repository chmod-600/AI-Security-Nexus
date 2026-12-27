/**
 * Build tests: the pages as visitors, search engines and AI assistants receive them.
 * They read the real output of `npm run build`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { loadSource, rootDir } from '../helpers/load-ts.mjs';

const dist = path.join(rootDir, 'dist');
if (!fs.existsSync(path.join(dist, 'sitemap.xml'))) execSync('npm run build', { cwd: rootDir, stdio: 'pipe' });

const { SITE_ORIGIN, BASE, SITE_URL, sitePages, hrefOf, headingOf } = await loadSource(`
  export * from './site';
  export { sitePages, hrefOf, headingOf } from './server/render';
`);
const expected = sitePages();
const files = fs.readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('index.html'));
const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const read = (html, pattern) => decode(pattern.exec(html)?.[1] ?? '');
const pages = new Map(files.map((file) => {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  return [`${BASE}${file.replace(/index\.html$/, '')}`, {
    html,
    title: read(html, /<title>([^<]*)<\/title>/),
    description: read(html, /<meta name="description" content="([^"]*)"/),
    canonical: read(html, /<link rel="canonical" href="([^"]*)"/),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))),
    links: [...html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)].map((m) => decode(m[1])),
  }];
}));
const failures = (check) => [...pages].flatMap(([url, page]) => { const problem = check(page, url); return problem ? [`${url}: ${problem}`] : []; });
const none = (list, message) => assert.deepEqual(list.slice(0, 15), [], `${message} (${list.length})`);

test('Pages - every page of the site is published once, at the address its links use', () => {
  assert.ok(expected.length > 1000, `${expected.length} pages`);
  const addresses = expected.map((p) => hrefOf(p.ref));
  assert.equal(new Set(addresses).size, addresses.length, 'two pages share an address');
  assert.deepEqual([...pages.keys()].sort(), addresses.sort());
});

test('Pages - the full text is in the HTML, without waiting for scripts', () => {
  none(failures(({ html }) => {
    if (!html.includes('<div id="root" data-drawn="true">')) return 'not drawn';
    if (/<template|data-dgst|\$RC\(|This page could not be shown/.test(html)) return 'drawn with an error or a part to load later';
    if (/>Loading…<|There is no such/.test(html)) return 'empty page';
    return (html.match(/<h1[\s>]/g) ?? []).length === 1 && headingOf(html) ? null : 'needs exactly one main heading';
  }), 'pages not complete');
});

test('Pages - titles and descriptions are present, unique and of a readable length', () => {
  none(failures(({ title }) => (title.length < 15 || title.length > 160 ? `title of ${title.length}: ${title}` : null)), 'titles');
  none(failures(({ description }) => (description.length < 50 || description.length > 160 ? `description of ${description.length}: ${description}` : null)), 'descriptions');
  for (const field of ['title', 'description']) {
    const seen = new Map();
    const twice = [];
    for (const [url, page] of pages) {
      if (seen.has(page[field])) twice.push(`${url} and ${seen.get(page[field])}: ${page[field]}`);
      seen.set(page[field], url);
    }
    none(twice, `repeated ${field}`);
  }
});

test('Pages - canonical, social and indexing tags agree with the address', () => {
  none(failures(({ html, canonical }, url) => {
    if (canonical !== SITE_ORIGIN + url) return `canonical ${canonical}`;
    if (read(html, /property="og:url" content="([^"]*)"/) !== canonical) return 'og:url';
    if (!html.includes('name="robots" content="index, follow')) return 'robots';
    return html.includes(`property="og:image" content="${SITE_URL}social-card.png"`) ? null : 'og:image';
  }), 'tags');
});

test('Pages - every internal link and anchor leads somewhere, and no page is unreachable', () => {
  const linked = new Set();
  const broken = new Set();
  for (const [url, { links }] of pages) {
    for (const href of links) {
      if (/^https?:/.test(href)) continue;
      const target = new URL(href, SITE_ORIGIN + url);
      const page = pages.get(target.pathname);
      if (target.pathname !== url) linked.add(target.pathname);
      if (!page) broken.add(`${href} (in ${url})`);
      else if (target.hash && !page.ids.has(decodeURIComponent(target.hash.slice(1)))) broken.add(`${href}, no such point (in ${url})`);
    }
  }
  none([...broken], 'broken links');
  none([...pages.keys()].filter((url) => !linked.has(url)), 'pages nothing links to');
});

test('Pages - structured data is valid JSON, names the page and gives the path to it', () => {
  none(failures(({ html, canonical, title }, url) => {
    const raw = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
    if (!raw) return 'missing';
    const graph = JSON.parse(raw)['@graph'];
    if (graph[0].url !== canonical || graph[0].name !== title) return 'describes another page';
    const site = graph.find((x) => x['@type'] === 'WebSite');
    if (site?.url !== SITE_URL) return 'no site';
    if (url === BASE) return null;
    const steps = graph.find((x) => x['@type'] === 'BreadcrumbList')?.itemListElement ?? [];
    const bad = steps.find((s) => !s.name || !pages.has(new URL(s.item).pathname));
    return steps.length < 2 || bad || steps.at(-1).item !== canonical ? 'path to the page' : null;
  }), 'structured data');
});

test('Pages - scripts allowed by the security policy are exactly the ones on the page', async () => {
  const { createHash } = await import('node:crypto');
  none(failures(({ html }) => {
    const policy = read(html, /Content-Security-Policy" content="([^"]*)"/);
    const inline = [...html.matchAll(/<script(?![^>]*(?:\bsrc=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const missing = inline.filter((body) => !policy.includes(createHash('sha256').update(body).digest('base64')));
    return inline.length !== 2 || missing.length > 0 || /script-src[^;]*unsafe-inline/.test(policy) ? `${inline.length} scripts, ${missing.length} not allowed` : null;
  }), 'security policy');
});

test('Sitemap - lists every page and nothing else', () => {
  const listed = [...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), [...pages.keys()].map((url) => SITE_ORIGIN + url).sort());
});

test('llms.txt - links every page, says whose texts they are', () => {
  const text = fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8');
  assert.match(text, /^# AI Security Nexus\n\n> /);
  assert.ok(text.includes('not endorsed by OWASP, Google or MITRE'));
  const missing = [...pages.keys()].filter((url) => url !== BASE && !text.includes(`](${SITE_ORIGIN}${url})`));
  none(missing, 'pages missing from llms.txt');
});

test('404 - an unknown address gets a helpful page that search engines skip', () => {
  const html = fs.readFileSync(path.join(dist, '404.html'), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex"/);
  assert.ok(headingOf(html).startsWith('There is no such page'));
  assert.ok(!html.includes('rel="canonical"'));
});

test('Hosting - small enough for Cloudflare, cached and protected', () => {
  const all = fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  assert.ok(all.length < 20000, `${all.length} files`);
  for (const f of all) assert.ok(fs.statSync(path.join(f.parentPath, f.name)).size < 25 * 1024 * 1024, f.name);
  const headers = fs.readFileSync(path.join(dist, '_headers'), 'utf8');
  assert.ok(headers.includes(`${BASE}assets/*\n  Cache-Control: public, max-age=31536000, immutable`));
  for (const h of ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin']) assert.ok(headers.includes(h), h);
  // Framed only by the author's own site; X-Frame-Options would block that one too in some browsers
  assert.deepEqual(headers.match(/frame-ancestors .*/g), ["frame-ancestors 'self' https://gabrielemossino.com https://www.gabrielemossino.com https://thatsabyte.com https://www.thatsabyte.com"]);
  assert.ok(!headers.includes('X-Frame-Options'));
  assert.ok(!fs.existsSync(path.join(dist, '.vite')), 'the build manifest must not be published');
});

test('Pages - the character set is declared where browsers look for it', () => {
  none(failures(({ html }) => (Buffer.byteLength(html.slice(0, html.indexOf('charset="UTF-8"') + 15)) <= 1024 && html.includes('charset="UTF-8"') ? null : 'charset after the first 1024 bytes')), 'accents could break');
});
