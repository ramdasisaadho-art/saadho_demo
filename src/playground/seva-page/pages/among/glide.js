import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

// The glide each thing is on: the next takes it from where it is seen
const gliding = new WeakMap();

/** How far down the window what one is brought to begins: under the header. */
const roof = () => px('scroll-padding-top') || px('--nav-h');

/** How such a movement goes: its time is a token. */
export const howItGoes = (lasts) => ({ duration: ms(lasts), easing: token('--ease-unfold') });

/**
 * Things glide from where they are seen to where a change has put them, and what was pressed keeps its place on the screen: where all that is
 * over it grew longer or shorter, the page is moved by as much at once.
 * things:  all that may move; one that stands in another of them is carried by that one, and glides only as far as it goes by itself
 * change:  sets the state, at once (flushSync)
 * keeps:   what was pressed, if its place is to be kept; it is never left over the window's top
 * comes:   asked once the change is made: what is new, and where it is to come from: [[element, { left, top }]]
 * lasts:   how long, a token
 * Reduced motion: everything is in its new place at once.
 */
export function glide(things, change, { keeps, comes = () => [], lasts = '--dur-unfold' } = {}) {
  const placeOf = (el) => el.getBoundingClientRect();
  const top = keeps && Math.max(placeOf(keeps).top, roof());
  const seen = new Map(things.map((el) => [el, placeOf(el)]));
  things.forEach((el) => gliding.get(el)?.cancel());
  change();
  if (keeps) window.scrollBy({ top: placeOf(keeps).top - top, behavior: 'instant' });
  if (prefersReducedMotion()) return;
  comes().forEach(([el, at]) => seen.set(el, at));
  const now = new Map([...seen.keys()].map((el) => [el, placeOf(el)]));
  const by = (el, side) => seen.get(el)[side] - now.get(el)[side];
  const how = howItGoes(lasts);
  // Meanwhile the browser is not to hold the page by one of those that glide
  document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, how);
  for (const el of seen.keys()) {
    let holder = el.parentElement;
    while (holder && !seen.has(holder)) holder = holder.parentElement;
    const x = by(el, 'left') - (holder ? by(holder, 'left') : 0);
    const y = by(el, 'top') - (holder ? by(holder, 'top') : 0);
    const { height } = now.get(el);
    // (With what the page may be brought on by meanwhile)
    const isInSight = [seen, now].some((all) => all.get(el).top < window.innerHeight * 1.8 && all.get(el).top + height > 0);
    if ((Math.abs(x) < 0.5 && Math.abs(y) < 0.5) || !isInSight) continue;
    gliding.set(el, el.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, how));
  }
}

/** What opened is brought whole into the window, as far as its top allows: over the window's foot (and the phone's bar there), and under the header. */
export function bringIn(el, room = 16) {
  const { top, bottom } = el.getBoundingClientRect();
  const bar = document.querySelector('.tabbar')?.offsetHeight ?? 0;
  const by = Math.min(bottom + room + bar - window.innerHeight, top - roof());
  if (by > 1) window.scrollBy({ top: by, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
}
