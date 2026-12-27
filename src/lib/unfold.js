import { under } from './around.js';
import { ms, prefersReducedMotion, token } from './motion.js';

const boxOf = (el) => el.getBoundingClientRect();
/** How much of its foot is cut off just now. */
const cutOf = (el) => parseFloat(getComputedStyle(el).clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;
// What each is on: another press takes it from where it is seen
const going = new WeakMap();
const play = (el, frames, how) => {
  const one = el.animate(frames, how);
  going.set(el, one);
  return one;
};

/**
 * Something grows longer where it stands, or shorter: its lines come into sight from the top down, or go from the foot up, and
 * all that is under it on the page glides along with its edge. A press halfway turns it round.
 * el:      it;  change(): sets the state, at once (flushSync)
 * top():   how far down the screen it may begin as it grows shorter: the page is moved so that it isn't left out of sight above
 * As it shortens it has data-folds until it is short: its stylesheet keeps in sight then what is on its way out.
 * Reduced motion: everything is in its new place at once, and what came comes up by light.
 */
export function unfold(el, change, { top = () => 0 } = {}) {
  const things = [el, ...under(el)];
  const was = things.map((one) => boxOf(one).top);
  const seen = el.offsetHeight - cutOf(el);
  things.forEach((one) => going.get(one)?.cancel());
  el.style.marginBottom = '';
  el.removeAttribute('data-folds');
  change();
  const to = el.offsetHeight;
  const isLonger = to > seen;
  const out = isLonger ? 0 : top() - boxOf(el).top;
  if (out > 0) window.scrollBy({ top: -out, behavior: 'instant' });
  if (prefersReducedMotion()) {
    el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    return;
  }
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  // Meanwhile the browser is not to hold the page by one of those that glide
  document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, way);
  let high = to;
  if (!isLonger) {
    el.setAttribute('data-folds', '');
    high = el.offsetHeight;
    el.style.marginBottom = `${parseFloat(getComputedStyle(el).marginBottom) + to - high}px`;
  }
  things.forEach((one, i) => {
    if (one === el) return;
    const by = was[i] - boxOf(one).top;
    if (Math.abs(by) > 0.5) play(one, { transform: [`translateY(${by}px)`, 'none'] }, way);
  });
  const by = was[0] - boxOf(el).top;
  const cut = (at) => `inset(0px -100vw ${high - at}px -100vw)`;
  const own = play(el, { clipPath: [cut(seen), cut(to)], transform: [`translateY(${by}px)`, 'none'] }, way);
  own.onfinish = () => {
    el.style.marginBottom = '';
    el.removeAttribute('data-folds');
  };
}
