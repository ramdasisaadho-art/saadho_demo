import { over, under } from '#lib/around.js';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

/** What lib/unfold.js is told, so that it leaves the page where it is: that is done here. */
export const STAYS = { top: () => -Infinity };

/**
 * Something is folded, or becomes shorter, whose beginning may be out of sight above: then the page is brought back to it, and everything on the
 * page glides there together while the thing folds. So nothing stands at once where a moment ago was something else.
 * el:   it;  below: how far under the header it begins then, in px
 * act:  folds it: unfold(…, STAYS), which moves what is under it by `transform`; here all is moved by `translate`
 */
export function comesBack(el, below, act) {
  const was = el.offsetHeight;
  act();
  const { top } = el.getBoundingClientRect();
  const by = Math.round(px('--nav-h') + below - top);
  if (by <= 0 || isLonger(el, was)) return;
  window.scrollBy({ top: -by, behavior: 'instant' });
  if (prefersReducedMotion()) return;
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold'), composite: 'add' };
  for (const one of [...over(el), el, ...under(el)]) {
    const { top: is, bottom } = one.getBoundingClientRect();
    // (Only what is seen of it, on the way)
    if (bottom > 0 && is - by < window.innerHeight) one.animate({ translate: [`0 ${-by}px`, '0 0'] }, way);
  }
}
const isLonger = (el, was) => el.offsetHeight > was;
