/**
 * Pictures this site adds to the long guides, described as data and drawn by
 * components/figures/GuideFigure.tsx. Each one restates its own section: it never replaces the text.
 */
export type FigureTone = 'bad' | 'good' | 'warn' | 'accent';
export interface FigureBox { title: string; text?: string; tone?: FigureTone; href?: string }
export interface FigureColumn { title: string; text?: string; tone?: FigureTone; items?: string[] }
export interface FigureCase { name: string; trick: string; bad: string; good: string }

export type GuideFigureData = {
  caption: string;
  /** Heading of the section under which the picture goes. Without it, it follows the opening paragraph. */
  under?: string;
} & (
  /** What happens, in order. `loop` says what sends you back to the start. */
  | { kind: 'flow'; steps: FigureBox[]; loop?: string }
  /** The same journey with different endings. */
  | { kind: 'paths'; paths: { name: string; steps: FigureBox[] }[] }
  /** More than five steps, or places to go: numbered cards. */
  | { kind: 'cards'; cards: FigureBox[]; loop?: string; plain?: boolean }
  /** Two to four things side by side. */
  | { kind: 'columns'; columns: FigureColumn[] }
  /** Many ways into one place. */
  | { kind: 'fan'; from: string[]; into: FigureBox; then?: FigureBox }
  /** Tests with two possible results. */
  | { kind: 'cases'; bad: string; good: string; cases: FigureCase[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  /** A quantity per row, out of `max`. `shown` is the value as text. */
  | { kind: 'bars'; max: number; bars: { name: string; value: number; shown: string; tone?: FigureTone }[]; note?: string }
);

export type GuideFigures = Record<string, GuideFigureData[]>;
