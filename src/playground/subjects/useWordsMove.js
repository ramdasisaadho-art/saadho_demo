import { useEffect, useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How long a word is on its way, in ms. */
const GOES = 420;
/** Farther than this, in px, only the pressed word goes; another is lost sight of on the way. */
const FAR = 150;
/** Those that go leave first: when the first of the new ones begins, how much later the farthest; how far each comes. */
const FIRST = 110;
const LAST = 130;
const COMES = 12;
/** A word that glides down through other lines has gone through them before their words come: then those wait longer. */
const LINES = 40;
const PASSED = 230;
const FALLS = 360;
/** How far a word that has no place any more leans towards the one that holds it now, in px. */
const LEANS = 8;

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
/** Of the words that could glide, those that do: the pressed one, and those that go a little way and past no other. */
function gliding(was, now, pressed) {
  const could = [...now].filter(([key, one]) => was.has(key) && Math.hypot(...was.get(key).at.map((n, i) => n - one.at[i])) >= 1);
  const goes = could.filter(([key, one]) => key === pressed || Math.hypot(...was.get(key).at.map((n, i) => n - one.at[i])) < FAR);
  const passes = ([a, one], [b, other]) => a !== b && Math.abs(one.at[1] - other.at[1]) < 60 && Math.sign(was.get(a).at[0] - was.get(b).at[0]) !== Math.sign(one.at[0] - other.at[0]);
  return new Set(goes.filter((one) => one[0] === pressed || !goes.some((other) => passes(one, other))).map(([key]) => key));
}

const middle = ({ at, width }) => [at[0] + width / 2, at[1]];

/**
 * Words that stand in a row and in what it opens into are the same words. The pressed one glides to its new place, and
 * so does one that goes a little way and past no other; the rest change by light: what has no place any more leaves
 * first, leaning towards the word that holds it now, then the new ones come, those near the pressed word before the
 * others. Turned on the way, each goes on from where it is seen.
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
    /** It takes no room now, and lies elsewhere: it is held where it was seen while it goes. */
    const leave = (old, to) => {
      const { el } = old;
      old.motions?.forEach((motion) => motion.cancel());
      const quick = { duration: ms('--dur-quick'), easing: tone };
      el.animate({ opacity: [old.light, 0], visibility: ['visible', 'visible'] }, quick);
      const lies = el.getBoundingClientRect();
      const here = [old.at[0] - lies.left - scrollX, old.at[1] - lies.top - scrollY - lies.height / 2];
      const leans = to && !still ? Math.max(-LEANS, Math.min(LEANS, middle(to)[0] - middle(old)[0])) : 0;
      el.animate({ translate: [`${here[0]}px ${here[1]}px`, `${here[0] + leans}px ${here[1]}px`] }, quick);
    };
    for (const [key, old] of was) if (!now.has(key)) leave(old, now.get(into?.(key)));

    const news = [];
    const glides = gliding(was, now, pressed());
    const falls = [...glides].some((key) => Math.abs(was.get(key).at[1] - now.get(key).at[1]) > LINES);

    for (const [key, one] of now) {
      const old = was.get(key);
      const isMoved = old && Math.hypot(...before.words.get(key).at.map((n, i) => n - one.at[i])) >= 1;
      // It changes its place by light, and isn't seen twice
      if (!old || (isMoved && !glides.has(key) && !old.moves)) {
        if (old && old.el !== one.el) leave(old);
        news.push(one);
        continue;
      }
      const by = [old.at[0] - one.at[0], old.at[1] - one.at[1]];
      one.motions = old.motions;
      if (old.el === one.el && !isMoved) continue;
      old.motions?.forEach((motion) => motion.cancel());
      one.motions = [];
      if (still) one.motions.push(one.el.animate({ opacity: [0, 1] }, { duration: ms('--dur-draw'), easing: tone }));
      else one.motions.push(one.el.animate({ translate: [`${by[0]}px ${by[1]}px`, '0 0'] }, { duration: falls ? FALLS : GOES, easing: calm }));
      if (old.light < 0.99) one.motions.push(one.el.animate({ opacity: [old.light, 1] }, { duration: ms('--dur-quick'), easing: tone }));
    }

    // The line it leaves is free at once
    const isLeft = (one) => falls && [...glides].some((key) => was.get(key).at[1] < now.get(key).at[1] - LINES && Math.abs(was.get(key).at[1] - one.at[1]) < LINES / 2);
    const spread = falls ? LAST / 2 : LAST;
    const far = (one) => (from ? Math.hypot(from[0] - middle(one)[0], (from[1] - one.at[1]) * 2) : 0);
    const farthest = Math.max(1, ...news.map(far));
    for (const one of news) {
      const how = { delay: (falls && !isLeft(one) ? PASSED : FIRST) + (spread * far(one)) / farthest, fill: 'backwards' };
      one.motions = [one.el.animate({ opacity: [0, 1] }, { ...how, duration: ms('--dur'), easing: tone })];
      if (still || !from) continue;
      const way = [from[0] - middle(one)[0], from[1] - one.at[1]];
      const part = COMES / Math.max(COMES, Math.hypot(...way));
      one.motions.push(one.el.animate({ translate: [`${way[0] * part}px ${way[1] * part}px`, '0 0'] }, { ...how, duration: ms('--dur-release') - 40, easing: token('--ease') }));
    }

  });
}
