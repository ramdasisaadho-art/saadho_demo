import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How long the glass takes to its new place and width, in ms. */
const GOES = 420;
/** How much later than the one nearest to the press the farthest turns; and how much later than the old word the new one comes. */
const SPREAD = 90;
const WAITS = 30;

const boxOf = (el) => el.getBoundingClientRect();
const middleOf = ({ left, width }) => left + width / 2;

/**
 * One row of words turns into another in the same place. It is never empty: word by word, from the side of the press
 * on, the one goes as the other comes. Where the words lie on glass, the glass stays: it goes from the shape it has in
 * the one row to the one it has in the other, and both words go along with it. Turned on the way, all of it goes on from
 * where it is seen.
 * out, comes: the rows' parts, [{ words: [elements], glass: element, pair }]; two of one `pair` have one glass
 *             What a part is besides its glass is among its `words`: the light in a lit bead too. Each comes to the
 *             light its CSS gives it
 * at:         where the press was, in px from the window's left
 * running:    what this gave the last time, or nothing.  Returns the motions, to be given again
 * What goes is hidden by its CSS already, and what comes is there: this only shows how.
 */
export function turnRow({ out, comes, at, running = [] }) {
  const moving = new Set(running.filter(({ playState }) => playState !== 'finished').map(({ effect }) => effect.target));
  const all = [...out, ...comes].flatMap(({ words, glass }) => [...words, glass].filter(Boolean));
  const seen = new Map(all.map((el) => [el, { box: boxOf(el), light: Number(getComputedStyle(el).opacity) }]));
  running.forEach((motion) => motion.cancel());
  const home = new Map(all.map((el) => [el, boxOf(el)]));
  const tone = token('--ease-tone');
  const goes = { duration: GOES, easing: token('--ease-calm') };
  const travels = !prefersReducedMotion();
  const reach = Math.max(1, ...[...home.values()].map((box) => Math.abs(middleOf(box) - at)));
  const late = (el) => (SPREAD * Math.abs(middleOf(home.get(el)) - at)) / reach;
  const otherOf = (parts, pair) => parts.find((one) => one.pair === pair)?.glass;
  const motions = [];
  const move = (el, from, to) => travels && Math.abs(from - to) > 0.5 && motions.push(el.animate({ transform: [`translateX(${from}px)`, `translateX(${to}px)`] }, goes));

  for (const { words, glass, pair } of out) {
    const to = glass && otherOf(comes, pair);
    for (const el of to || !glass ? words : [...words, glass]) {
      const { light, box } = seen.get(el);
      if (!light) continue;
      motions.push(el.animate({ opacity: [light, 0], visibility: ['visible', 'visible'] }, { duration: ms('--dur-quick'), delay: late(el), easing: tone, fill: 'backwards' }));
      if (to) move(el, box.left - home.get(el).left, middleOf(home.get(to)) - middleOf(home.get(glass)));
    }
  }
  for (const { words, glass, pair } of comes) {
    const from = glass && otherOf(out, pair);
    for (const el of words) {
      const { light, box } = seen.get(el);
      const turns = moving.has(el);
      motions.push(el.animate([{ opacity: turns ? light : 0, offset: 0 }], { duration: ms('--dur'), delay: turns ? 0 : WAITS + late(el), easing: tone, fill: 'backwards' }));
      if (from) move(el, turns ? box.left - home.get(el).left : middleOf(seen.get(from).box) - middleOf(home.get(glass)), 0);
    }
    if (glass && !from) motions.push(glass.animate({ opacity: [0, 1] }, { duration: ms('--dur'), easing: tone }));
    if (!from || !travels) continue;
    // Its shape itself changes: scaled, its round ends would be bent
    const [was, now] = [seen.get(from).box, home.get(glass)];
    motions.push(glass.animate({ left: [`${was.left - now.left}px`, '0px'], right: ['auto', 'auto'], width: [`${was.width}px`, `${now.width}px`] }, goes));
  }
  return motions;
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
    const by = `${end.left - box.left}px ${end.top + end.height / 2 - box.top - box.height / 2}px`;
    const inks = getComputedStyle(there).color;
    going.animate({ translate: ['0 0', by] }, how).finished.finally(() => going.remove());
    going.animate({ opacity: [1, 1, 0], color: [color, color, inks], offset: [0, 0.6, 1] }, { duration: GOES, fill: 'forwards' });
    there.animate({ opacity: [0, 0, 1], offset: [0, 0.6, 1] }, { duration: GOES });
  });
}
