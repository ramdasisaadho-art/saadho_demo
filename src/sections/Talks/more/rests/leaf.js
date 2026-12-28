import { over, under } from '#lib/around.js';
import { ms, token } from '#lib/motion.js';
import './leaf.css';

/*
  The leaf of the page's paper that glides down and uncovers what comes: what the press at a threshold (opens.js) and the leap
  to another time (leaves.js) have in common.
*/

/** How high its soft edge is, in px (leaf.css). */
export const EDGE = 170;
/** How far the films are drawn out with it, in px. */
export const DRAWN = 24;
/** More films than are ever in sight. */
const SHOWN = 9;

/** Whatever lies over the page for a while, and moves there: what puts an end to each. */
const passing = new Set();

/** All of that is over at once: the page goes elsewhere, or another movement begins. */
export const endAll = () => [...passing].forEach((end) => end());

/** Whether something is on its way. */
export const isPassing = () => passing.size > 0;

/** An element that lies in `within` until its animations are done. */
export function layFor(within, el, animations) {
  const end = () => {
    passing.delete(end);
    el.remove();
  };
  passing.add(end);
  Promise.allSettled(animations.map((one) => one.finished)).then(end);
  return el;
}

/** An island has no box of its own: what is in it moves, and not the island. What is fixed to the screen is of no page. */
const boxesOf = (all) =>
  all
    .flatMap((one) => (getComputedStyle(one).display === 'contents' ? [...one.children] : one))
    .filter((one) => getComputedStyle(one).position !== 'fixed');
/** What stands on the page under `el`; and over it, from the page's top down. */
export const standsUnder = (el) => boxesOf(under(el));
export const standsOver = (el) => boxesOf(over(el)).reverse();

/** What an element looks like now, for the eye alone: it is there whole from the first, and no film plays in it. */
export function likenessOf(el) {
  const likeness = el.cloneNode(true);
  likeness.inert = true;
  likeness.setAttribute('aria-hidden', 'true');
  [likeness, ...likeness.querySelectorAll('.arrive')].forEach((el) => el.classList.remove('arrive'));
  likeness.querySelectorAll('iframe, video').forEach((film) => film.remove());
  likeness.querySelectorAll('img').forEach((img) => Object.assign(img, { loading: 'eager', decoding: 'sync' }));
  return likeness;
}

/* What it moves by, read together and before anything moves: read in between, each would have the browser work out the page anew */
const TOKENS = ['--dur', '--dur-quick', '--dur-slow', '--dur-unfold', '--dur-bloom', '--ease', '--ease-tone', '--ease-unfold', '--motion'];
let known = null;
function by(name) {
  if (!known) {
    known = Object.fromEntries(TOKENS.map((one) => [one, one.startsWith('--dur') ? ms(one) : token(one)]));
    setTimeout(() => (known = null));
  }
  return known[name];
}

/** Moves an element by tokens: dur, ease; until then it stands as at the start, and after that as its stylesheet says. */
export const move = (el, frames, dur, ease, more) => el.animate(frames, { duration: by(dur), easing: by(ease), fill: 'backwards', ...more });
/** Whether things may travel, or only the light changes. */
export const travels = () => by('--motion') !== '0';

/** What it uncovers is drawn out with it a little way. A second press right after the first opens none of them. */
export function drawOut(films) {
  for (const el of films.slice(0, SHOWN)) {
    move(el, { translate: [`0 ${-DRAWN * travels()}px`, '0 0'], opacity: [0.3 * travels(), 1], pointerEvents: ['none', 'none'] }, '--dur-bloom', travels() ? '--ease-unfold' : '--ease-tone');
  }
}
