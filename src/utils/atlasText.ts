/**
 * Reads the light markup used by MITRE ATLAS texts (links, notes, lists, tables, code and
 * annotated prompt examples) into plain structures. Nothing is ever treated as HTML.
 */
export type Inline =
  | { t: 'text' | 'bold'; text: string }
  | { t: 'code'; content: Inline[] }
  | { t: 'atlas'; id: string; text: string }
  | { t: 'link'; url: string; text: string }
  | { t: 'note'; key: string };

export interface ListItem { content: Inline[]; children: Block[] }

export type Block =
  | { t: 'p' | 'quote' | 'example'; content: Inline[] }
  | { t: 'code'; content: Inline[] }
  | { t: 'list'; ordered: boolean; items: ListItem[] }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] };

const ENTITIES: Record<string, string> = { '&#58;': ':', '&#47;': '/', '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"' };
const clean = (s: string) => s
  .replace(/<\/?span>/g, '')
  .replace(/<br\s*\/?>/g, '\n')
  .replace(/&(?:#58|#47|lt|gt|amp|quot);/g, (e) => ENTITIES[e])
  .replace(/\\([*_[\]`])/g, '$1');

const MARK = /<(\/?)atlas-technique(?: id="(AML\.[A-Z0-9.]+)")?>/g;
/** Cuts a text at its technique marks. Marks can be nested: the innermost one counts. */
const byTechnique = (source: string): { id?: string; text: string }[] => {
  const out: { id?: string; text: string }[] = [];
  const open: string[] = [];
  let last = 0;
  const push = (text: string) => { if (text) out.push({ id: open[open.length - 1], text }); };
  for (const m of source.matchAll(MARK)) {
    push(source.slice(last, m.index));
    if (m[1]) open.pop();
    else if (m[2]) open.push(m[2]);
    last = (m.index ?? 0) + m[0].length;
  }
  push(source.slice(last));
  return out;
};

/** Code is shown as written: only the technique marks inside it are read. */
const parseCode = (source: string): Inline[] =>
  byTechnique(source).map(({ id, text }): Inline => (id ? { t: 'atlas', id, text } : { t: 'text', text }));

const TOKEN = /\[\[([^\]\s]+)\]\]|\[([^\]]+)\]\(\s*(\/[a-z]+\/(AML\.[A-Z0-9.]+)|https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;

const parseTokens = (source: string): Inline[] => {
  const out: Inline[] = [];
  const text = (s: string) => { if (s) out.push({ t: 'text', text: clean(s) }); };
  let last = 0;
  for (const m of source.matchAll(TOKEN)) {
    text(source.slice(last, m.index));
    const [whole, note, label, target, atlasId, bold, code] = m;
    if (note) out.push({ t: 'note', key: note });
    else if (label && atlasId && /^\/(techniques|tactics)\//.test(target)) out.push({ t: 'atlas', id: atlasId, text: clean(label) });
    else if (label) out.push({ t: 'link', url: target.startsWith('/') ? `https://atlas.mitre.org${target}` : target, text: clean(label) });
    else if (bold) out.push({ t: 'bold', text: clean(bold) });
    else if (code) out.push({ t: 'code', content: [{ t: 'text', text: code }] });
    last = (m.index ?? 0) + whole.length;
  }
  text(source.slice(last));
  return out;
};

export const parseInline = (source: string): Inline[] =>
  source.split(/(`[^`]*<atlas-technique[^`]*`)/).flatMap((part, i): Inline[] => (i % 2
    ? [{ t: 'code', content: parseCode(part.slice(1, -1)) }]
    : byTechnique(part).flatMap(({ id, text }): Inline[] => (id ? [{ t: 'atlas', id, text: clean(text) }] : parseTokens(text)))));

const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => parseInline(c.trim()));

const parseLines = (lines: string[]): Block[] => {
  const out: Block[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    const item = ITEM.exec(line);
    if (item) {
      const indent = item[1].length;
      const items: ListItem[] = [];
      const ordered = /\d/.test(item[2]);
      while (i < lines.length) {
        const m = ITEM.exec(lines[i]);
        if (!m || m[1].length !== indent || /\d/.test(m[2]) !== ordered) break;
        const own = [m[3]];
        const nested: string[] = [];
        i += 1;
        while (i < lines.length) {
          const next = ITEM.exec(lines[i]);
          if (next ? next[1].length <= indent : !/^\s+\S/.test(lines[i]) && !(lines[i].trim() === '' && ITEM.test(lines[i + 1] ?? ''))) break;
          if (next || nested.length > 0) nested.push(lines[i]);
          else if (lines[i].trim()) own.push(lines[i].trim());
          i += 1;
        }
        items.push({ content: parseInline(own.join(' ')), children: parseLines(nested) });
      }
      out.push({ t: 'list', ordered, items });
    } else if (line.trim().startsWith('|')) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
      const [head, ...body] = rows.filter((r) => !/^[\s|:-]+$/.test(r));
      out.push({ t: 'table', head: cells(head), rows: body.map(cells) });
    } else if (/^> /.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      out.push({ t: 'quote', content: parseInline(quote.join(' ')) });
    } else {
      const p: string[] = [];
      while (i < lines.length && lines[i].trim() && !ITEM.test(lines[i]) && !/^(\||> )/.test(lines[i].trim())) p.push(lines[i++].trim());
      out.push({ t: 'p', content: parseInline(p.join(' ')) });
    }
  }
  return out;
};

export const parseAtlasText = (source: string): Block[] =>
  source.split(/(<atlas-example>[\s\S]*?<\/atlas-example>|```[\s\S]*?```)/).flatMap((part): Block[] => {
    if (part.startsWith('<atlas-example>')) return [{ t: 'example', content: parseInline(part.slice(15, -16).trim()) }];
    if (part.startsWith('```')) return [{ t: 'code', content: parseCode(part.slice(3, -3).trim()) }];
    return parseLines(part.split('\n'));
  });
