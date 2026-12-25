/** Links as the pages publish them. Data and tests name pages by reference (`#/LLM01:2026`). */
import { loadSource } from './load-ts.mjs';

export const routing = await loadSource("export * from './routing'; export { ROUTE_TABLE } from './routes.generated'; export * from './site';");
export const { hrefOf, addressOf, placeAt, parseRef } = routing;

/** The attribute a link to this reference must have. */
export const linkTo = (ref) => `href="${hrefOf(ref)}"`;

/** Where each in-app link of the markup leads: `{ href, view, id, anchor }`, in order. */
export const linksIn = (markup) =>
  [...markup.matchAll(/ href="(\/[^"]*)"/g)].map(([, href]) => {
    const [pathname, anchor = null] = href.split('#');
    return { href, anchor, ...placeAt(pathname) };
  });

/** True when a reference has an address of its own, and does not fall back on the list it belongs to. */
export const isKnown = (ref) => {
  const { view, id } = parseRef(ref);
  if (view === 'dashboard') return /^#\/(dashboard)?$/.test(ref);
  if (id === null) return true;
  const { path, anchor } = addressOf(ref);
  return anchor !== null || placeAt(`${routing.BASE}${path}/`).id !== null;
};
