import { under } from '#studies/talks/settle.js';
import { unroll } from '#studies/talks/unroll.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/*
  A talk's card changes its form where it stands, and its film leads: the whole picture goes to its new place and
  size, and everything else keeps to its edges or comes by light once it has gone by.

  The card's parts are marked data-settle, as settle.js has them for a film that is played: film, words, more; and
  besides them kept (its subjects and Save), and foot, the ways on at the end of the words. What comes by light in
  more and kept, one after another, is marked data-lit. A card's CSS says:
    --turns-opens, --turns-folds   how long it takes
    --turns-ease                   along which curve
    --turns-room                   how long before the film the other cards set out, as it opens, so that it finds
                                   its room made; as it folds, how long after it they come
    --turns-comes                  how far on its way the film is when the first of what is new comes, 0 to 1 of the time
    --turns-lit-from               where what comes by light comes from (a translate)
    --turns-sight                  1: opened, it is brought into sight as far as its film and its title
*/

/** So many places on the way where what depends on the film's size is told. */
const STEPS = 12;
/** What was read goes first, before the film comes for its place. */
const GOES_MS = 170;
/** What comes, comes each this long after the last. */
const AFTER_MS = 50;
/** Under this a way is none. */
const LEAST = 0.5;

/** What each thing is on: the next movement takes it from where it is seen. */
const moving = new WeakMap();
const move = (el, frames, how) => {
  const one = el.animate(frames, how);
  moving.set(el, [...(moving.get(el) ?? []), one]);
  return one;
};
const halt = (el) => {
  moving.get(el)?.forEach((one) => one.cancel());
  moving.delete(el);
};

const seen = (el) => el.getBoundingClientRect();
const wide = (words) => words.querySelector('h2').offsetWidth;
const all = (card, names) => [...card.querySelectorAll(names.map((name) => `[data-settle="${name}"]`).join())];
const px = (value) => parseFloat(value) || 0;
const lerp = (a, b, at) => a + (b - a) * at;
const steps = (told) => Array.from({ length: STEPS + 1 }, (_, i) => told(i / STEPS));

/**
 * card: the card, a child of its list;  change(): sets the state, and where the cards of the list stand
 * Turned halfway, it goes back from where it is, in as much of the time as it has of the way.
 *
 * Reduced motion: everything is in its place at once, and the film and what is new come up by light.
 */
