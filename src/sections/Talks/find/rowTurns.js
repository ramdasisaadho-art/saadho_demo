import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How long a word takes to its place, in ms. */
const GOES = 420;
/** How much later than the one nearest to the press the farthest turns; and how much later than the old word the new one comes. */
const SPREAD = 90;
const WAITS = 30;

const middleOf = (el) => {
  const { left, width } = el.getBoundingClientRect();
  return left + width / 2;
};

/**
 * One row of words turns into another in the same place. It is never empty: word by word, from the side of the press
 * on, the one goes as the other comes. Turned on the way, all of it goes on from the light it has.
 * out, comes: the rows' words, as elements
 * at:         where the press was, in px from the window's left
 * running:    what this gave the last time, or nothing.  Returns the motions, to be given again
 * What goes is hidden by its CSS already, and what comes is there: this only shows how.
 */
export function turnRow({ out, comes, at, running = [] }) {
  const moving = new Set(running.filter(({ playState }) => playState !== 'finished').map(({ effect }) => effect.target));
  const all = [...out, ...comes];
  const seen = new Map(all.map((el) => [el, Number(getComputedStyle(el).opacity)]));
  running.forEach((motion) => motion.cancel());
  const far = new Map(all.map((el) => [el, Math.abs(middleOf(el) - at)]));
  const reach = Math.max(1, ...far.values());
  const late = (el) => (SPREAD * far.get(el)) / reach;
  const how = { easing: token('--ease-tone'), fill: 'backwards' };
  return [
    ...out.filter((el) => seen.get(el)).map((el) => el.animate({ opacity: [seen.get(el), 0], visibility: ['visible', 'visible'] }, { ...how, duration: ms('--dur-quick'), delay: late(el) })),
    // Each comes to the light its CSS gives it
    ...comes.map((el) => el.animate([{ opacity: moving.has(el) ? seen.get(el) : 0, offset: 0 }], { ...how, duration: ms('--dur'), delay: moving.has(el) ? 0 : WAITS + late(el) })),
  ];
}

/**
 * A word that was pressed is seen to go to the place where it stands from now on, and arrives as the word there comes
 * to light.
 * word: the element pressed;  to(): the one it becomes, asked for once the page has changed;  layer: what holds both,
 *       which is positioned and cuts nothing off
 */
export function carryWord(word, to, layer) {
  if (prefersReducedMotion()) return;
  const box = word.getBoundingClientRect();
  const { font, color, letterSpacing } = getComputedStyle(word);
  requestAnimationFrame(() => {
    const there = to();
    if (!there) return;
    const [home, end] = [layer.getBoundingClientRect(), there.getBoundingClientRect()];
    const going = document.createElement('span');
    going.textContent = word.textContent;
    going.setAttribute('aria-hidden', 'true');
    Object.assign(going.style, { position: 'absolute', left: `${box.left - home.left}px`, top: `${box.top - home.top}px`, font, color, letterSpacing, whiteSpace: 'nowrap', pointerEvents: 'none' });
    layer.append(going);
    const how = { duration: GOES, easing: token('--ease-calm') };
    // It isn't seen twice
    word.animate({ opacity: [0, 0] }, GOES);
    const by = `${end.left - box.left}px ${end.top + end.height / 2 - box.top - box.height / 2}px`;
    const inks = getComputedStyle(there).color;
    going.animate({ translate: ['0 0', by] }, how).finished.finally(() => going.remove());
    going.animate({ opacity: [1, 1, 0], color: [color, color, inks], offset: [0, 0.6, 1] }, { duration: GOES, fill: 'forwards' });
    there.animate({ opacity: [0, 0, 1], offset: [0, 0.6, 1] }, { duration: GOES });
  });
}
