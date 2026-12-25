import React, { useState } from 'react';

/** `fold-N` in index.css hides what follows the first N items. */
export type FoldSize = 4 | 5 | 6;

/**
 * First items of a long list, the rest one click away. Every item is on the page from the start,
 * so the browser's page search, printing and search engines can read them all.
 * Returns the class for the element around the list, and the button.
 */
export function useFold(count: number, size: FoldSize): [string | undefined, React.ReactNode] {
  const [open, setOpen] = useState(false);
  const button = count > size ? (
    <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="mt-3 text-sm text-cyan-400 hover:underline">
      {open ? 'Show fewer' : `Show all ${count}`}
    </button>
  ) : null;
  return [open ? undefined : `fold-${size}`, button];
}
