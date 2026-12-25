/** Pieces of text shared by the guides that carry the full wording of their source. */
export interface GuideListItem {
  label?: string;
  text: string;
  children?: GuideListItem[];
  /** How the children are numbered, when the source numbers them. */
  childMarks?: ListMarks;
  resource?: { label: string; url?: string };
}

/** Numbers, capital letters or small letters, as in the source. */
export type ListMarks = '1' | 'A' | 'a';

export type GuideFigureId =
  | 'phases' | 'surface-map' | 'request-flow' | 'overlays' | 'threat-canvas' | 'cross-user'
  | 'exfiltration' | 'persistence' | 'blast-radius' | 'residual-state' | 'confusion-matrix' | 'red-blue';

export type GuideBlock =
  | { type: 'p'; text: string; label?: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; items: GuideListItem[]; marks?: ListMarks }
  | { type: 'table'; headers: string[]; rows: string[][]; caption?: string }
  /** A table with too many columns to read as one: each row becomes an entry, the first column its title. */
  | { type: 'records'; headers: string[]; rows: string[][]; caption?: string }
  /** Footnotes of the source, shown at the end of the section that cites them. */
  | { type: 'notes'; items: { n: number; text: string }[] }
  | { type: 'figure'; figure: GuideFigureId };

/** Text without inline marks, for search. */
export const plainInline = (text: string): string =>
  text.replace(/\[([^\]]+)\]\((?:https?:|#\/)[^)]+\)/g, '$1').replace(/\*\*|`/g, '');

const itemText = (item: GuideListItem): string =>
  [item.label, item.text, ...(item.children ?? []).map(itemText)].filter(Boolean).join(' ');

export const guideBlockText = (block: GuideBlock): string => {
  switch (block.type) {
    case 'p': return plainInline([block.label, block.text].filter(Boolean).join(' '));
    case 'heading': return plainInline(block.text);
    case 'list': return plainInline(block.items.map(itemText).join(' '));
    case 'table':
    case 'records': return plainInline([block.caption ?? '', ...block.headers, ...block.rows.flat()].join(' '));
    case 'notes': return plainInline(block.items.map((i) => `${i.n} ${i.text}`).join(' '));
    case 'figure': return '';
  }
};
