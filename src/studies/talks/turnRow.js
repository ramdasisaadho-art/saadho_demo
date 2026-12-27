import { ms, token } from '#lib/motion.js';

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
