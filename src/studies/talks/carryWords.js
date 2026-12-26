import { ms, token } from '#lib/motion.js';

/** Farther aside than this, in px, a word doesn't cross the others: it goes by light, and comes with its line. */
const FAR = 300;
/** How deep a word sinks that goes by light, in px. */
const SINKS = 10;
/** The words are there a little before the films: how much of their time a word takes that hardly moves, and one that
    goes as far as they do. So the deepest is never over them. */
const TAKES = [0.8, 0.98];
/** A word that becomes a topic's name is written in other letters: when, of its way, they begin to change. */
const CHANGES = 0.6;
/** The words go first, over the bare paper: when, of their time, the first line comes to light, and the last. */
const LIGHTS = [0.48, 0.7];

const middle = ({ top, height }) => top + height / 2;
const nameIn = (li) => li.querySelector('.word-line__name');
/** The words that stand in the line, but the first: it stays where it is, open or not. */
const wordsOf = (line) => [...line.children].slice(1).filter((li) => !li.hasAttribute('data-out'));
const linesOf = (index) => [...index.querySelectorAll('.subject-list__item')];
/** From one value to another while the way is `from` to `to` of its time done (0…1), still before and after. */
const between = (values, from, to) => [{ opacity: values[0] }, { opacity: values[0], offset: from }, { opacity: values[1], offset: to }, { opacity: values[1] }];

/**
 * The words of a line (WordLine) open into the index: each goes to its own place there, down with the films and
 * aside, and the lines of the index come to light around them as the films have gone by. Closed, all goes the same
 * way back. Called before anything changes, this says where each word is seen, on its way or not, for carryWords:
 *   const before = seeWords(line, index);  …it changes…  carryWords({ before, … })
 */
export function seeWords(line, index) {
  const words = new Map();
  for (const a of index.querySelectorAll('[data-key]')) {
    if (!words.has(a.dataset.key)) words.set(a.dataset.key, { box: a.firstElementChild.getBoundingClientRect(), light: 0 });
  }
  for (const li of wordsOf(line)) {
    const { visibility, opacity } = getComputedStyle(li);
    if (visibility === 'visible') words.set(li.dataset.key, { box: nameIn(li).getBoundingClientRect(), light: Number(opacity) });
  }
  return { words, lines: linesOf(index).map((el) => Number(getComputedStyle(el).opacity)) };
}

/**
 * line:  the words' list;  index: the element the index stands in
 * opens: or closes
 * films: from where to where what stands under the index goes, in px from the index's own top
 * lifts: how far the line itself is moved as it sets out (the page may have been scrolled)
 * pace:  the films' (lib/pace.js)
 * Returns the motions. Once they are over they are to be cancelled: the CSS has it all by then.
 */
export function carryWords({ line, index, before, opens, films, lifts, pace }) {
  const tone = token('--ease-tone');
  const light = { duration: ms('--dur-draw'), easing: tone, fill: 'both' };
  const seen = { visibility: ['visible', 'visible'] };
  const motions = [];

  for (const li of wordsOf(line)) {
    const { key } = li.dataset;
    const place = index.querySelector(`[data-key="${CSS.escape(key)}"] > span`);
    const home = nameIn(li).getBoundingClientRect();
    const was = before.words.get(key) ?? { light: opens ? 1 : 0 };
    const there = place?.getBoundingClientRect();
    if (!place || Math.abs(there.left - home.left) > FAR) {
      const sunk = `translateY(${SINKS}px)`;
      const when = { ...light, delay: opens ? 0 : pace.ms - light.duration };
      motions.push(li.animate({ opacity: [was.light, opens ? 0 : 1], ...seen }, when), li.animate({ transform: opens ? ['none', sunk] : [sunk, 'none'] }, when));
      continue;
    }
    const from = [was.box.left - home.left, middle(was.box) - middle(home) - lifts];
    const to = opens ? [there.left - home.left, middle(there) - middle(home)] : [0, 0];
    const part = Math.min(1, Math.abs((to[1] - from[1]) / (films.to - films.from)));
    const way = { duration: pace.ms * (TAKES[0] + (TAKES[1] - TAKES[0]) * part), easing: pace.css, fill: 'both' };
    motions.push(
      li.animate({ translate: [from, to].map(([x, y]) => `${x}px ${y}px`), ...seen }, way),
    );
    if (place.closest('.subject-list__row')) {
      const when = opens ? [CHANGES, 1] : [0, 1 - CHANGES];
      const turns = { duration: way.duration, fill: 'both' };
      motions.push(li.animate(between([was.light, opens ? 0 : 1], ...when), turns), place.animate(between([1 - was.light, opens ? 1 : 0], ...when), turns));
    } else {
      // While it is on its way its place is empty
      motions.push(place.animate({ visibility: ['hidden', 'hidden'] }, { ...way, duration: pace.ms }));
    }
  }

  // A line comes to light once the films have gone by and the words are all but there, and is gone before they set out
  const { top } = index.getBoundingClientRect();
  linesOf(index).forEach((el, i) => {
    const part = (el.getBoundingClientRect().bottom - top - films.from) / (films.to - films.from);
    const passes = Math.min(Math.max(pace.timeAt(part), LIGHTS[0]), LIGHTS[1]) * pace.ms;
    motions.push(el.animate({ opacity: [before.lines[i] ?? 0, opens ? 1 : 0] }, opens ? { ...light, duration: ms('--dur-release'), delay: passes } : { ...light, duration: ms('--dur-quick') }));
  });
  return motions;
}