export function turnCard(card, change) {
  const [place, words, foot] = ['film', 'words', 'foot'].map((name) => all(card, [name])[0]);
  const film = place.firstElementChild;
  const says = words.querySelector('[data-settle="says"]');
  const folded = all(card, ['more', 'kept']);
  const lit = [...card.querySelectorAll('[data-lit]')];
  const around = [...card.parentElement.children, ...under(card.parentElement)].filter((el) => el !== card && !el.hasAttribute('data-leaves'));

  // As it is seen now, on its way or not
  const was = {
    top: seen(card).top,
    film: seen(film),
    words: seen(words),
    foot: seen(foot),
    wide: wide(words),
    light: getComputedStyle(words).opacity,
    folded: folded.map(seen),
    lit: lit.map((el) => (el.checkVisibility() ? px(getComputedStyle(el).opacity) : 0)),
    around: around.map(seen),
  };
  const gone = moving.get(film)?.find((one) => one.playState === 'running' || one.playState === 'paused')?.effect.getComputedTiming().progress ?? 1;
  const old = leaving(card, words, was.words);
  const roll = says && unroll(says);
  [film, ...film.querySelectorAll('[data-corner], .film__sign'), words, foot, card, ...folded, ...lit, ...around].forEach(halt);
  release(film);
  folded.forEach(release);

  change();

  const opens = card.classList.contains('is-open');
  const css = getComputedStyle(card);
  stay(card, was.top, opens && css.getPropertyValue('--turns-sight') === '1' && place);
  const light = { easing: token('--ease-tone') };

  if (prefersReducedMotion()) {
    roll?.({ duration: 0 });
    (opens ? [film, ...lit] : [film]).forEach((el) => move(el, { opacity: [0, 1] }, { ...light, duration: ms('--dur-slow') }));
    return;
  }

  const say = (name) => css.getPropertyValue(name).trim();
  // (The build writes 720ms as .72s)
  const time = (name) => parseFloat(say(name)) * (say(name).endsWith('ms') ? 1 : 1000);
  const share = Math.max(0.45, gone);
  const duration = time(opens ? '--turns-opens' : '--turns-folds') * share;
  const room = time('--turns-room') * share;
  const comesAt = room + (duration - room) * parseFloat(say('--turns-comes'));
  const easing = say('--turns-ease');
  const pace = { duration: duration - room, delay: opens ? room : 0, easing, fill: 'backwards' };
  const others = { ...pace, delay: opens ? 0 : room };
  // Meanwhile the browser is not to hold the page by one of those that glide, and scroll after it
  document.documentElement.animate({ overflowAnchor: ['none', 'none'] }, duration);
  // Over the others, whatever they pass
  move(card, { zIndex: [1, 1] }, duration);

  around.forEach((el, i) => {
    const to = seen(el);
    const [x, y] = [was.around[i].left - to.left, was.around[i].top - to.top];
    const inSight = Math.min(to.top, to.top + y) < window.innerHeight && Math.max(to.bottom, to.bottom + y) > 0;
    if (inSight && Math.hypot(x, y) > LEAST) move(el, { transform: [`translate(${x}px, ${y}px)`, 'none'] }, others);
  });

  carry(film, was.film, seen(place), pace);
  roll?.(pace);
  // It sets out with the film (unroll.js knows of no delay)
  for (const one of says?.getAnimations() ?? []) if (!(one instanceof CSSTransition)) one.effect.updateTiming({ delay: pace.delay, fill: 'backwards' });

  const to = seen(words);
  const [x, y] = [was.words.left - to.left, was.words.top - to.top];
  // The ways on are carried by the words, so their own way is told from there
  const by = was.foot.top - was.words.top - (seen(foot).top - to.top);
  if (Math.abs(was.wide - wide(words)) < 1) {
    move(words, { transform: [`translate(${x}px, ${y}px)`, 'none'] }, pace);
    if (Math.abs(by) > LEAST) move(foot, { transform: [`translateY(${by}px)`, 'none'] }, pace);
  } else {
    // Other lines: the old ones go by light where they stand, and the new ones come once the film is there
    card.parentElement.append(old);
    const on = seen(old);
    old.style.translate = `${was.words.left - on.left}px ${was.words.top - on.top}px`;
    old.animate({ opacity: [was.light, 0] }, { ...light, duration: GOES_MS, fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
    // (Folded, they stand where the film passes until it is home)
    comes([words], [0], opens ? comesAt : duration * 0.62, '0 14px');
  }

  if (opens) {
    comes(lit, was.lit, comesAt, say('--turns-lit-from'));
  } else {
    folded.forEach((el, i) => {
      if (was.folded[i].height) hold(el, was.folded[i]);
    });
    lit.forEach((el, i) => move(el, { opacity: [was.lit[i], 0] }, { ...light, duration: GOES_MS, fill: 'forwards' }));
  }

  /** By light, one after another, and each a little way to its place. */
  function comes(what, from, after, way) {
    what.forEach((el, i) => {
      const how = { delay: after + (from[i] ? 0 : i * AFTER_MS), duration: ms('--dur-fold'), fill: 'backwards' };
      move(el, { opacity: [from[i], 1] }, { ...how, easing: light.easing });
      if (!from[i]) move(el, { translate: [way, '0 0'] }, { ...how, easing: token('--ease-settle') });
    });
  }
}

/** The card keeps its place on the screen. Opened, as far as is asked it comes into sight; folded out of sight, it is come back to. */
function stay(card, top, film) {
  const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(card);
  const now = seen(card);
  const highest = px(scrollMarginTop);
  let to = top;
  if (film) {
    const foot = seen(film).bottom - now.top + px(scrollMarginBottom);
    to = Math.min(top, Math.max(highest, window.innerHeight - foot));
  }
  if (!card.classList.contains('is-open') && top + now.height < highest + 44) to = highest;
  if (Math.abs(now.top - to) > LEAST) window.scrollTo({ top: window.scrollY + now.top - to, behavior: 'instant' });
}

/**
 * The film goes from one place to another as a whole. While it does it is laid as large as it is at its largest and
 * only ever drawn smaller, so it stays sharp; its corners and what lies on it keep the size they have.
 */
function carry(film, from, to, pace) {
  const most = Math.max(from.width, to.width);
  const [start, end] = [from.width / most, to.width / most];
  if (Math.hypot(from.left - to.left, from.top - to.top) < LEAST && Math.abs(start - end) < 0.001) return;
  const round = px(getComputedStyle(film).borderTopLeftRadius);
  const back = steps((at) => 1 / lerp(start, end, at));
  film.style.width = `${most}px`;
  film.parentElement.dataset.turns = '';
  // Held at its end until it is laid as large as it is seen, or there would be a moment between the two
  const way = { ...pace, fill: 'both' };
  const lies = film.querySelectorAll('.film__sign, [data-corner]');
  move(film, { transform: [`translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${start})`, `translate(0px, 0px) scale(${end})`], transformOrigin: ['0 0', '0 0'] }, way).finished.then(
    () => {
      release(film);
      [film, ...lies].forEach(halt);
    },
    () => {},
  );
  if (Math.abs(start - end) < 0.001) return;
  move(film, { borderRadius: back.map((by) => `${round * by}px`) }, way);
  for (const el of lies) {
    const own = getComputedStyle(el);
    // From the film's corner that it stands in. In px: Safari takes a calc() with a % in it for another place
    const corner = `${el.matches('.film__sign') ? -px(own.left) : el.offsetWidth + px(own.right)}px ${el.offsetHeight + px(own.bottom)}px`;
    move(el, { scale: back, transformOrigin: Array(back.length).fill(corner) }, way);
  }
}

/** What folds away stays where it was read until its light is gone. */
function hold(el, from) {
  el.style.cssText = `display: block; position: absolute; top: 0; left: 0; width: ${from.width}px`;
  const to = seen(el);
  const at = `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
  move(el, { transform: [at, at] }, { duration: GOES_MS, fill: 'forwards' }).finished.then(
    () => {
      release(el);
      halt(el);
      el.querySelectorAll('[data-lit]').forEach(halt);
    },
    () => {},
  );
}

/** Takes off whatever was set on it for the way. */
function release(el) {
  delete el.parentElement.dataset.turns;
  ['display', 'position', 'top', 'left', 'width'].forEach((name) => el.style.removeProperty(name));
}

/** The card's words as they are laid now, on an empty card like theirs, so that they look the same on it. */
function leaving(card, words, { width }) {
  const sheet = card.cloneNode(false);
  const copy = words.cloneNode(true);
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  copy.querySelectorAll('[data-settle]').forEach((el) => delete el.dataset.settle);
  delete copy.dataset.settle;
  sheet.append(copy);
  sheet.inert = true;
  sheet.ariaHidden = 'true';
  delete sheet.dataset.talk;
  sheet.dataset.leaves = '';
  sheet.style.cssText += `position: absolute; grid-area: auto; inset: 0 auto auto 0; width: ${width}px; min-height: 0; display: block; margin: 0; padding: 0; border: 0; z-index: 0; pointer-events: none`;
  return sheet;
}
