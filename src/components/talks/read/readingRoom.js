import { prefersReducedMotion, token } from '#lib/motion.js';

/*
  The room a talk's lines are read in: what is left of the screen under the header, or the film while that stays, and over
  the bottom bar (the line's scroll-margin).
*/

/** Where in the room a line that is brought into it comes to rest: a little way down, so the one before it is seen. */
const REST = 0.18;
/** Further than this many rooms away, it is there at once: a long way run through is only a blur. */
const FAR = 3;

function roomOf(line) {
  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(line);
  return { top: parseFloat(scrollMarginTop), bottom: window.innerHeight - parseFloat(scrollMarginBottom) };
}

/** A line by its number: the list's own child, or, where the lines stand inside passages, the one that says so (data-line). */
export const lineIn = (list, n) => list?.querySelector(`[data-line="${n}"]`) ?? list?.children[n];

/** Whether a line can be seen: its beginning within the first `part` of the room. */
export function isInSight(line, part = 1) {
  const { top, bottom } = roomOf(line);
  const at = line.getBoundingClientRect();
  return at.bottom > top + 8 && at.top < top + (bottom - top) * part;
}

/** Whether a line can be seen, but for the film that has come to stay over it. */
export function isUnderFilm(line) {
  const { top, bottom } = line.getBoundingClientRect();
  return bottom > parseFloat(token('--nav-h')) && top < roomOf(line).top;
}

let gliding = null;
const BY_HAND = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
/** Goes there in so many ms, soft at both ends, unless the reader takes over. */
function glide(from, to, ms) {
  gliding?.();
  const began = performance.now();
  let frame = 0;
  gliding = () => {
    cancelAnimationFrame(frame);
    BY_HAND.forEach((name) => window.removeEventListener(name, gliding));
    gliding = null;
  };
  BY_HAND.forEach((name) => window.addEventListener(name, gliding, { passive: true }));
  const go = (now) => {
    const part = Math.min(1, Math.max(0, (now - began) / ms));
    window.scrollTo({ top: from + ((to - from) * (1 - Math.cos(Math.PI * part))) / 2, behavior: 'instant' });
    if (part < 1) frame = requestAnimationFrame(go);
    else gliding?.();
  };
  frame = requestAnimationFrame(go);
}

/** Brings a line into sight, softly; at once if asked, from far away, or for someone who wants no motion.
    pace: in so many ms, else as the browser does it */
export function bring(line, { atOnce = false, pace } = {}) {
  const { top, bottom } = roomOf(line);
  const by = line.getBoundingClientRect().top - top - (bottom - top) * REST;
  const isFar = Math.abs(by) > (bottom - top) * FAR;
  // Told as a place, not as a way to go: Safari adds the ways it is told in one moment together
  const at = window.scrollY;
  const isStep = atOnce || isFar || prefersReducedMotion();
  if (pace && !isStep) return glide(at, at + by, pace);
  gliding?.();
  window.scrollTo({ top: at + by, behavior: isStep ? 'instant' : 'smooth' });
}

/** Watches whether a line is in sight, or `what` in the first `part` of the room of that line: tell(boolean). Returns what ends it. */
export function watchSight(line, tell, what = line, part = 1) {
  const room = roomOf(line);
  const { top } = room;
  const bottom = top + (room.bottom - top) * part;
  const io = new IntersectionObserver(([e]) => tell(e.isIntersecting), {
    rootMargin: `${-Math.round(top)}px 0px ${-Math.round(window.innerHeight - bottom)}px 0px`,
  });
  io.observe(what);
  return () => io.disconnect();
}
