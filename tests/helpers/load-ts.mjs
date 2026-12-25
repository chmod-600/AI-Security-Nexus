import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Bundles a snippet that imports real source modules, so tests run the code itself. */
export async function loadSource(contents) {
  const out = await build({
    stdin: { contents, resolveDir: path.join(rootDir, 'src'), loader: 'tsx' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
}
