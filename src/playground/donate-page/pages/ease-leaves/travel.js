import { howItGoes } from '#lib/glide.js';
import { prefersReducedMotion } from '#lib/motion.js';

/** What tells that the hand wants the page back. */
const HANDS = ['wheel', 'touchstart', 'keydown'];

let stop = () => {};

/**
 * Takes the page to a place far down it. It is scrolled only where something goes along with the scrolling; over the rest, where the window looks the same all the
 * way, it is there at once. So a press leads to the last cause as calmly as to the next one.
 * to:     where, in px from the page's top;  parts: [[from, to], …], where something is seen to go along
 * isAtOnce: without any way
 * Resolves to whether it got there: a wheel, a finger or a key takes the page back, and it stays where it is then.
 */
export function travel(to, parts, { isAtOnce = false } = {}) {
  stop();
  const set = (top) => window.scrollTo({ top, behavior: 'instant' });
  const from = window.scrollY;
  const goesDown = to > from;
  const legs = parts
    .map(([a, b]) => (goesDown ? [Math.max(a, from), Math.min(b, to)] : [Math.min(b, from), Math.max(a, to)]))
    .filter(([a, b]) => (goesDown ? b - a : a - b) > 1);
  if (!goesDown) legs.reverse();
  if (isAtOnce || prefersReducedMotion() || !legs.length) {
    set(to);
    return Promise.resolve(true);
  }
  return new Promise((done) => {
    let frame = 0;
    let clock = null;
    let is = null;
    const end = (isThere) => {
      cancelAnimationFrame(frame);
      clock?.cancel();
      HANDS.forEach((hand) => window.removeEventListener(hand, leave));
      stop = () => {};
      done(isThere);
    };
    const leave = () => end(false);
    stop = leave;
    HANDS.forEach((hand) => window.addEventListener(hand, leave, { passive: true }));
    const begin = () => {
      const [a, b] = legs[0];
      set(a);
      is = window.scrollY;
      // An animation of nothing: the browser's own reading of a token's time and curve
      clock = new Animation(new KeyframeEffect(null, null, { ...howItGoes('--dur-bloom'), fill: 'forwards' }));
      clock.play();
      const step = () => {
        // Something else has moved the page: that is where it is to be
        if (Math.abs(window.scrollY - is) > 2) return leave();
        const { progress } = clock.effect.getComputedTiming();
        set(a + (b - a) * progress);
        is = window.scrollY;
        if (progress < 1) frame = requestAnimationFrame(step);
        else if (legs.shift() && legs.length) begin();
        else {
          set(to);
          end(true);
        }
        return undefined;
      };
      frame = requestAnimationFrame(step);
    };
    begin();
  });
}
