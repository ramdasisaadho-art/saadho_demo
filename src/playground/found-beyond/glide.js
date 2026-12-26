import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { under } from '#studies/talks/settle.js';

const topOf = (el) => el.getBoundingClientRect().top;
const gliding = new WeakMap();

/**
 * Something opens or folds in a list, and all that stands under it glides to its new place, from where it is seen: so
 * a press on the way turns it.
 * list:    what holds it
 * change:  sets the state
 * pace:    the custom property of the list that says it ('--open')
 * holds:   the element that keeps its place on the screen
 * into:    (top) => how far down the screen it should stand instead, if it is to be moved
 * Reduced motion: everything takes its place at once.
 */
export function glide(list, change, { pace, holds, into }) {
  const all = () => [...list.children, ...under(list)];
  const seen = new Map(all().map((el) => [el, topOf(el)]));
  flushSync(change);
  all().forEach((el) => gliding.get(el)?.cancel());
  const stands = seen.get(holds);
  const by = topOf(holds) - (into?.(stands) ?? stands);
  if (Math.abs(by) > 0.5) window.scrollTo({ top: window.scrollY + by, behavior: 'instant' });
  if (prefersReducedMotion()) return;

  const { ms: duration, css: easing } = paceOf(list, pace);
  // Safari would hold the page by one of those that glide, and scroll after it
  document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, duration);
  for (const el of all()) {
    if (!seen.has(el)) continue;
    const from = seen.get(el) - topOf(el);
    if (Math.abs(from) > 0.5) gliding.set(el, el.animate({ transform: [`translateY(${from}px)`, 'none'] }, { duration, easing }));
  }
}

/** Something comes from where it was seen, another size there: `box` is its rectangle then. Returns the animation. */
export function travel(el, box, { duration, easing }) {
  const to = el.getBoundingClientRect();
  return el.animate(
    { transform: [`translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${box.width / to.width})`, 'none'], transformOrigin: ['0 0', '0 0'] },
    { duration, easing, fill: 'backwards' },
  );
}
