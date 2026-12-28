import { readPace } from './pace.js';

/*
  Waiting for motion to finish, instead of keeping timers in step with the CSS.

  Script that must act "once the card has folded" or "once the ripple has drained" asks
  the browser what is actually running, so the CSS stays the one place timings live:
  change a duration there and the script follows. Under reduced motion, what no longer
  moves has nothing to wait for, so nothing waits.

  Each resolves once every CSS transition (or keyframe animation) running right now on
  `el`, inside it, or on its pseudo-elements, has finished or been cancelled. Call it
  after the change that starts them has rendered (in an effect).

  `only` narrows what counts, when unrelated motion may be running in there too
  (e.g. only the lines fading out, not a field's focus colour):
    afterTransitions(form, (t) => t.transitionProperty === 'opacity')

  In an effect, onceDone() then does what is to follow, unless one has left meanwhile.
*/

const endless = (a) => a.effect?.getComputedTiming().endTime === Infinity;

function settle(el, kind, only) {
  if (!el?.getAnimations) return Promise.resolve();
  const running = el
    .getAnimations({ subtree: true })
    .filter((a) => a instanceof kind && !endless(a) && (!only || only(a)));
  return Promise.allSettled(running.map((a) => a.finished)).then(() => {});
}

/** Once the CSS transitions now running on (and in) `el` are done. */
export const afterTransitions = (el, only) => settle(el, CSSTransition, only);

/** Once the CSS keyframe animations now running on (and in) `el` are done. */
export const afterAnimations = (el, only) => settle(el, CSSAnimation, only);

/** Once the page one came from has melted into this one (layouts/page-fade.css), or its picture has come over (wayOver.js); at once where nothing does. */
export const pageHasCome = () =>
  document.activeViewTransition?.finished.catch(() => {}) ??
  // (A browser that doesn't say it has one)
  afterAnimations(document.documentElement, ({ effect }) => effect.pseudoElement?.startsWith('::view-transition'));

/**
 * Does something once that is over, unless one has left before: what it returns is the effect's own cleanup.
 *
 *   useEffect(() => {
 *     if (!isGoing) return undefined;
 *     return onceDone(afterTransitions(card.current), () => setGone(true));
 *   }, [isGoing]);
 *
 * over: a promise: afterTransitions(), afterAnimations(), an animation's `finished` (cancelled, nothing follows)
 */
export function onceDone(over, act) {
  let isHere = true;
  over.then(() => isHere && act(), () => {});
  return () => {
    isHere = false;
  };
}

/** Once the browser has drawn what was changed just now. */
export const drawn = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

/** Whether someone has asked for reduced motion (for motion run from script; in React, useReducedMotion of hooks.js). */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A motion token as script needs it, so its value stays in tokens.css: a curve, or a duration in ms. */
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const ms = (name) => readPace(token(name)).ms;

/** A length written in px, as script needs it: px('--nav-h'), or one of an element's own, px('--row', card). 0 where there is none. */
export const px = (name, el = document.documentElement) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;

/** Something comes up by its light where it stands: what takes the place of a way, under reduced motion. Returns the animation. */
export const comesUp = (el) => el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
