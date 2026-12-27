import { layFor, likenessOf, move, travels } from './leaf.js';

const middle = ({ top, height }) => top + height / 2;

/** What a name may have from what it stands in, which it leaves. */
const LETTERS = ['color', 'fontFamily', 'fontSize', 'fontWeight', 'fontVariantNumeric', 'lineHeight', 'letterSpacing'];

/** A part of what is pressed as it is now, its name for one: { likeness, was: its place on the screen, letters: how they are set }. */
export function partOf(part) {
  const likeness = likenessOf(part);
  // The line that shows which one the hand is on
  likeness.querySelectorAll('.brush-line').forEach((line) => line.remove());
  const style = getComputedStyle(part);
  return { likeness, was: part.getBoundingClientRect(), letters: Object.fromEntries(LETTERS.map((one) => [one, style[one]])) };
}
/** …all of them that are named (data-becomes), by their names. */
export const partsOf = (el) => Object.fromEntries([...el.querySelectorAll('[data-becomes]')].map((part) => [part.dataset.becomes, partOf(part)]));

/**
 * What was pressed becomes what stands over its films. The name goes up first and then along, so that it is out of their way
 * soon, and grows smaller as it goes: the large letters give way to the small ones in flight, so both are sharp. The line is
 * drawn out from its own length to the page's; what wasn't there before comes by light.
 * from:   the parts as they were (partsOf);  head: what they become, whose parts have the same names
 * within: what the letters lie in on their way, a positioned element
 * by:     how far the page was moved since
 * Reduced motion: all of it comes by light, where it is
 */
export function becomes(from, head, within, by = 0) {
  // Where all of it stands, before any of it moves
  const { left, top } = within.getBoundingClientRect();
  const parts = [...head.querySelectorAll('[data-becomes]')].map((to) => [to, to.getBoundingClientRect()]);
  // Over the leaf that uncovers the films (leaf.css); and a name that flies past the pointer isn't one it is near
  move(head, { zIndex: [2, 2], pointerEvents: ['none', 'none'] }, '--dur-bloom', '--ease');
  for (const [to, is] of parts) {
    const name = to.dataset.becomes;
    const old = from[name];
    if (!old || !travels()) {
      move(to, { opacity: [0, 1] }, '--dur-bloom', '--ease-tone');
      continue;
    }
    const x = old.was.left - is.left;
    const up = { translate: [`0 ${middle(old.was) + by - middle(is)}px`, '0 0'] };
    const along = (a, b) => ({ transformOrigin: ['0 50%', '0 50%'], transform: [`translateX(${x}px) scale(${a})`, `translateX(0) scale(${b})`] });
    const goes = (el, a, b) => [move(el, up, '--dur-unfold', '--ease', { fill: 'both' }), move(el, along(a, b), '--dur-bloom', '--ease-unfold', { fill: 'both' })];
    // Told otherwise there ("Mar", "March 2026"), they are only as high
    const isSame = name !== 'name' || old.likeness.textContent === to.textContent;
    const size = isSame ? old.was.width / is.width : old.was.height / is.height;
    if (name !== 'name') {
      goes(to, name === 'rule' ? `${size}, 1` : size, 1).forEach((one) => one.finished.then(() => one.cancel(), () => {}));
      continue;
    }
    const large = old.likeness;
    large.removeAttribute('data-goes');
    large.classList.add('rest-letters');
    Object.assign(large.style, old.letters, { position: 'absolute', top: `${middle(is) - old.was.height / 2 - top}px`, left: `${is.left - left}px` });
    within.append(large);
    const flight = [...goes(large, 1, 1 / size), move(large, { opacity: [1, 1, 0, 0], offset: [0, 0.3, 0.6, 1] }, '--dur-bloom', '--ease-tone')];
    layFor(within, large, flight);
    const lands = [...goes(to, size, 1), move(to, { opacity: [0, 0, 1, 1], offset: [0, 0.25, 0.5, 1] }, '--dur-bloom', '--ease-tone', { fill: 'both' })];
    lands.forEach((one) => one.finished.then(() => one.cancel(), () => {}));
  }
}
