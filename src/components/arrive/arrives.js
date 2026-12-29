import { drawn, ms, token } from '#lib/motion.js';
import { beStill, hurry, isStill, onItsWay } from './onItsWay.js';
import './arrive.css';

/*
  How the things of a long list arrive as one scrolls down to them: row by row, the left one first and the next just after it, each
  with a small rise and by its light.

    <li ref={arrives}>…</li>              all of it rises and comes up by light

    <li ref={arrives}>                    …or only what says so in it:
      <div data-rises>                      this is what moves
        <span className="frame">            (what says nothing is there from the start: the calm colour of a picture's place)
          <img data-lights />                 this comes up by light
        </span>
        <p data-lights="1">…</p>            and this one step later
      </div>
    </li>

  Words that stay still, and only something at them is painted (the leaf before a line of a list, the colour under a word): arrivesPainted(el).
  While it waits it says data-below="paint". Its own sheet says how it looks until then, without a transition, and as that goes its own
  transitions bring it, before it, after it or in it. Nobody waits for those, so they keep their pace, whatever comes with them.

  In React it is the thing's ref (one that has a ref of its own calls it in an effect: useLayoutEffect(() => arrives(card.current), [])).
  It gives back what ends it. How far a thing rises: --arrive-rise.

  Nothing is drawn again by React, and while one scrolls nothing runs for each thing: one observer watches all lists of the page, and
  lets go of a thing that has arrived, with nothing left on it. Only what lies wholly below the screen as script comes to it ever waits,
  so what the built page shows stays as it is, and without script, and in print, all is there.

  One who hurries on is not kept waiting: the faster row follows row, the quicker each comes, and only a few wait for each other. One who
  flies by sees all of it there, until they slow down. After a leap (Back, a jump to a year, the end of the page) all is simply there; so is
  what the keyboard comes to.

  What is put in where one is looking (what a search finds, letter by letter) is there at once with `arrives`. With `arrivesHere` it comes
  too, in the same order and quicker. Not for what the built page has: that would go, and come again.
*/

// The line that is crossed, as a share of the screen from its foot, or from the phone's bottom bar: what comes is to be seen over that
const LINE = 0.04;
// How far up the region over it goes, in px: further than any page, so that what one flies past counts too
const FAR = 1000000;
// A step of the page this large, as a share of the screen, is a leap and no scrolling; as much within about this time, and one flies by
const A_LEAP = 0.6;
const FLIES_MS = 200;
// From one to the next, in --stagger, and how many at most wait for each other
const STEP = 3;
const AT_MOST = 3;
// Rows that come less than this apart take as much less time to arrive, down to a share of it; what is put in where one looks, never more
// than this much
const AT_EASE_MS = 400;
const QUICKEST = 0.35;
const PUT_IN = 0.6;

const waiting = new Set();
// Those that were put in where one looks (arrivesHere)
const here = new WeakSet();
// Those of which only something at the words is painted (arrivesPainted)
const painted = new WeakSet();
let watcher = null;
let cameAt = -Infinity;
// How far one has gone just now, and when that was
let went = 0;
let wentAt = 0;
const goneBy = (now) => went * Math.exp((wentAt - now) / FLIES_MS);
const flies = () => goneBy(performance.now()) > window.innerHeight * A_LEAP;

function waits(el) {
  waiting.add(el);
  el.dataset.below = painted.has(el) ? 'paint' : el.querySelector('[data-lights], [data-rises]') ? 'parts' : 'whole';
}

/** It waits no longer. */
function waitsNoMore(el) {
  watcher.unobserve(el);
  waiting.delete(el);
  delete el.dataset.below;
}

/** …and is there at once. */
function isThere(el) {
  if (el.dataset.below === 'paint') {
    // (without its own transitions: styles/base.css, "Arrived unseen")
    el.dataset.arrived = 'still';
    drawn().then(() => delete el.dataset.arrived);
  }
  waitsNoMore(el);
}

/** What its sheet has for it begins. after: as comes() has it */
function isPainted(el, after) {
  waitsNoMore(el);
  const waitsFor = after * ms('--stagger') * STEP;
  for (const one of el.getAnimations({ subtree: true })) {
    // (what was under way in it before is not of this)
    if (!one.pending) continue;
    if (waitsFor) one.effect.updateTiming({ delay: one.effect.getTiming().delay + waitsFor });
    onItsWay(one);
  }
}

