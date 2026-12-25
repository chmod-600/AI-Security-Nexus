import { defineConfig, triggers } from 'cf/config';

const ZONE = 'thatsabyte.com';

/**
 * The site is a Worker that only serves files, on a subdomain of its own.
 * The two routes catch the folder where it was for a few hours on 25 December 2026; the `_redirects`
 * file sends it here. Everything else on the domain belongs to other projects: never widen them.
 */
export default defineConfig({
  accountId: '36c0780e4e19f340bdd74c0e4a4e354c',
  worker: {
    name: 'ai-security-nexus',
    compatibilityDate: '2026-12-01',
    assets: { htmlHandling: 'force-trailing-slash', notFoundHandling: '404-page' },
    domains: [`ai-security-nexus.${ZONE}`],
    triggers: [ZONE, `www.${ZONE}`].map((host) => triggers.fetch({ pattern: `${host}/ai-security-nexus*`, zone: ZONE })),
    workersDev: false,
    previewUrls: false,
  },
});
