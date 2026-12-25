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
  assert.deepEqual(readFile('dist/_redirects').trim().split('\n'), [
    '/ai-security-nexus https://ai-security-nexus.thatsabyte.com/ 301',
    '/ai-security-nexus/* https://ai-security-nexus.thatsabyte.com/:splat 301',
  ]);
  const robots = readFile('dist/robots.txt');
  assert.ok(robots.includes('Sitemap: https://ai-security-nexus.thatsabyte.com/sitemap.xml') && !/Disallow: \S/.test(robots));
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
