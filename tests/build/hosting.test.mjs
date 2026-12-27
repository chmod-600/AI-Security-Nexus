import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import * as yaml from 'js-yaml';
import { loadSource } from '../helpers/load-ts.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

function readFile(relativePath) {
  const fullPath = path.join(rootDir, relativePath);
  if (!fs.existsSync(fullPath)) return '';
  return fs.readFileSync(fullPath, 'utf8');
}

test('Build - static files and folders', (t) => {
  const distDir = path.join(rootDir, 'dist');
  if (!fs.existsSync(distDir)) {
    execSync('npm run build', { cwd: rootDir, stdio: 'pipe' });
  }
  assert.ok(fs.existsSync(distDir), 'Production dist/ directory must exist');

  const indexHtml = readFile('dist/index.html');
  assert.ok(indexHtml.length > 0, 'dist/index.html must exist and not be empty');
  assert.ok(!indexHtml.includes('start-data'), 'The home page must not load the beginners lessons');
  assert.ok(!indexHtml.includes('best-practices-data'), 'The home page must not load the text of the Best Practices guide');

  // Verify CSP meta tag injection in built HTML
  assert.ok(indexHtml.includes('http-equiv="Content-Security-Policy"'), 'dist/index.html must contain injected Content-Security-Policy meta header');
  assert.ok(indexHtml.includes('name="referrer" content="strict-origin-when-cross-origin"'), 'dist/index.html must contain strict-origin-when-cross-origin referrer header');

  // Verify assets directory
  const assetsDir = path.join(distDir, 'assets');
  assert.ok(fs.existsSync(assetsDir), 'dist/assets directory must exist');

  const assetFiles = fs.readdirSync(assetsDir);
  assert.ok(assetFiles.some(f => f.endsWith('.js')), 'dist/assets must contain bundled JS files');
  assert.ok(assetFiles.some(f => f.endsWith('.css')), 'dist/assets must contain bundled CSS files');
});

test('Hosting - the Worker answers for its subdomain and the folder it left, nothing else', async () => {
  const { BASE, SITE_URL } = await loadSource("export * from './site';");
  assert.equal(BASE, '/');
  const { accountId, worker } = (await loadSource("export { default } from '../cloudflare.config';")).default;
  assert.match(accountId, /^[0-9a-f]{32}$/);
  assert.equal(worker.name, 'ai-security-nexus');
  assert.equal(worker.entrypoint, undefined, 'The site is only files');
  assert.deepEqual(worker.domains.map((d) => `https://${d}/`), [SITE_URL]);
  assert.deepEqual(worker.assets, { htmlHandling: 'force-trailing-slash', notFoundHandling: '404-page' });
  assert.equal(worker.workersDev, false, 'A second public address would be duplicate content');
  assert.equal(worker.previewUrls, false);
  assert.deepEqual(worker.triggers.map((t) => t.pattern), ['thatsabyte.com/ai-security-nexus*', 'www.thatsabyte.com/ai-security-nexus*'], 'The rest of the domain belongs to other projects');
});

test('Hosting - the folder used before redirects for good, and robots.txt names the sitemap', () => {
  const site = 'https://ai-security-nexus.thatsabyte.com/';
  const rules = readFile('dist/_redirects').trim().split('\n').map((line) => line.split(' '));
  const to = new Map(rules.map(([from, target, status]) => [from, `${target} ${status}`]));
  assert.equal(to.get('/ai-security-nexus'), `${site} 301`);
  const folders = fs.readdirSync(path.join(rootDir, 'dist'), { withFileTypes: true }).filter((f) => f.isDirectory() && f.name !== 'assets').map((f) => f.name);
  assert.ok(folders.length > 15);
  for (const f of folders) assert.equal(to.get(`/ai-security-nexus/${f}/*`), `${site}${f}/:splat 301`, f);
  // `/ai-security-nexus//another-site.com` must never leave the site: what the visitor writes comes after a folder of ours
  for (const [from, target] of rules) {
    assert.ok(target.startsWith(site), target);
    if (/[*:]/.test(from + target.slice(site.length))) assert.match(`${from} ${target}`, /^\/ai-security-nexus\/([a-z0-9-]+)\/\* https:\/\/ai-security-nexus\.thatsabyte\.com\/\1\/:splat$/);
  }
  assert.ok(rules.filter(([from]) => from.includes('*')).length <= 100, 'Cloudflare reads at most 100 such rules');
  const robots = readFile('dist/robots.txt');
  assert.ok(robots.includes('Sitemap: https://ai-security-nexus.thatsabyte.com/sitemap.xml') && !/Disallow: \S/.test(robots));
});

