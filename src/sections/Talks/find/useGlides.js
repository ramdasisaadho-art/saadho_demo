import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/** What was pressed stands at least this far from the edges of what it slides in, in px. */
const CLEAR = 14;

/**
 * As one of several parts unfolds and another folds, everything under them glides to its new place from where it is seen,
 * and what unfolds is uncovered as far as there is room for it. So nothing jumps, and nothing lies over anything,
 * turned on the way too.
 * whole:   a ref to what they stand in. What moves in it is marked `data-glides`; the one that is open says
 *          `data-open`; what unfolds in each is `data-unfolds`
 * follows: a ref to what stands under them all, outside of it, or nothing
 * told:    what decides which is open
 * Where they slide ([data-scrolls]), the one that opens is brought into sight on the way, its beginning first.
 * Where all of it has room, that says `data-moves` meanwhile: its CSS cuts nothing off at its foot then.
 * The pace is what the CSS of `whole` says as --opens. Reduced motion: all is there at once.
 * Returns look(), to be called in the press, before anything changes.
 */
export function useGlides(whole, { follows, told }) {
  const seen = useRef(null);
  const running = useRef([]);
  const partsOf = () => [...whole.current.querySelectorAll('[data-glides]'), follows?.current].filter((el) => el?.offsetParent);

  useLayoutEffect(() => {
    const was = seen.current;
    seen.current = null;
    if (!was) return;
    running.current.forEach((motion) => motion.cancel());
    running.current = [];
    const room = whole.current.closest('[data-scrolls]');
    room?.removeAttribute('data-moves');
    const open = whole.current.querySelector('[data-open]');
    if (open && room) bringIntoSight(open, room);
    if (prefersReducedMotion()) return;
    const pace = paceOf(whole.current, '--opens');
    const how = { duration: pace.ms, easing: pace.css };
    const all = partsOf();
    const now = all.map(topOf);
    all.forEach((el, i) => {
      const by = (was.get(el) ?? now[i]) - now[i];
      if (Math.abs(by) > 0.5) running.current.push(el.animate({ transform: [`translateY(${by}px)`, 'none'] }, how));
      // What unfolds, or folds, has the room between its own beginning and what stands under it
      const lines = el.querySelector('[data-unfolds]');
      const next = all[i + 1];
      if (!lines?.scrollHeight || !was.has(el) || !was.has(next)) return;
      const has = was.get(next) - was.get(el) - lines.offsetTop;
      const covered = lines.offsetHeight - has;
      if (covered > 0.5 || !lines.offsetHeight) running.current.push(lines.animate({ clipPath: [`inset(0 -20px ${covered}px)`, 'inset(0 -20px 0)'] }, how));
    });

    // What it slides in is as low at once as it is going to be, and would cut off what is still under that
    if (!room || !running.current.length || whole.current.getBoundingClientRect().bottom > room.getBoundingClientRect().bottom) return;
    room.setAttribute('data-moves', '');
    Promise.all(running.current.map(({ finished }) => finished)).then(() => room.removeAttribute('data-moves'), () => {});
  }, [whole, follows, told]);

  return () => {
    seen.current = new Map(partsOf().map((el) => [el, topOf(el)]));
  };
}

const topOf = (el) => el.getBoundingClientRect().top;

function bringIntoSight(el, room) {
  if (!el.offsetParent) return;
  const [box, view] = [el.getBoundingClientRect(), room.getBoundingClientRect()];
  const under = box.bottom - view.bottom + CLEAR;
  const over = box.top - view.top - CLEAR;
  if (over < 0) room.scrollTop += over;
  else if (under > 0) room.scrollTop += Math.min(under, over);
}
