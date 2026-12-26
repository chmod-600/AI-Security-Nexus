import type { ReactNode } from 'react';

/** The long documents and the beginners' lessons share one shape, so one reader can present them all. */
export interface GuideSection {
  id: string;
  title: string;
  /** One or two sentences shown under the heading and in search results. */
  summary?: string;
  /** Full plain text, used by the in-guide search. */
  text: string;
  /** Ids of items inside the section that can be linked to directly. */
  anchors?: string[];
  /** Former ids of this section: they open it, but nothing on the page carries them. */
  aliases?: string[];
  render: () => ReactNode;
}

export interface GuidePage {
  id: string;
  title: string;
  /** Short line shown next to the title in the guide's contents. */
  summary?: string;
  /** Other ids that open this page. */
  aliases?: string[];
  /** Name of the interactive tool on this page, if any. */
  tools?: { label: string; id: string }[];
  sections: GuideSection[];
}

export interface GuideChapter {
  id: string;
  title: string;
  tagline?: string;
  /** Pages to look things up in, not to finish: they do not count as progress. */
  lookup?: boolean;
  pages: GuidePage[];
}

export interface GuideDoc {
  /** Name of the view and first part of its references, for example `secure-mcp-guide`. */
  route: string;
  title: string;
  edition: string;
  publisher: string;
  intro: string;
  /** Both are missing only when the text is our own. */
  sourceUrl?: string;
  license?: { name: string; url: string };
  /** What this site changed, as CC BY-SA requires, or who wrote the text when it is ours. */
  changes: string;
  disclaimer?: string;
  notice?: ReactNode;
  related?: { label: string; href: string }[];
  chapters: GuideChapter[];
}

export interface GuideTarget {
  page: GuidePage;
  /** Element to scroll to; null means the top of the page. */
  anchor: string | null;
}

export const pagesOf = (guide: GuideDoc): GuidePage[] => guide.chapters.flatMap((c) => c.pages);

export const hrefFor = (guide: GuideDoc, id?: string): string => (id ? `#/${guide.route}/${id}` : `#/${guide.route}`);

export const chapterOf = (guide: GuideDoc, page: GuidePage): GuideChapter =>
  guide.chapters.find((c) => c.pages.includes(page)) ?? guide.chapters[0];

/** Finds the page for any id in the guide: page, alias, section or item. Case does not matter. */
export const findTarget = (guide: GuideDoc, id: string | null | undefined): GuideTarget | null => {
  const wanted = id?.trim().toLowerCase();
  if (!wanted) return null;
  const is = (candidate: string) => candidate.toLowerCase() === wanted;
  for (const page of pagesOf(guide)) {
    if (is(page.id) || page.aliases?.some(is) || is(page.sections[0].id)) return { page, anchor: null };
    for (const [i, section] of page.sections.entries()) {
      if (is(section.id)) return { page, anchor: section.id };
      if (section.aliases?.some(is)) return { page, anchor: i === 0 ? null : section.id };
      const anchor = section.anchors?.find(is);
      if (anchor) return { page, anchor };
    }
  }
  return null;
};

export interface GuideHit {
  page: GuidePage;
  chapter: GuideChapter;
  section: GuideSection;
  snippet: string;
}

const snippetAround = (text: string, token: string): string => {
  const at = text.toLowerCase().indexOf(token);
  if (at < 0) return text.slice(0, 160);
  const start = Math.max(0, at - 60);
  const end = Math.min(text.length, at + 110);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`;
};

export const searchTokens = (query: string): string[] => query.trim().toLowerCase().split(/\s+/).filter(Boolean);

/** Sections containing every word of the query; title matches come first. */
export const searchGuide = (guide: GuideDoc, query: string): GuideHit[] => {
  if (query.trim().length < 2) return [];
  const tokens = searchTokens(query);
  const hits: (GuideHit & { inTitle: boolean })[] = [];
  for (const chapter of guide.chapters) {
    for (const page of chapter.pages) {
      for (const section of page.sections) {
        const title = section.title.toLowerCase();
        const haystack = `${section.id} ${title} ${page.title} ${section.summary ?? ''} ${section.text}`.toLowerCase();
        if (!tokens.every((t) => haystack.includes(t))) continue;
        hits.push({
          chapter, page, section,
          inTitle: tokens.every((t) => title.includes(t)),
          snippet: snippetAround([section.summary, section.text].filter(Boolean).join(' '), tokens[0]),
        });
      }
    }
  }
  return [...hits.filter((h) => h.inTitle), ...hits.filter((h) => !h.inTitle)];
};

/** Joins every string found in a data record, leaving out links. */
export const plainText = (value: unknown): string => {
  if (typeof value === 'string') return /^https?:\/\//.test(value) ? '' : value;
  if (Array.isArray(value)) return value.map(plainText).filter(Boolean).join(' ');
  if (value && typeof value === 'object') return Object.values(value).map(plainText).filter(Boolean).join(' ');
  return '';
};
