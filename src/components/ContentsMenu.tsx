import React, { useRef } from 'react';
import { useLeave } from '../motion/useLeave';

/** The contents list of phones and tablets: it unrolls over the page, which does not move underneath. */
const ContentsMenu: React.FC<{ id: string; label: string; className?: string; children: React.ReactNode }> = ({ id, label, className = '', children }) => {
  const ref = useRef<HTMLElement>(null);
  useLeave(ref, 'menu');
  return (
    <nav ref={ref} id={id} aria-label={label} className={`animate-menu absolute inset-x-0 top-full max-h-[calc(100dvh-12rem)] overflow-y-auto overscroll-contain border-b border-slate-800 bg-slate-950 px-4 pb-6 shadow-xl md:px-8 lg:hidden ${className}`}>
      {children}
    </nav>
  );
};

export default ContentsMenu;
