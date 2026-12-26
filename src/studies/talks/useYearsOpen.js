import { useCallback, useEffect, useRef, useState } from 'react';
import { useDismiss } from '#lib/hooks.js';
import { afterTransitions } from '#lib/motion.js';

/** How far the page is scrolled before the years, open over it, fold away, in px. */
const ON = 60;

/**
 * The years opening from a bar that stays, and folding back into it: at a choice, at a press elsewhere, Escape,
 * or as the page goes on.
 * Returns { state: 'closed' | 'open' | 'closing', whole, button, paper: refs to all of it, to what opens it and to
 * what unfolds, toggle(), close() }. 'closing' lasts as long as its CSS moves.
 */
export function useYearsOpen() {
  const [state, setState] = useState('closed');
  const [whole, button, paper] = [useRef(null), useRef(null), useRef(null)];
  const open = state === 'open';
  const close = useCallback(() => {
    if (paper.current?.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setState((now) => (now === 'open' ? 'closing' : now));
  }, []);
  useDismiss(whole, open, close);
  useEffect(() => {
    if (state !== 'closing') return;
    let live = true;
    afterTransitions(paper.current).then(() => live && setState((now) => (now === 'closing' ? 'closed' : now)));
    return () => {
      live = false;
    };
  }, [state]);
  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const look = () => Math.abs(window.scrollY - from) > ON && close();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [open, close]);
  return { state, whole, button, paper, close, toggle: () => (open ? close() : setState('open')) };
}
