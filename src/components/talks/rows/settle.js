import { flushSync } from 'react-dom';
import { over, under } from '#lib/around.js';
import { laidIn } from '#lib/laidIn.js';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

const seen = (el) => el.getBoundingClientRect();
const part = (card, name) => card.querySelector(`[data-settle="${name}"]`);
/** Where an element is laid in the window, whatever glide it is on. */
function laid(el) {
  const { x, y } = laidIn(el);
  return { x: x - window.scrollX, y: y - window.scrollY };
}

/** A part of a card as it is seen now, part way or not: its place on the card, its cut, its width in the layout. */
function onCard(el) {
  const box = seen(el);
  const on = seen(el.closest('article'));
  return { left: box.left - on.left, top: box.top - on.top, width: box.width, laid: el.offsetWidth, clip: getComputedStyle(el).clipPath };
}

/* What a card's own film and words are doing: another press on that card takes it from there */
const playing = new WeakMap();
const play = (el, ...how) => {
  playing.get(el)?.cancel();
  playing.set(el, el.animate(...how));
  return playing.get(el);
};

/** What lies on a film and keeps its size, and the light each has */
const signsOn = (film, signs) =>
  [...(signs ? film.querySelectorAll(signs) : [])].map((el) => {
    const { visibility, opacity } = getComputedStyle(el);
    return { el, light: visibility === 'hidden' ? 0 : +opacity };
  });

/** How far a movement is at each of `n` steps of its time */
function along(easing, n = 30) {
  const way = new Animation(new KeyframeEffect(null, [], { duration: n, easing, fill: 'both' }));
  return Array.from({ length: n + 1 }, (_, i) => {
    way.currentTime = i;
    return way.effect.getComputedTiming().progress;
  });
}

/** A sign keeps its size and its place in the film's corner while that is drawn larger or smaller (`from` its size). As the film grows it
    comes once there is room for it; as it folds, it goes. */
function keepsSize({ el, light }, from, { duration, easing }) {
  const film = el.closest('.film');
  const transformOrigin = `${-el.offsetLeft}px ${film.offsetHeight - el.offsetTop}px`;
  el.animate({ transform: along(easing).map((e) => `scale(${1 / (from + (1 - from) * e)})`), transformOrigin: [transformOrigin, transformOrigin] }, { duration });
  const tone = token('--ease-tone');
  if (from < 1) play(el, [{ opacity: light }, { opacity: light, offset: 0.5 }, {}], { duration, easing: tone });
  else play(el, { opacity: [light, 0] }, { duration: ms('--dur'), easing: tone });
}

/** How wide its title is laid: with that the lines of a card's words are the same, or others. */
const linesOf = (words) => words.querySelector('h2').offsetWidth;

/** The cards of a list, without the words that are going (leaving). */
export const cardsOf = (list) => [...list.children].filter((el) => !el.classList.contains('leaves'));

/** A card's words as they are now, to go by light where the new ones come: on an empty card like theirs, so they look the same on it. */
function leaving(card) {
  const words = part(card, 'words');
  const { left, top, width } = seen(words);
  const sheet = card.cloneNode(false);
  const copy = words.cloneNode(true);
  [copy, ...copy.querySelectorAll('[id], [data-settle]')].forEach((el) => {
    el.removeAttribute('id');
    el.removeAttribute('data-settle');
  });
  sheet.append(copy);
  sheet.inert = true;
  sheet.ariaHidden = 'true';
  sheet.className += ' leaves';
  sheet.style.cssText += `position: absolute; grid-area: auto; inset: 0 auto auto 0; width: ${width}px; display: block; margin: 0; padding: 0; border: 0; transition: none; pointer-events: none`;
  copy.style.cssText = 'margin: 0; padding: 0';
  return { sheet, left, top, onCard: onCard(words), lines: linesOf(words), opacity: getComputedStyle(words).opacity };
}

/**
 * A card grows or folds where it stands, and all that has to make room glides to its new place. Each
 * glide is laid over those still under way, so quick presses add up and none cuts another short.
 *
 * card:    the card, a child of the list
 * change:  sets the state
 * others:  cards that fold as it opens, of this list or another
 * stays:   the page is left as it is, unless a card that folds would be out of sight above. Without it
 *          the page is moved so that the card comes wholly into sight (its scroll-margin says how far
 *          from the edges that is), or with its top there, if it is too long
 * clears:  with `stays`, for a page where something large stays at its head: one that opens comes out from behind it
 * holds:   this keeps its place on the screen instead, for a card that folds out of sight
 * placed:  () => void, once the state is set: where script has a part in where the cards stand
 * pace:    { duration, easing }, if not a sheet's
 * passes:  its words pass from the old lines to the new by light, on their way with the film, where they
 *          are laid anew. Without it they are gone at once, and come by light
 * signs:   a selector for what lies on a film and is to keep its size while the film changes its own
 * A card's film is marked data-settle="film", its words data-settle="words", and those that stand apart
 * from them, if it has any, data-settle="more". The film is given --from, the scale it begins at.
 *
 * Reduced motion: everything takes its new place at once, and the cards that changed come up by light.
 */
