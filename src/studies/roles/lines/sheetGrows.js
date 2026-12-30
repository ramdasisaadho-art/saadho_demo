import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';

// What each sheet is on just now, and each part's words
const going = new WeakMap();
const lit = new WeakMap();
/** How much of the sheet's foot is cut off just now. */
const cutOf = (sheet) => parseFloat(getComputedStyle(sheet, '::after').clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;

/**
 * Something unfolds on the sheet of paper under a role's line, or folds (lib/unfold.js), and the sheet goes along with its edge, down or up. A press halfway
 * turns it round.
 * The paper is the sheet's ::after, cut to where the edge is; its shadow the ::before, which is scaled to it (a shadow would be cut off with the
 * paper). Both are as tall as the element and --sheet-more (role-line.css).
 * sheet: the line's data-line="sheet";  part: what unfolds, with one element in it, its words;  change, how: as unfold has them
 */
export function sheetGrows(sheet, part, change, how) {
  const more = '--sheet-more';
  const words = part.firstElementChild;
  const light = words.checkVisibility() ? getComputedStyle(words).opacity : 0;
  const seen = sheet.offsetHeight + px(more, sheet) - cutOf(sheet);
  going.get(sheet)?.forEach((one) => one.cancel());
  lit.get(words)?.cancel();
  sheet.style.removeProperty(more);
  unfold(part, change, how);
  // Reduced motion: it is there at once, and comes by light
  if (prefersReducedMotion()) return;

  const to = sheet.offsetHeight;
  const high = Math.max(seen, to);
  sheet.style.setProperty(more, `${high - to}px`);
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  const cut = (at) => `inset(0px 0px ${high - at}px 0px round ${token('--r-lg')})`;
  const paper = sheet.animate({ clipPath: [cut(seen), cut(to)] }, { ...way, pseudoElement: '::after' });
  const shade = sheet.animate({ transform: [`scaleY(${seen / high})`, `scaleY(${to / high})`] }, { ...way, pseudoElement: '::before' });
  going.set(sheet, [paper, shade]);

  // The words come up by their light a moment after the edge has gone over them, so that no line is seen cut in two, nor under Apply as that goes
  // down over it. As they are folded away, their light goes first
  const tone = { easing: token('--ease-tone'), fill: 'both' };
  const comes = to > seen;
  const lights = words.animate({ opacity: [light, comes ? 1 : 0] }, comes ? { ...tone, duration: ms('--dur-slow'), delay: ms('--dur-go') } : { ...tone, duration: ms('--dur-draw') });
  lit.set(words, lights);
  paper.onfinish = () => {
    sheet.style.removeProperty(more);
    // (They aren't drawn any more)
    if (!comes) lights.cancel();
  };
  if (comes) lights.onfinish = () => lights.cancel();
}
