/** Draws the pages when the site is built. Never loaded by the browser. */
import React from 'react';
import { renderToReadableStream } from 'react-dom/server.browser';
import App from '../App';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { TERMS } from './terms';
import { pageTitle } from '../pageTitle';
import { Place, hrefOf, parseRef, placeAt } from '../routing';
import { BASE, CONTENT_DATE, SITE_NAME, SITE_ORIGIN, SITE_URL } from '../site';
import { PageInfo, sitePages } from './catalogue';

export { sitePages, CONTENT_DATE, SITE_URL, SITE_NAME, BASE, hrefOf, parseRef, placeAt };

const REPOSITORY = 'https://github.com/chmod-600/AI-Security-Nexus';
export const absolute = (ref: string): string => SITE_ORIGIN + hrefOf(ref);

/** The same markup the browser would draw, with every part already loaded. */
export const drawPage = async (place: Place): Promise<string> => {
  let failure: unknown = null;
  const stream = await renderToReadableStream(
    <React.StrictMode><ErrorBoundary><App initialPlace={place} /></ErrorBoundary></React.StrictMode>,
    // Everything in place and in order: no hidden parts moved later by a script
    { progressiveChunkSize: Number.POSITIVE_INFINITY, onError: (e) => { failure = e; } },
  );
  await stream.allReady;
  const html = await new Response(stream).text();
  if (failure) throw failure;
  return html;
};

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };
const plain = (html: string): string => html.replace(/<[^>]*>/g, '').replace(/&(?:amp|lt|gt|quot|#x27);/g, (e) => ENTITIES[e]).trim();
export const headingOf = (html: string): string => plain(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '');
const chapterOf = (html: string): string => plain(/ data-chapter="([^"]*)"/.exec(html)?.[1] ?? '');

const escape = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const AUTHOR = { '@type': 'Person', name: 'Gabriele Mossino' };
const SITE = { '@type': 'WebSite', '@id': `${SITE_URL}#site`, name: SITE_NAME, url: SITE_URL, inLanguage: 'en' };

/** Structured data: only what the page itself says. */
const structured = (page: PageInfo, title: string, heading: string, url: string): object[] => {
  const base = {
    '@id': `${url}#page`, url, name: title, description: page.description, inLanguage: 'en', isAccessibleForFree: true,
    dateModified: CONTENT_DATE, isPartOf: { '@id': SITE['@id'] }, primaryImageOfPage: `${SITE_URL}social-card.png`,
  };
  const basedOn = page.source && {
    '@type': 'CreativeWork', name: page.source.name, url: page.source.url,
    ...(page.source.publisher && { publisher: { '@type': 'Organization', name: page.source.publisher } }),
    ...(page.source.license && { license: page.source.license }),
  };
  const article = { ...base, headline: heading.slice(0, 110), author: AUTHOR, image: `${SITE_URL}social-card.png`, mainEntityOfPage: url };
  const topic = page.keywords && { keywords: page.keywords.join(', ') };
  const main = ((): object => {
    switch (page.kind) {
      case 'home': return { '@type': 'WebPage', ...base, about: 'AI security' };
      case 'list': return { '@type': 'CollectionPage', ...base, ...topic, ...(basedOn && { isBasedOn: basedOn }) };
      case 'page': return { '@type': 'WebPage', ...base };
      case 'lesson': return { '@type': ['Article', 'LearningResource'], ...article, educationalLevel: 'Beginner', learningResourceType: 'Lesson' };
      case 'tool': return { '@type': 'WebPage', ...base, about: { '@type': 'SoftwareApplication', name: page.source?.name, url: page.source?.url, applicationCategory: 'SecurityApplication' } };
      case 'incident': return { '@type': 'Article', ...article, citation: page.source?.url };
      default: return { '@type': 'TechArticle', ...article, ...topic, ...(basedOn && { isBasedOn: basedOn }), ...(page.source?.license && { license: page.source.license }) };
    }
  })();
  const graph: object[] = [main];
  if (page.kind === 'home') graph.push({ ...SITE, description: page.description, author: AUTHOR, sameAs: REPOSITORY });
  else graph.push(SITE, {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: SITE_NAME, ref: '#/dashboard' }, ...page.trail, { name: heading, ref: page.ref }]
      .map((step, i) => ({ '@type': 'ListItem', position: i + 1, name: step.name, item: absolute(step.ref) })),
  });
  if (page.ref === '#/start/words') graph.push({ '@type': 'DefinedTermSet', name: heading, url, hasDefinedTerm: TERMS.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.means })) });
  return graph;
};

export interface DrawnPage { page: PageInfo; url: string; title: string; heading: string; head: string; body: string }

export const buildPage = async (page: PageInfo): Promise<DrawnPage> => {
  const url = absolute(page.ref);
  const place = placeAt(new URL(url).pathname);
  const body = await drawPage(place);
  const heading = headingOf(body);
  const title = pageTitle(place, heading, chapterOf(body));
  const type = page.kind === 'home' || page.kind === 'list' || page.kind === 'page' ? 'website' : 'article';
  const meta = (kind: 'name' | 'property', name: string, content: string) => `<meta ${kind}="${name}" content="${escape(content)}" />`;
  const head = [
    `<title>${escape(title)}</title>`,
    meta('name', 'description', page.description),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    meta('name', 'author', AUTHOR.name),
    `<link rel="canonical" href="${url}" />`,
    meta('property', 'og:type', type),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', url),
    meta('property', 'og:locale', 'en_US'),
    meta('property', 'og:image', `${SITE_URL}social-card.png`),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'AI Security Nexus logo and name'),
    ...(type === 'article' ? [meta('property', 'article:modified_time', CONTENT_DATE)] : []),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': structured(page, title, heading, url) }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
  return { page, url, title, heading, head, body };
};

export const buildNotFound = async (): Promise<{ head: string; body: string }> => {
  const place = placeAt(`${BASE}404/`);
  const body = await drawPage(place);
  return { body, head: `<title>${escape(pageTitle(place, headingOf(body)))}</title>\n    <meta name="robots" content="noindex" />` };
};
