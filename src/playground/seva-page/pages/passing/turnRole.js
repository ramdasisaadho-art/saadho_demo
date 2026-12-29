import { over, under } from '#lib/around.js';
import { comesUp, ms, prefersReducedMotion, px, token } from '#lib/motion.js';

/** How much of the window's height a role that opens is to have at least, below its first line. */
const ROOM = 0.62;

const boxOf = (el) => el.getBoundingClientRect();
const partsOf = (row, name) => (row ? [...row.querySelectorAll(`[data-part="${name}"]`)] : []);
/** Where a role's name lies in its row, how large its letters are, and whether it is one line. */
const nameIn = (row) => {
  const [el] = partsOf(row, 'name');
  const [at, all, { fontSize, lineHeight }] = [boxOf(el), boxOf(row), getComputedStyle(el)];
  return { el, x: at.left - all.left, y: at.top - all.top, size: parseFloat(fontSize), isALine: at.height < 1.5 * parseFloat(lineHeight) };
};
/** The way from one place of the name to another, for the name as it is laid out at `to`. */
const from = (was, to) => `translate(${was.x - to.x}px, ${was.y - to.y}px) scale(${was.size / to.size})`;

// What is under way in a list, and what ends it at once
const going = new WeakMap();

/**
 * One role of the list opens out of its line, and the one that was open goes back into its own, in one movement: all lines glide apart, or
 * together. What was pressed keeps its place on the screen; it rises only if what opens would lie under the window's foot.
 * list: the <ul>;  opens, closes: the key of each, or null;  change(): sets the state, at once (flushSync)
 * Under reduced motion all is in its new place at once, and comes up by light.
 */
export function turnRole(list, { opens, closes }, change) {
  going.get(list)?.();
  const rowOf = (key) => key && list.querySelector(`#${CSS.escape(key)}`);
  const closing = rowOf(closes);
  const wasIn = closing && { name: nameIn(closing), high: closing.offsetHeight };
  // (one that comes by its address may not be in the list before the change)
  const before = rowOf(opens);
  const line = before && { name: nameIn(before), high: before.offsetHeight };
  const seen = new Map([...over(list), ...list.children, ...under(list)].map((el) => [el, boxOf(el).top]));

  change();

  const opening = rowOf(opens);
  const pressed = opening ?? closing;
  if (!pressed?.isConnected) return;
  const nav = px('--nav-h');
  const wasAt = seen.get(pressed) ?? nav;
  let top = Math.max(wasAt, nav);
  if (opening) top = Math.max(nav, Math.min(top, window.innerHeight - Math.min(opening.offsetHeight, window.innerHeight * ROOM)));
  else top = Math.min(top, window.innerHeight * 0.7);
  window.scrollBy({ top: boxOf(pressed).top - top, behavior: 'instant' });

  if (prefersReducedMotion() || !line && opening) {
    if (opening) comesUp(opening);
    return;
  }

  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold'), fill: 'both' };
  const light = { duration: ms('--dur-slow'), easing: token('--ease-tone'), fill: 'both' };
  const quick = { ...light, duration: ms('--dur-quick') };
  const all = [];
  const play = (el, frames, how) => all.push(el.animate(frames, how));
  const [comes, goes] = [{ opacity: [0, 1] }, { opacity: [1, 0] }];
  // Meanwhile the browser is not to hold the page by one of those that glide
  play(document.documentElement, { overflowAnchor: ['none', 'none'] }, way);

  // It is drawn open until it is a line again, and takes no more room than that. Meanwhile a copy of the line comes back over it
  const lineOf = closing && { name: nameIn(closing), high: closing.offsetHeight };
  const glides = lineOf?.name.isALine && wasIn.name.isALine;
  const back = closing && copyOf(closing, glides);
  if (closing) {
    closing.setAttribute('data-folds', '');
    closing.style.marginBottom = `${lineOf.high - closing.offsetHeight}px`;
  }

  for (const [el, was] of seen) {
    if (!el.isConnected) continue;
    const { top: now, height } = boxOf(el);
    const by = was - now;
    const inSight = Math.min(now, was) < window.innerHeight && Math.max(now, was) + height > 0;
    const cut = (high) => `inset(0 0 ${height - high}px 0)`;
    const clipPath = el === opening ? [cut(line.high), cut(height)] : el === closing ? [cut(wasIn.high), cut(lineOf.high)] : null;
    if (el === closing) play(back, { transform: [`translateY(${by}px)`, 'none'] }, way);
    if (inSight && (clipPath || Math.abs(by) > 0.5)) play(el, { transform: [`translateY(${by}px)`, 'none'], ...(clipPath && { clipPath }) }, way);
  }

  if (opening) {
    const to = nameIn(opening);
    if (line.name.isALine && to.isALine) play(to.el, { transform: [from(line.name, to), 'none'] }, way);
    else play(to.el, comes, light);
    partsOf(opening, 'plate').forEach((el) => play(el, comes, light));
    [...partsOf(opening, 'light'), ...partsOf(opening, 'paper')].forEach((el) => play(el, comes, { ...light, delay: ms('--dur-quick') }));
  }
  if (closing) {
    const { el } = lineOf.name;
    if (glides) play(el, { transform: ['none', from(lineOf.name, wasIn.name)] }, way);
    else play(el, goes, quick);
    partsOf(closing, 'plate').forEach((one) => play(one, goes, { ...light, duration: ms('--dur-fold') }));
    // (a name that glides needs its place free until it is nearly there; one that doesn't is back before the photograph is gone)
    play(back, comes, { ...light, duration: way.duration * 0.5, delay: way.duration * (glides ? 0.45 : 0.12) });
    [...partsOf(closing, 'light'), ...partsOf(closing, 'paper')].forEach((one) => play(one, goes, quick));
  }

  const ends = () => {
    going.delete(list);
    all.forEach((one) => one.cancel());
    if (!closing) return;
    back.remove();
    closing.removeAttribute('data-folds');
    closing.style.marginBottom = '';
  };
  going.set(list, ends);
  Promise.all(all.map((one) => one.finished)).then(ends, () => {});
}

/** The line of a role that is closed, as a picture of it over the list, for the eye alone. withoutName: its name is on its own way there. */
function copyOf(row, withoutName) {
  const copy = row.cloneNode(true);
  copy.classList.add('passing-role--back');
  copy.inert = true;
  for (const el of [copy, ...copy.querySelectorAll('[id]')]) el.removeAttribute('id');
  copy.style.top = `${row.offsetTop}px`;
  if (withoutName) partsOf(copy, 'name')[0].style.visibility = 'hidden';
  row.parentElement.append(copy);
  return copy;
}
