import { over, under } from '#lib/around.js';
import { comesUp, ms, prefersReducedMotion, px, token } from '#lib/motion.js';

/** What comes from further down than the window's foot sets out so far under it, in px, and what goes there ends so: nothing has a longer way than one sees. */
const UNDER = 40;
/** How much shorter the paper is than its element, over it and under it together, in px (role-line.css). */
const INSET = 8;

// What each sheet is on just now: how to end it
const going = new WeakMap();

const boxOf = (el) => el.getBoundingClientRect();
const topOf = (el) => boxOf(el).top;
/** How much of its foot is cut off just now. */
const cutOf = (el, pseudo) => parseFloat(getComputedStyle(el, pseudo).clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;
/** Where on the screen something ends that is uncovered from its top down, as it is seen. more: how much longer it is just now than its element */
const footOf = (el, more = 0, pseudo) => topOf(el) + el.offsetHeight + more - cutOf(el, pseudo);

/**
 * Something unfolds on the sheet of paper under a role's line, or folds: its words come into sight from the top down, or go from the foot up, the
 * sheet goes along with their edge, and all that is under it makes room. A press halfway turns it round.
 *
 * A sheet may be many windows long. So whatever would come from far off, or go there, sets out from the window's edge, or ends there: in a long one the
 * edge is no faster than in a short one. And where the page is taken back to the line as it closes, the words stay where they are and lose their
 * light, while the row comes down from the window's head and the sheet's edge up from its foot.
 *
 * The paper is the sheet's ::after, cut to where the edge is; its shadow the ::before, which is scaled to it (a shadow would be cut off with the
 * paper). Meanwhile both are only as tall as they are seen: taller than the element by --sheet-more, or shorter (role-line.css).
 * sheet:     the line's data-line="sheet";  part: what unfolds, with one element in it, its words
 * change():  sets the state, at once (flushSync)
 * goes(foot, isLonger): how far down the page goes with it, in px, or up (less than 0), and all in one movement. foot: where on the screen the sheet
 *            ended before
 */
export function sheetGrows(sheet, part, change, goes) {
  const line = sheet.parentElement;
  const opened = sheet.querySelector('[data-line="opened"]');
  const words = part.firstElementChild;
  const bars = [...sheet.querySelectorAll('[data-line="bar"]')];
  const below = under(line);
  const isSeen = words.checkVisibility();
  const light = isSeen ? getComputedStyle(words).opacity : 0;
  const places = () => ({ line: topOf(line), words: topOf(words), bars: bars.map(topOf) });
  const was = { ...places(), foot: footOf(sheet, px('--sheet-more', sheet), '::after'), part: footOf(part) };
  const wasSeen = was.part - topOf(part);
  going.get(sheet)?.();

  change();
  const to = part.offsetHeight;
  const isLonger = to > wasSeen;
  const by = goes(was.foot, isLonger);
  // (At once: the way there is drawn here)
  if (by) window.scrollBy({ top: by, behavior: 'instant' });
  if (prefersReducedMotion()) {
    if (isLonger) comesUp(part);
    return;
  }

  // As it shortens, its stylesheet keeps in sight what is on its way out
  let high = to;
  if (!isLonger) {
    part.setAttribute('data-folds', '');
    high = part.offsetHeight;
    part.style.marginBottom = `${parseFloat(getComputedStyle(part).marginBottom) + to - high}px`;
  }
  const now = places();
  const at = { sheet: topOf(sheet), part: topOf(part) };
  const foot = at.sheet + sheet.offsetHeight;
  const inSight = (y) => Math.min(y, window.innerHeight + UNDER);
  // From where the line comes: from no further up than that its words' edge is at the window's head
  const from = Math.max(was.line - now.line, Math.min(0, -at.part));

  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  const runs = [];
  const moves = (el, [a, b]) => (Math.abs(a) > 0.5 || Math.abs(b) > 0.5) && runs.push(el.animate({ translate: [`0 ${a}px`, `0 ${b}px`] }, { ...way, composite: 'add' }));

  // ---------- The paper, and all that is over it and under it ----------
  const edge = [inSight(was.foot), inSight(foot)];
  const tall = [edge[0] - at.sheet - from, edge[1] - at.sheet];
  const whole = Math.max(...tall);
  sheet.style.setProperty('--sheet-more', `${whole - sheet.offsetHeight}px`);
  const paper = sheet.animate({ clipPath: tall.map((h) => `inset(0px 0px ${whole - h}px 0px round ${token('--r-lg')})`) }, { ...way, pseudoElement: '::after' });
  runs.push(paper, sheet.animate({ transform: tall.map((h) => `scaleY(${(h - INSET) / (whole - INSET)})`) }, { ...way, pseudoElement: '::before' }));
  // Meanwhile the browser is not to hold the page by one of those that move
  runs.push(document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, way));
  for (const one of [...over(line), line]) moves(one, [from, 0]);
  for (const one of below) moves(one, edge.map((y) => y - foot));

  // ---------- The words ----------
  const isCut = (el, height, ends) => runs.push(el.animate({ clipPath: ends.map((h) => `inset(0px -100vw ${height - Math.max(h, 0)}px -100vw)`) }, way));
  isCut(part, high, [inSight(was.part) - at.part - from, inSight(at.part + to) - at.part]);
  // (All of them end with the paper)
  if (part !== opened) {
    const own = foot - boxOf(opened).bottom + topOf(opened);
    isCut(opened, opened.offsetHeight, [edge[0] - own - from, edge[1] - own]);
  }
  // The page is taken away from under them, and they stay
  const stay = isSeen && by < 0 ? was.words - now.words : 0;
  if (stay) moves(words, [stay - from, stay]);
  // (What keeps to the window's foot stays there by itself)
  bars.forEach((bar, i) => {
    if (!isSeen && part.contains(bar)) return;
    const held = was.bars[i] - now.bars[i] - (stay || from);
    moves(bar, [held, stay ? held : 0]);
  });
  // They come up by their light a moment after the edge has gone over them, so that no line is seen cut in two, nor under Apply as that goes
  // down over it. As they are folded away, their light goes first
  const tone = { easing: token('--ease-tone'), fill: 'both' };
  const lights = words.animate({ opacity: [light, isLonger ? 1 : 0] }, isLonger ? { ...tone, duration: ms('--dur-slow'), delay: ms('--dur-go') } : { ...tone, duration: ms('--dur-draw') });

  const isDone = () => {
    sheet.style.removeProperty('--sheet-more');
    part.style.marginBottom = '';
    part.removeAttribute('data-folds');
    // (Folded away, they aren't drawn any more)
    if (!isLonger) lights.cancel();
  };
  paper.onfinish = isDone;
  if (isLonger) lights.onfinish = () => lights.cancel();
  going.set(sheet, () => {
    for (const one of [...runs, lights]) one.cancel();
    isDone();
    going.delete(sheet);
  });
}
