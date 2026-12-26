import React, { useEffect, useRef } from 'react';

/**
 * The accent line beside (or under) the current item of a list. It slides to the next one.
 * Its parent must be `relative` and contain the item; the item keeps its own colour and weight.
 */
const SlidingMark: React.FC<{ on: string; watch: unknown; side: 'left' | 'bottom' }> = ({ on, watch, side }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mark = ref.current;
    const list = mark?.parentElement;
    if (!mark || !list) return;
    const place = () => {
      const item = list.querySelector<HTMLElement>(on);
      if (!item || item.offsetWidth === 0) {
        mark.style.opacity = '0';
        return;
      }
      const a = list.getBoundingClientRect();
      const b = item.getBoundingClientRect();
      const first = mark.style.opacity !== '1';
      if (first) mark.style.transitionProperty = 'none';
      const x = b.left - a.left + list.scrollLeft;
      const y = b.top - a.top + list.scrollTop;
      mark.style.transform = `translate(${x}px, ${side === 'left' ? y : y + b.height - 2}px)`;
      if (side === 'left') mark.style.height = `${b.height}px`;
      else mark.style.width = `${b.width}px`;
      mark.style.opacity = '1';
      if (first) {
        void mark.offsetWidth;
        mark.style.removeProperty('transition-property');
      }
    };
    place();
    const size = new ResizeObserver(place);
    size.observe(list);
    return () => size.disconnect();
  }, [on, watch, side]);
  return <span ref={ref} aria-hidden="true" data-mark="" style={{ opacity: 0 }} className={`sliding-mark pointer-events-none absolute left-0 top-0 bg-cyan-500 ${side === 'left' ? 'w-px' : 'h-0.5'}`} />;
};

export default SlidingMark;
