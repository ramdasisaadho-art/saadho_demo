import { useCallback, useEffect, useRef, useState } from 'react';
import { useCentre } from '#sections/Gallery/useCentre.js';
import { useMediaQuery } from '#lib/hooks.js';

/** Below this the doors are a row to swipe. door-row.css asks the same */
const TO_SWIPE = '(width < 960px)';
// A swipe on a trackpad: this far sideways (px) opens the next, and it counts as the same swipe until it has been still for this long (ms)
const SWIPED = 40;
const STILL_MS = 140;

/**
 * A row of doors of which one stands open.
 *
 * On a laptop a press opens one, and the way from one to the other is the CSS's (door-row.css). Below 960 the row is scrolled, by a finger, and
 * how far it is scrolled is how far the next door is open: the finger opens it. So there the browser's own scroll does the moving, and useCentre
 * says which one is there.
 *
 * count: how many;  start: the one that is open at first, or null for none (on a laptop: a row to swipe always has one)
 * Returns { at, told, go(i), step(dir), isSwiped, parts: { row, stage, stops }, onKeyDown }
 *   told  the one last come to, for a screen reader (GalleryStatus)
 */
export function useDoorRow(count, start = 0) {
  const isSwiped = useMediaQuery(TO_SWIPE);
  const row = useRef(null);
  const stage = useRef(null);
  const stops = useRef([]);
  const [open, setOpen] = useState(start);
  const [told, setTold] = useState(null);
  const centre = useCentre(row, stops, count);
  const { goTo, step: centreStep } = centre;
  const at = isSwiped ? centre.at : open;

  const go = useCallback(
    (i) => {
      if (isSwiped) return goTo(i);
      setOpen(i);
      setTold(i);
    },
    [isSwiped, goTo],
  );
  const step = useCallback((dir) => (isSwiped ? centreStep(dir) : go(Math.min(Math.max((open ?? -1) + dir, 0), count - 1))), [isSwiped, centreStep, go, open, count]);

  // The scroll opens the doors
  useEffect(() => {
    const [box, doors] = [row.current, stage.current];
    if (!isSwiped) return undefined;
    const draw = () => {
      const way = box.scrollWidth - box.clientWidth;
      const now = way > 0 ? Math.min(Math.max(box.scrollLeft / way, 0), 1) * (count - 1) : 0;
      for (let i = 0; i < count; i++) doors.style.setProperty(`--doors-open-${i}`, Math.max(0, 1 - Math.abs(now - i)).toFixed(4));
    };
    draw();
    box.addEventListener('scroll', draw, { passive: true });
    return () => {
      box.removeEventListener('scroll', draw);
      for (let i = 0; i < count; i++) doors.style.removeProperty(`--doors-open-${i}`);
    };
  }, [isSwiped, count]);

  // On a laptop the row can't be scrolled, but two fingers swipe there too: one swipe, one door
  useEffect(() => {
    if (isSwiped) return undefined;
    const box = row.current;
    let gone = 0;
    let isDone = false;
    let still;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // (or Safari goes a page back)
      clearTimeout(still);
      still = setTimeout(() => {
        gone = 0;
        isDone = false;
      }, STILL_MS);
      gone += e.deltaX;
      if (isDone || Math.abs(gone) < SWIPED) return;
      isDone = true;
      step(Math.sign(gone));
    };
    box.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(still);
      box.removeEventListener('wheel', onWheel);
    };
  }, [isSwiped, step]);

  const onKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const to = { ArrowLeft: Math.max(at - 1, 0), ArrowRight: Math.min((at ?? -1) + 1, count - 1), Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
    // The keyboard goes along with the door it opens
    stage.current.querySelectorAll('[data-door]')[to]?.focus({ preventScroll: true });
  };

  return { at, told: isSwiped ? centre.told : told, go, step, isSwiped, parts: { row, stage, stops }, onKeyDown };
}
