import { goBack, keepPlace, takePlace } from '#lib/keptPlace.js';
import { theaterAddress } from '#lib/talks/theaterMark.js';

/*
  The theater opened over a page (the list of talks, what a search finds, the page of a talk they are close to, any page with a video in it) is a
  step of its own, with its talk's address and a mark. Back brings that page again, as it was, and Forward the theater; a reload, or the link given
  to someone, opens the talk's own page with its theater open. The page is the same all the while: the step has all that the page keeps with its own,
  the page's address as `under`, and `asked`, the words that were searched for.

  A page that isn't about the talks is never lost to them: its step into the theater says `leadsBack`, and so does each that follows from there.
  Wherever one closes the theater then, it is that page one comes back to:
    a reload               the talk's page has the theater open, and leaves by a step back (stepBack), which asks for the page anew
    the next talk's page   its theater leaves by a step back too, to the one that lay over the page; and that one goes on back by itself
  A page that is built anew stands where it was left: its own step keeps where its video was on the screen, `left` (pageUnder.js).
*/

/** So long the card of a step one goes forward to may take to be there, in ms; and the theater of a page that isn't about the talks, whose code may still have to come. */
const PATIENCE = 800;
const PATIENCE_FOR_CODE = 5000;

const listeners = new Set();
const tell = () => listeners.forEach((one) => one());
/** What a page has yet to write into its own step. */
const unwritten = new Set();
let isLeaving = false;
/** The page's address under the theater that is open. */
let under = null;
/** Whose own page this is, or null: a theater of that talk isn't one over the page. */
let owner = null;

/** Whose theater is open over the page, or null. */
export function theaterNow() {
  const { theater = null } = window.history.state ?? {};
  return theater === owner ? null : theater;
}

/** What was searched for by who went there: { q, at }, or null. */
export const askedNow = () => window.history.state?.asked ?? null;

/** From this step's theater one comes back to the page it was opened over, whatever happens meanwhile. */
export const leadsBack = () => Boolean(window.history.state?.leadsBack);

/** The page's address, also while the theater lies over it. */
export const pageAddress = () => (theaterNow() && window.history.state.under) || window.location.pathname + window.location.search;

/** Before a step into the theater, does what the page has yet to do for its own step. Returns how to stop. */
export function beforeStepIn(does) {
  unwritten.add(does);
  return () => unwritten.delete(does);
}

/**
 * asked: { q, at } from a search, or null
 * from:  where a page that isn't about the talks has the video, an element: one always comes back to it there (`leadsBack`)
 */
export function stepIn(id, asked = null, from = null) {
  unwritten.forEach((does) => does());
  under = pageAddress();
  if (from) {
    const left = { film: id, top: Math.round(from.getBoundingClientRect().top), scrolls: window.history.scrollRestoration };
    window.history.replaceState({ ...window.history.state, left }, '');
  }
  keepPlace();
  // The page doesn't move meanwhile, and as one goes there and back the browser isn't to move it either: the step has this from the page's
  window.history.scrollRestoration = 'manual';
  // What is only the page's own stays with its step
  const { y, opened, left, ...state } = window.history.state;
  window.history.pushState({ ...state, theater: id, under, asked, leadsBack: Boolean(from) }, '', theaterAddress(id, asked));
  tell();
}

/** One step back, and no more, however often it is asked for. */
export function stepBack() {
  if (isLeaving) return;
  isLeaving = true;
  window.history.back();
}

/** Back to the page, as the browser's own Back leads there. */
export const stepOut = () => theaterNow() && stepBack();

/** From a theater to the next talk's, at the video's end: a step of its own. Once a talk's page has taken the place of the page one is to come back
    to, or stands before it, the next one takes its place. */
export const goOnTo = (href) => (leadsBack() && !theaterNow() ? window.location.replace(href) : window.location.assign(href));

function stepped() {
  isLeaving = false;
  const id = theaterNow();
  if (id) {
    under = pageAddress();
    // Its card isn't there any more: then it is the talk's own page that has it
    setTimeout(() => theaterNow() === id && !document.querySelector('.reading.is-open') && window.location.reload(), leadsBack() ? PATIENCE_FOR_CODE : PATIENCE);
  } else if (under === pageAddress()) {
    // The place kept is for a page that was built anew in between
    takePlace();
    // (With a role open it is the page that keeps its place: the browser would take it to where that was opened)
    window.history.scrollRestoration = window.history.state?.left?.scrolls ?? 'auto';
    under = null;
  }
  tell();
}

/** The browser has kept the page with its theater open, and one comes back to it: from the next talk's. That was left, so this one is too. */
function revealed({ persisted }) {
  if (persisted && leadsBack()) stepOut();
}

export function followStep(one) {
  if (!listeners.size) {
    // Before all others that hear of a step: they are to find it as it will be
    window.addEventListener('popstate', stepped, true);
    window.addEventListener('pageshow', revealed);
  }
  listeners.add(one);
  return () => {
    listeners.delete(one);
    if (listeners.size) return;
    window.removeEventListener('popstate', stepped, true);
    window.removeEventListener('pageshow', revealed);
  };
}

/**
 * This is the talk's own page. It may have been built where a step into its theater was, by a reload there: for the browser the steps before it
 * are still the other page's, and it would only change the address, so the page of that address is asked for. And that one, built anew by this,
 * goes to where it was left. For an effect; returns how to stop.
 */
export function standOnPageOf(id) {
  owner = id;
  const { pathname } = window.location;
  const isOver = () => new URL(pageAddress(), window.location).pathname === pathname;
  const left = () => {
    if (isOver()) return;
    // It is to stand where it was left, and not where the browser has this one (pageUnder.js)
    if (window.history.state?.left) window.history.scrollRestoration = 'manual';
    window.location.reload();
  };
  const wasStep = Boolean(window.history.state?.under);
  if (wasStep) window.addEventListener('popstate', left);
  // Kept by the browser as it was left by a step back, it can be left so again
  const again = () => (isLeaving = false);
  window.addEventListener('pageshow', again);
  // (A step with `left` is another page's already, which is on its way)
  const y = window.history.scrollRestoration === 'manual' && !window.history.state?.left ? takePlace() : undefined;
  if (y !== undefined) window.history.scrollRestoration = 'auto';
  const stop = y ? goBack(y) : null;
  return () => {
    owner = null;
    window.removeEventListener('popstate', left);
    window.removeEventListener('pageshow', again);
    stop?.();
  };
}
