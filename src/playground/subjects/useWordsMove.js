import { useEffect, useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How long a word is on its way, in ms; how long it is until the farthest of the new ones begins; how far each comes. */
const GOES = 420;
const LAST = 150;
const COMES = 12;

const translate = (el) => getComputedStyle(el).translate.split(' ').map((n) => parseFloat(n) || 0);

/** Where each word stands in the page, wherever it is on its way: Map(key → { el, at: [left, middle], width }). */
function placesIn(root) {
  const places = new Map();
  for (const el of root.querySelectorAll('[data-key]')) {
    if (el.closest('[data-away]') || places.has(el.dataset.key)) continue;
    const [x = 0, y = 0] = translate(el);
    const { left, top, height, width } = el.getBoundingClientRect();
    places.set(el.dataset.key, { el, at: [left + window.scrollX - x, top + window.scrollY + height / 2 - y], width });
  }
  return places;
}
const middle = ({ at, width }) => [at[0] + width / 2, at[1]];

/**
 * Words that stand in a row and in what it opens into are the same words: one that changes its place glides there,
 * one that is new comes by light, first those near the word that was pressed, and one that has no place any more
 * goes by light, towards the word that holds it now. Turned on the way, each goes on from where it is seen.
 * root: a ref to what holds them all. A word is an element with data-key (it may stand in several places: the one
 *       that isn't within [data-away] is seen). What is [data-away] is hidden by its CSS, and stays there
 * pressed(): the key of the word that was pressed;  into(key): the key of the word that holds this one now
 * told: what of the view decides where they stand: without a change of it nothing glides
 */
export function useWordsMove(root, { pressed, into, told }) {
  const last = useRef(null);
  // A row that is drawn aside takes its words with it
  useEffect(() => {
    const el = root.current;
    const follow = () => {
      for (const [key, { at }] of placesIn(el)) if (last.current?.words.has(key)) last.current.words.get(key).at = at;
    };
    el.addEventListener('scroll', follow, { capture: true, passive: true });
    return () => el.removeEventListener('scroll', follow, { capture: true });
  }, [root]);

  useLayoutEffect(() => {
    const before = last.current;
    const { scrollX, scrollY, innerWidth } = window;
    const now = placesIn(root.current);
    last.current = { words: now, innerWidth, told };
    if (!before || before.told === told || before.innerWidth !== innerWidth) {
      if (before) for (const [key, one] of now) one.motions = before.words.get(key)?.motions;
      return;
    }

    const still = prefersReducedMotion();
    const tone = token('--ease-tone');
    const calm = token('--ease-calm');
    const was = new Map();
    for (const [key, one] of before.words) {
      if (!one.el.isConnected) continue;
      const [x = 0, y = 0] = translate(one.el);
      was.set(key, { ...one, at: [one.at[0] + x, one.at[1] + y], moves: Math.hypot(x, y) > 0.5, light: Number(getComputedStyle(one.el).opacity) });
    }
    const from = now.has(pressed()) ? middle(now.get(pressed())) : null;
    const news = [];

    for (const [key, one] of now) {
      const old = was.get(key);
      if (!old) {
        news.push(one);
        continue;
      }
      const by = [old.at[0] - one.at[0], old.at[1] - one.at[1]];
      one.motions = old.motions;
      if (old.el === one.el && Math.hypot(...before.words.get(key).at.map((n, i) => n - one.at[i])) < 1) continue;
      old.motions?.forEach((motion) => motion.cancel());
      one.motions = [];
      if (still) one.motions.push(one.el.animate({ opacity: [0, 1] }, { duration: ms('--dur-draw'), easing: tone }));
      else one.motions.push(one.el.animate({ translate: [`${by[0]}px ${by[1]}px`, '0 0'] }, { duration: GOES, easing: calm }));
      if (old.light < 0.99) one.motions.push(one.el.animate({ opacity: [old.light, 1] }, { duration: ms('--dur-quick'), easing: tone }));
    }

    const far = (one) => (from ? Math.hypot(from[0] - middle(one)[0], (from[1] - one.at[1]) * 2) : 0);
    const farthest = Math.max(1, ...news.map(far));
    for (const one of news) {
      const how = { delay: 90 + (LAST * far(one)) / farthest, fill: 'backwards' };
      one.motions = [one.el.animate({ opacity: [0, 1] }, { ...how, duration: ms('--dur'), easing: tone })];
      if (still || !from) continue;
      const way = [from[0] - middle(one)[0], from[1] - one.at[1]];
      const part = COMES / Math.max(COMES, Math.hypot(...way));
      one.motions.push(one.el.animate({ translate: [`${way[0] * part}px ${way[1] * part}px`, '0 0'] }, { ...how, duration: ms('--dur-release') - 40, easing: token('--ease') }));
    }

    for (const [key, old] of was) {
      if (now.has(key)) continue;
      const to = !still && now.get(into?.(key));
      const { el } = old;
      old.motions?.forEach((motion) => motion.cancel());
      el.animate({ opacity: [old.light, 0], visibility: ['visible', 'visible'] }, { duration: to ? ms('--dur') : ms('--dur-quick'), easing: tone });
      // It takes no room now, and lies elsewhere: it is held where it was seen
      const lies = el.getBoundingClientRect();
      const here = [old.at[0] - lies.left - scrollX, old.at[1] - lies.top - scrollY - lies.height / 2];
      const there = to ? here[0] + middle(to)[0] - middle(old)[0] : here[0];
      el.animate({ translate: [`${here[0]}px ${here[1]}px`, `${there}px ${here[1]}px`] }, { duration: GOES, easing: calm });
    }
  });
}
