import { useLayoutEffect, useRef, useState } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/**
 * A row's last bead that is only there while it carries a subject: it comes and goes softly, the row making room for it as
 * one, and it stays drawn until it has gone. Turned round halfway, it goes on from where it is.
 * place: a ref to its place in the row;  isThere, name: whether it is to be there, and what it carries
 * Returns { isShown, isLeaving, said }: whether to draw it, whether it is on its way out, and the name on it.
 */
export function useLastComes(place, isThere, name) {
  const [now, set] = useState({ isThere, name, isLeaving: false });
  let next = now;
  if (now.isThere !== isThere || (isThere && now.name !== name)) {
    next = { isThere, name: isThere ? name : now.name, isLeaving: !isThere };
    set(next);
  }
  const was = useRef(isThere);
  const on = useRef(null);
  useLayoutEffect(() => {
    if (was.current === isThere) return;
    was.current = isThere;
    const el = place.current;
    const from = on.current?.playState === 'running' ? { width: getComputedStyle(el).width, opacity: getComputedStyle(el).opacity } : null;
    on.current?.cancel();
    // What the keyboard was on goes: the bead before it is next
    if (!isThere && el.contains(document.activeElement)) el.previousElementSibling?.querySelector('a')?.focus({ preventScroll: true });
    const gap = `-${getComputedStyle(el.parentElement).columnGap}`;
    const gone = { width: '0px', marginInlineStart: gap, opacity: 0 };
    const whole = { width: getComputedStyle(el).width, marginInlineStart: '0px', opacity: 1 };
    const light = ({ opacity }) => ({ opacity });
    const way = isThere ? [{ ...gone, ...from }, whole] : [{ ...whole, ...from }, gone];
    on.current = el.animate(prefersReducedMotion() ? way.map(light) : way, { duration: ms('--dur-fold'), easing: token('--ease-calm'), fill: isThere ? 'none' : 'forwards' });
    if (!isThere) on.current.finished.then(() => set((last) => (last.isLeaving ? { ...last, isLeaving: false } : last)), () => {});
  }, [place, isThere]);
  return { isShown: isThere || next.isLeaving, isLeaving: next.isLeaving, said: next.name };
}
