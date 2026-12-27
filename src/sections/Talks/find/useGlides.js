import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/** What was pressed stands at least this far from the edges of what it slides in, in px. */
const CLEAR = 14;

/**
 * As one of several parts unfolds and another folds, everything under them glides to its new place from where it is seen,
 * and what unfolds is uncovered as far as there is room for it. So nothing jumps, and nothing lies over anything,
 * turned on the way too.
 * whole:   a ref to what they stand in. What moves in it is marked `data-glides`; in the one that is open, `data-open`, what
 *          unfolds is `data-unfolds`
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
    const hasRoom = room && room.scrollHeight <= room.clientHeight;

    const pace = paceOf(whole.current, '--opens');
    const how = { duration: pace.ms, easing: pace.css };
    const all = partsOf();
    const by = all.map((el) => (was.has(el) ? was.get(el) - topOf(el) : 0));
    all.forEach((el, i) => {
      if (Math.abs(by[i]) > 0.5) running.current.push(el.animate({ transform: [`translateY(${by[i]}px)`, 'none'] }, how));
    });
    // The room it has not yet: as far as what stands under it still lies over it
    const at = all.indexOf(open);
    const next = at < 0 ? all.indexOf(follows?.current) : at + 1;
    const covered = next < 0 || next >= all.length ? 0 : (by[at] ?? 0) - by[next];
    if (open && covered > 0.5) running.current.push(open.querySelector('[data-unfolds]').animate({ clipPath: [`inset(0 -20px ${covered}px)`, 'inset(0 -20px 0)'] }, how));

    // What it slides in is as low at once as it is going to be, and would cut off what is still under that
    if (!hasRoom || !running.current.length) return;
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