test('Hosting - the server sends the same security policy as the pages, plus who may frame them', () => {
  const inPage = /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(readFile('dist/index.html'))[1].replace(/&#39;/g, "'");
  const sent = readFile('dist/_headers').split('\n').filter((l) => l.includes('Content-Security-Policy: '));
  assert.equal(sent.length, 1);
  assert.ok(sent[0].length < 2000, 'Cloudflare ignores longer lines');
  assert.equal(sent[0].trim(), `Content-Security-Policy: ${inPage}; frame-ancestors 'self' https://gabrielemossino.com https://www.gabrielemossino.com https://thatsabyte.com https://www.thatsabyte.com`);
  assert.ok(readFile('dist/_headers').includes('Cross-Origin-Opener-Policy: same-origin'));
  const scripts = /script-src ([^;]*)/.exec(inPage)[1].split(' ').filter((s) => !s.startsWith("'sha256-"));
  assert.deepEqual(scripts, ["'self'", 'https://stats.byreference.net/js/'], 'No other place may give scripts to the site');
  for (const rule of ["frame-src 'none'", "worker-src 'none'", "object-src 'none'", "base-uri 'self'"]) assert.ok(inPage.includes(rule), rule);
});

test('Hosting - the old GitHub address sends every visitor and every old link to the new one', () => {
  const page = readFile('old-site/index.html');
  assert.equal(readFile('old-site/404.html'), page, 'Any old address must be sent on');
  const script = /<script>([\s\S]*?)<\/script>/.exec(page)[1];
  const sentTo = [];
  runInNewContext(script, { location: { hash: '#/LLM01:2026', replace: (url) => sentTo.push(url) } });
  assert.deepEqual(sentTo, ['https://ai-security-nexus.thatsabyte.com/#/LLM01:2026']);
  assert.ok(page.includes('http-equiv="refresh"') && page.includes('rel="canonical" href="https://ai-security-nexus.thatsabyte.com/"'));
  assert.ok(!page.includes('noindex'), 'Search engines must follow the move');
});

test('Hosting - pushes test first, and GitHub Pages holds only the redirect', () => {
  const deploy = yaml.load(readFile('.github/workflows/deploy.yml'));
  const steps = deploy.jobs.site.steps.map((s) => s.run ?? '');
  const at = (text) => steps.findIndex((s) => s.includes(text));
  assert.ok(at('npm run build') >= 0 && at('npm run build') < at('npm test') && at('npm test') < at('test:browser') && at('test:browser') < at('cf deploy'));
  assert.equal(deploy.jobs.redirect.steps.find((s) => s.uses?.includes('upload-pages-artifact')).with.path, 'old-site');
  const atlas = readFile('.github/workflows/mitre-atlas-sync.yml');
  assert.ok(atlas.includes('npm run routes:sync') && atlas.includes('git add') && atlas.includes('src/routes.generated.ts'), 'New techniques need an address');
});

test('Build - Pure Static SPA Assertion (Zero Backend Server Code Leakage)', (t) => {
  const packageJson = JSON.parse(readFile('package.json'));

  // Ensure dependencies do not include server frameworks (express, fastify, etc.) in production dependencies
  const prodDeps = Object.keys(packageJson.dependencies || {});
  const forbiddenServerDeps = ['express', 'fastify', 'koa', 'nestjs', 'next', 'nuxt'];

  for (const dep of forbiddenServerDeps) {
    assert.ok(!prodDeps.includes(dep), `Production dependencies must not include server runtime: ${dep}`);
  }
});