/** It comes, from where it waits (arrive.css). after: how many steps it waits for those before it; pace: 1, or less for one who hurries */
function comes(el, after, pace) {
  const isWhole = el.dataset.below === 'whole';
  const moves = isWhole ? [el] : [...el.querySelectorAll('[data-rises]')];
  const lights = isWhole ? [el] : [...el.querySelectorAll('[data-lights]')];
  const from = moves.map((part) => getComputedStyle(part).translate);
  const duration = ms('--dur-slow') * pace;
  const step = ms('--stagger') * STEP * pace;
  const runs = (part, frames, steps, easing) => onItsWay(part.animate(frames, { duration, delay: steps * step, easing: token(easing), fill: 'backwards' }));
  waitsNoMore(el);
  moves.forEach((part, i) => runs(part, { translate: [from[i], 'none'] }, after, '--ease'));
  lights.forEach((part) => runs(part, { opacity: [0, 1] }, after + (Number(part.dataset.lights) || 0), '--ease-tone'));
}

function noticed(entries) {
  const reached = [];
  for (const { target, isIntersecting, boundingClientRect: at } of entries) {
    if (waiting.has(target)) {
      if (isIntersecting) reached.push({ target, at });
    }
    // It was there before script came, or was put in where one looks
    else if (at.top < window.innerHeight) watcher.unobserve(target);
    else waits(target);
  }
  if (!reached.length) return;
  // Found far into the screen, or over it, they weren't scrolled to
  const far = reached.filter(({ at }) => at.top < window.innerHeight * (1 - A_LEAP));
  const leapt = isStill() || flies() || far.some(({ target }) => !here.has(target));
  const now = performance.now();
  let pace = 1;
  if (reached.some(({ target }) => !painted.has(target))) {
    pace = Math.max(QUICKEST, Math.min(far.length ? PUT_IN : 1, (now - cameAt) / AT_EASE_MS));
    cameAt = now;
  }
  if (pace < 1) hurry(1 / pace);
  reached
    .sort((a, b) => a.at.top - b.at.top || a.at.left - b.at.left)
    .forEach(({ target }, i) => {
      const after = Math.min(i, AT_MOST);
      if (leapt || target.contains(document.activeElement)) isThere(target);
      else if (painted.has(target)) isPainted(target, after);
      else comes(target, after, pace);
    });
}

function watch() {
  const line = Math.round(window.innerHeight * LINE) + (document.querySelector('.tabbar')?.offsetHeight ?? 0);
  watcher = new IntersectionObserver(noticed, { rootMargin: `${FAR}px 0px -${line}px 0px` });
  let was = window.scrollY;
  // The page's own leaps are told of before they are drawn, sooner than by the observer
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const now = performance.now();
      const by = Math.abs(y - was);
      const isLeap = by > window.innerHeight * A_LEAP;
      went = isLeap ? 0 : goneBy(now) + by;
      wentAt = now;
      was = y;
      if (isLeap) allThere();
      else if (flies()) hurry(1 / QUICKEST);
    },
    { passive: true },
  );
}

/** Makes an element one of the things that arrive. */
export function arrives(el) {
  if (!el || !('IntersectionObserver' in window)) return undefined;
  if (!watcher) watch();
  watcher.observe(el);
  return () => isThere(el);
}

/** …and one that comes too where one is looking. */
export function arrivesHere(el) {
  const ends = arrives(el);
  if (!ends) return undefined;
  here.add(el);
  // Before it is drawn
  waits(el);
  return ends;
}

/** …and one whose words stay still, while something at them is painted. */
export function arrivesPainted(el) {
  if (el) painted.add(el);
  return arrives(el);
}

/**
 * All that is in sight is there, at once, and nothing is on its way. For script that takes the page somewhere itself (right after, before
 * it is drawn), and for whoever is about to take a picture of the page.
 */
export function allThere() {
  beStill();
  for (const el of waiting) if (el.getBoundingClientRect().top < window.innerHeight) isThere(el);
}