export function settle(card, change, others = [], { stays = false, clears = false, holds, placed, pace, passes = false, signs } = {}) {
  const changing = [card, ...others];
  const lists = [...new Set(changing.map((el) => el.parentElement))];
  const cards = lists.flatMap(cardsOf);
  const around = [...new Set(lists.flatMap((list) => [...over(list), ...under(list)]))].filter((el) => !lists.some((list) => el.contains(list)));
  const everything = [...cards, ...around];
  const measure = () => new Map(everything.map((el) => [el, laid(el)]));
  const was = measure();
  const { height } = seen(card);
  const films = changing.map((el) => ({ el: part(el, 'film'), on: el, signs: signsOn(part(el, 'film'), signs), ...onCard(part(el, 'film')) }));
  const isStill = prefersReducedMotion();
  const left = passes && !isStill ? changing.map(leaving) : [];

  flushSync(change);
  placed?.();
  changing.forEach((el) => ['film', 'words', 'more'].forEach((name) => playing.get(part(el, name))?.cancel()));

  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(card);
  const now = { top: laid(card).y, height: seen(card).height };
  // The bar that stays goes as the page is read down, and comes as it is moved back up: only then it needs its room
  const top = was.get(card).y;
  const noBar = parseFloat(scrollMarginTop) - px('--bar-h') + px('--bar-now');
  const highest = top < noBar ? parseFloat(scrollMarginTop) : noBar;
  const lowest = window.innerHeight - parseFloat(scrollMarginBottom) - now.height;
  const keeps = stays && ((now.height > height && !clears) || now.top >= highest);
  const by = holds ? laid(holds).y - was.get(holds).y : now.top - Math.max(highest, stays ? highest : Math.min(top, lowest));
  if (holds || !keeps) window.scrollTo({ top: window.scrollY + by, behavior: 'instant' });

  const tone = token('--ease-tone');
  if (isStill) {
    changing.forEach((el) => play(el, { opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: tone }));
    return;
  }
  const way = pace ?? { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };

  // Meanwhile the browser is not to hold the page by one of those that glide, and scroll after it
  document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, way);

  const is = measure();
  const wayOf = (el) => ({ x: was.get(el).x - is.get(el).x, y: was.get(el).y - is.get(el).y });
  // Beside others, a card that changes doesn't glide as a whole but part by part: its film goes over the
  // one that makes room for it, and its words lie under that one until it has gone by
  const inColumns = new Set(cards.map((el) => is.get(el).x)).size > 1;
  // Over what opens above it, as a sheet drawn off it: so it has the page's paper while it glides
  const glide = (el, { x, y }) => {
    const box = seen(el);
    const inSight = Math.min(box.top, box.top + y) < window.innerHeight && Math.max(box.bottom, box.bottom + y) > 0;
    if (!(x || y) || !inSight) return;
    el.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { ...way, composite: 'add' });
    if (cards.includes(el) && !(passes && changing.includes(el))) el.animate({ background: Array(2).fill('var(--paper-grain), var(--paper)'), zIndex: [1, 1] }, way);
  };
  everything.forEach((el) => {
    if (!(inColumns && changing.includes(el))) glide(el, wayOf(el));
  });

  const cardWay = (el) => (inColumns ? wayOf(el) : { x: 0, y: 0 });
  for (const film of films) {
    const to = onCard(film.el);
    const { x, y } = cardWay(film.on);
    // For what lies on it and goes with the press: how much smaller it all is there at first
    film.el.style.setProperty('--from', film.width / to.width);
    const move = {
      transform: [`translate(${film.left - to.left + x}px, ${film.top - to.top + y}px) scale(${film.width / to.width})`, 'none'],
      transformOrigin: ['0 0', '0 0'],
      zIndex: [2, 2],
    };
    // The cut round the film is told in the film's own measure, which is scaled with it
    if (film.clip !== 'none') move.clipPath = [film.clip.replace(/([\d.]+)px/g, (_, px) => `${(px * to.width) / film.laid}px`), to.clip];
    play(film.el, move, way);
    film.signs.forEach((sign) => keepsSize(sign, film.width / to.width, way));
  }

  if (!passes) {
    // By light: nothing at first, while the rest is on its way
    const words = changing.flatMap((el) => [part(el, 'words'), part(el, 'more')].filter(Boolean));
    words.forEach((el) => play(el, [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: way.duration + 120, easing: tone }));
    return;
  }
  changing.forEach((el, i) => {
    const old = left[i];
    const words = part(el, 'words');
    const to = onCard(words);
    const { x, y } = cardWay(el);
    const [dx, dy] = [old.onCard.left - to.left + x, old.onCard.top - to.top + y];
    // The same lines, only elsewhere
    if (old.lines === linesOf(words)) {
      play(words, { transform: [`translate(${dx}px, ${dy}px)`, 'none'] }, way);
      return;
    }
    const more = part(el, 'more');
    for (const one of [words, more].filter(Boolean)) {
      one.animate({ transform: [`translateY(${dy}px)`, 'none'] }, way);
      play(one, [{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 1 }], { duration: way.duration, easing: 'linear' });
    }
    // Beside its card, and not at an end of the list, where a card may look otherwise
    el.parentElement.insertBefore(old.sheet, el.previousElementSibling ? el : el.nextElementSibling);
    const at = seen(old.sheet);
    old.sheet.style.translate = `${old.left - at.left}px ${old.top - at.top}px`;
    old.sheet.animate({ transform: ['none', `translateY(${laid(words).y - old.top}px)`] }, { ...way, fill: 'forwards' });
    old.sheet.animate({ opacity: [old.opacity, 0] }, { duration: way.duration * 0.35, easing: tone, fill: 'forwards' }).finished.then(() => old.sheet.remove(), () => {});
  });
}
