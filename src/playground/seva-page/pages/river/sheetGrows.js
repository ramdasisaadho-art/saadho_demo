import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

// The sheet of each row that is on its way just now
const going = new WeakMap();
/** How much of the sheet's foot is cut off just now. */
const cutOf = (row) => parseFloat(getComputedStyle(row, '::after').clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;

/**
 * The sheet of paper under a row goes along with the edge of what unfolds in it, down or up, at the pace of lib/unfold.js. A press halfway
 * turns it round.
 * The paper is the row's ::after, cut to where the edge is; its shadow the ::before, which is scaled to it (a shadow would be cut off
 * with the paper). Both are as tall as the row and --sheet-more (river-role.css).
 * row: the row's element;  act: unfolds something in it
 */
export function sheetGrows(row, act) {
  const more = '--sheet-more';
  const seen = row.offsetHeight + px(more, row) - cutOf(row);
  going.get(row)?.forEach((one) => one.cancel());
  row.style.removeProperty(more);
  act();
  // Reduced motion: it is there at once, and comes by light
  if (prefersReducedMotion()) return;
  const to = row.offsetHeight;
  const high = Math.max(seen, to);
  row.style.setProperty(more, `${high - to}px`);
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  const cut = (at) => `inset(0px 0px ${high - at}px 0px round ${token('--r-lg')})`;
  const paper = row.animate({ clipPath: [cut(seen), cut(to)] }, { ...way, pseudoElement: '::after' });
  const shade = row.animate({ transform: [`scaleY(${seen / high})`, `scaleY(${to / high})`] }, { ...way, pseudoElement: '::before' });
  going.set(row, [paper, shade]);
  paper.onfinish = () => row.style.removeProperty(more);
}
