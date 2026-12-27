import { ms } from '#lib/motion.js';
import { becomes, partsOf } from './becomes.js';
import { DRAWN, EDGE, drawOut, endAll, layFor, likenessOf, move, standsUnder, travels } from './leaf.js';

const topOf = (el) => el.getBoundingClientRect().top;

/**
 * The list opens at its threshold. The threshold lies on a leaf of the page's paper; pressed, the leaf glides down, with all
 * that stands under it on the page, and uncovers the films from the first row on, in the warm light of its edge. What was
 * pressed stays behind and becomes the name over them (becomes.js). Where the threshold's next place is in sight it goes there,
 * and what it says changes on the way; else it goes out of sight.
 * What was pressed and what stands above stay where they are, and whoever scrolls on meanwhile can: all of it lies on the page.
 *
 * look(place)  before the list grows: how it all stands. place: what holds the threshold, a positioned element
 * opens(place, was, articles, head)  once it has: was, what look() gave; articles, the new films; head, what stands over them
 * Reduced motion: the threshold goes by light, and the films come so
 */
export function look(place) {
  endAll();
  const light = place.querySelector('.foot-rests__light');
  const above = [...place.closest('[data-list]').querySelectorAll('article')].at(-1);
  const { opacity, scale } = light ? getComputedStyle(light) : {};
  return { likeness: likenessOf(place.firstElementChild), parts: partsOf(place), light: { opacity, scale }, top: topOf(place), above: [above, topOf(above)], follow: standsUnder(place).map((el) => [el, topOf(el)]) };
}

export function opens(place, was, articles, head) {
  // They may have taken a while to come: one has scrolled meanwhile, or a year's name came over the films. The last of those tells
  const [above, stood] = was.above;
  const by = above.isConnected ? topOf(above) - stood : 0;
  const top = was.top + by;
  const now = topOf(place);
  // Those that stand beside the last of the others come by light, and the leaf uncovers the rows that are wholly new
  const isBeside = (film) => above.isConnected && topOf(film) < above.getBoundingClientRect().bottom;
  const rows = articles.filter((film) => !isBeside(film));
  const seam = rows.length ? topOf(rows[0]) : now;
  const screen = window.innerHeight;
  const isNear = now < screen;
  // Out of sight, or to its next place
  const far = isNear ? now - top : Math.max(screen - seam, 0) + EDGE;
  const lie = (className, at) => {
    const el = document.createElement('div');
    el.className = className;
    el.style.top = `${at - now}px`;
    return el;
  };
  // Meanwhile the browser is not to hold the page by something that moves
  document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, { duration: ms('--dur-bloom') });
  if (head) becomes(was.parts, head, place, by);
  drawOut(rows);
  for (const film of articles.filter(isBeside)) move(film, { opacity: [0, 1] }, '--dur-bloom', '--ease-tone');

  const old = lie('rest-goes', top);
  old.append(was.likeness);
  const light = old.querySelector('.foot-rests__light');
  if (!travels()) {
    place.append(layFor(place, old, [move(old, { opacity: [1, 0] }, '--dur', '--ease-tone')]));
    return;
  }
  // What was pressed goes by itself
  if (head) old.querySelectorAll('[data-becomes]').forEach((part) => (part.style.visibility = 'hidden'));

  const uncovers = lie('rest-leaf', seam - DRAWN);
  uncovers.style.height = `${(isNear ? now + place.offsetHeight : Math.min(now, seam + 2 * screen)) - seam + DRAWN}px`;
  const leaf = document.createElement('div');
  leaf.className = 'rest-leaf__paper';
  uncovers.append(leaf);
  place.append(uncovers, old);

  const down = (el, from = 0) => move(el, { transform: [`translateY(${from}px)`, `translateY(${from + far}px)`] }, '--dur-bloom', '--ease-unfold');
  layFor(place, uncovers, [down(leaf), move(leaf, { opacity: [1, 1, 0], offset: [0, isNear ? 0.95 : 0.6, 1] }, '--dur-bloom', '--ease-tone')]);
  // The light behind the name opens over the page's width and goes down with the leaf's edge; the words go, those the name passes first
  for (const words of old.querySelectorAll('.foot-rests__press > :not(.foot-rests__light), .foot-rests > :not(.foot-rests__press)')) {
    move(words, { opacity: [1, 0] }, words.matches('.foot-rests__on') ? '--dur-quick' : '--dur-slow', '--ease-tone', { fill: 'both' });
  }
  layFor(place, old, [down(old), ...(light ? [move(light, { scale: [was.light.scale, was.light.scale, '1.9 1.5'], opacity: [was.light.opacity, 1, 0], offset: [0, 0.3, 1] }, '--dur-bloom', '--ease-unfold', { fill: 'both' })] : [])]);
  for (const [el, at] of was.follow) if (at + by < screen) down(el, at + by - topOf(el));
  if (isNear) {
    const next = place.firstElementChild;
    down(next, -far);
    move(next, { opacity: [0, 0, 1], offset: [0, 0.35, 1] }, '--dur-bloom', '--ease-tone');
  }
}
