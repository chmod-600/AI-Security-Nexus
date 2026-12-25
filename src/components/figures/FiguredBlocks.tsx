import React from 'react';
import { GuideFigureData } from '../../data/guide_figures';
import { GuideFigure } from './GuideFigure';

/** What the placement needs to know of a block: every guide's own block type fits. */
interface AnyBlock { type: string; text?: string; label?: string }

/**
 * Index of the block a picture follows: its heading, or the opening paragraph; -1 puts it first.
 * A picture never comes between a line that announces a list and the list.
 */
export const figurePlace = (blocks: AnyBlock[], figure: GuideFigureData): number => {
  if (figure.under !== undefined) return blocks.findIndex((b) => b.type === 'heading' && b.text === figure.under);
  const [first, second] = blocks;
  if (first?.type !== 'p' || first.label) return -1;
  return first.text?.trim().endsWith(':') && second?.type !== 'heading' ? -1 : 0;
};

/** The blocks of a section in their order, with our pictures between them. No block is moved or dropped. */
export const FiguredBlocks = <B extends AnyBlock>({ blocks, figures = [], view }: { blocks: B[]; figures?: GuideFigureData[]; view: (block: B) => React.ReactNode }) => {
  const at = (place: number) => figures.filter((f) => figurePlace(blocks, f) === place).map((f) => <GuideFigure key={f.caption} figure={f} />);
  return (
    <>
      {at(-1)}
      {blocks.map((b, i) => <React.Fragment key={i}>{view(b)}{at(i)}</React.Fragment>)}
    </>
  );
};
