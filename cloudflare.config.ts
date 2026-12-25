import { defineConfig, triggers } from 'cf/config';

/** Same folder as `BASE` in src/site.ts, without the last slash; tests/build/hosting.test.mjs compares them. */
const FOLDER = '/ai-security-nexus';
const ZONE = 'thatsabyte.com';

/**
 * The site is a Worker that only serves files. It answers for one folder of the domain:
 * everything else on thatsabyte.com belongs to other projects, so never widen these routes.
 */
export default defineConfig({
  accountId: '36c0780e4e19f340bdd74c0e4a4e354c',
  worker: {
    name: 'ai-security-nexus',
    compatibilityDate: '2026-12-01',
    assets: { basePath: FOLDER, htmlHandling: 'force-trailing-slash', notFoundHandling: '404-page' },
    // The star comes right after the name, so that `/ai-security-nexus?utm_source=…` is ours too
    triggers: [ZONE, `www.${ZONE}`].map((host) => triggers.fetch({ pattern: `${host}${FOLDER}*`, zone: ZONE })),
    workersDev: false,
    previewUrls: false,
  },
});
