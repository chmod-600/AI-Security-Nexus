/** How much of each guide has been read, without loading the guide: its pages are in the table of addresses. */
import { useEffect, useState } from 'react';
import { ROUTE_TABLE } from '../routes.generated';
import { progressKey, sanitizeReadProgress } from '../components/guide/readProgress';

export interface Reading { read: number; total: number }

/** The glossary and similar pages are there to look things up: nobody has to finish them. */
export const lookupPages: Readonly<Record<string, RegExp>> = { start: /^(plan-|find-your-way$|words$)/ };

const PAGES = new Map<string, string[][]>();
/** The ids of every page of a guide. Marking a page as read saves all its sections, so one of them is enough. */
export const guidePages = (route: string): string[][] => {
  const known = PAGES.get(route);
  if (known) return known;
  const pages = ROUTE_TABLE.filter(([view]) => view === route)
    .flatMap(([, , lines]) => lines.trim().split('\n'))
    .map((line) => line.slice(line.indexOf('=') + 1).split(/[ ;]/).filter(Boolean).map((id) => id.split('>')[0]))
    .filter(([id]) => !lookupPages[route]?.test(id));
  PAGES.set(route, pages);
  return pages;
};

/** 0 and 100 are kept for "not started" and "finished". */
export const percentOf = ({ read, total }: Reading): number => {
  if (read <= 0 || total <= 0) return 0;
  return read >= total ? 100 : Math.min(99, Math.max(1, Math.round((read / total) * 100)));
};

export const readingOf = (route: string, saved: unknown): Reading => {
  const pages = guidePages(route);
  const ids = new Set(sanitizeReadProgress(saved, new Set(pages.flat())));
  return { read: pages.filter((page) => page.some((id) => ids.has(id))).length, total: pages.length };
};

/** Starts at zero, like the HTML of the page, then learns what this browser remembers. */
export const useReading = (route: string): Reading => {
  const [reading, setReading] = useState<Reading>(() => readingOf(route, null));
  useEffect(() => {
    const update = () => {
      try {
        setReading(readingOf(route, JSON.parse(localStorage.getItem(progressKey(route)) ?? 'null')));
      } catch {
        // storage unavailable or damaged: nothing is marked as read
      }
    };
    update();
    // The guide may be open in another tab
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [route]);
  return reading;
};
