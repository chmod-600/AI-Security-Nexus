import { useEffect, useState } from 'react';

/** Id of the section being read: the last one whose top has passed under the header. */
export const useScrollSpy = (ids: string[], offset = 160): string | null => {
  const key = ids.join('|');
  const [active, setActive] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    const list = key ? key.split('|') : [];
    const update = () => {
      let current = list[0] ?? null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      // The last section may be too short to ever reach the header.
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atEnd ? list[list.length - 1] ?? null : current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [key, offset]);

  return active;
};

/** Keeps the marked item of a scrollable list in view without moving the page. */
export const keepInView = (box: HTMLElement | null, item: HTMLElement | null) => {
  if (!box || !item) return;
  const offset = item.getBoundingClientRect().top - box.getBoundingClientRect().top;
  if (offset < 60 || offset > box.clientHeight - 80) box.scrollTop += offset - box.clientHeight / 3;
};
