import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useLeave } from '../motion/useLeave';

/** The one dialog of the site: Escape, click outside, focus kept inside and given back on close. */
const Dialog: React.FC<{
  titleId: string;
  title: string;
  kicker?: React.ReactNode;
  /** Replaces the visible title bar (the title stays for screen readers); the body then has no padding. */
  head?: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ titleId, title, kicker, head, onClose, footer, children }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  useLeave(shadeRef, 'dialog');
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    (cardRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? cardRef.current)?.focus({ preventScroll: true });
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab' || !cardRef.current) return;
      const items = [...cardRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]')];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === cardRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  const content = (
    <div
      ref={shadeRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
      className={`animate-modal-backdrop fixed inset-0 z-[100] flex ${head ? 'items-start sm:pt-[12vh]' : 'items-center'} justify-center bg-black/60 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-[calc(env(safe-area-inset-top,0px)+1rem)] sm:px-6`}
    >
      <div
        ref={cardRef}
        data-card=""
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-card flex ${head ? 'max-h-[min(40rem,80dvh)]' : 'max-h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)-2rem)]'} w-full max-w-3xl flex-col rounded border border-slate-700 bg-slate-950 outline-none`}
      >
        {head ? <><h2 id={titleId} className="sr-only">{title}</h2>{head}</> : <header className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 md:px-7">
          <div className="min-w-0">
            {kicker && <p className="text-sm text-slate-500">{kicker}</p>}
            <h2 id={titleId} className="break-words text-lg font-semibold leading-snug text-ink sm:text-xl">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-ink">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>}
        <div className={`flex-1 overflow-y-auto overscroll-contain ${head ? '' : 'space-y-7 px-5 py-6 md:px-7'}`}>{children}</div>
        {footer && <footer className="border-t border-slate-800 px-5 py-3 text-sm md:px-7">{footer}</footer>}
      </div>
    </div>
  );
  return typeof document === 'undefined' ? content : createPortal(content, document.body);
};

export default Dialog;
