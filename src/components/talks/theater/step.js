import { goBack, keepPlace, takePlace } from '#lib/keptPlace.js';
import { theaterAddress } from '#lib/talks/theaterMark.js';

/*
  The theater opened over a page with other talks (the list, what a search finds, the page of a talk they are close to) is a step of its own,
  with its talk's address and a mark. Back brings that page again, as it was, and Forward the theater; a reload, or the link given to someone,
  opens the talk's own page with its theater open. The page is the same all the while: the step has all that the page keeps with its own, the
  page's address as `under`, and `asked`, the words that were searched for.
*/

/** So long the card of a step one goes forward to may take to be there, in ms. */
const PATIENCE = 800;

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

/** The page's address, also while the theater lies over it. */
export const pageAddress = () => (theaterNow() && window.history.state.under) || window.location.pathname + window.location.search;

/** Before a step into the theater, does what the page has yet to do for its own step. Returns how to stop. */
export function beforeStepIn(does) {
  unwritten.add(does);
  return () => unwritten.delete(does);
}

/** asked: { q, at } from a search, or null */
export function stepIn(id, asked = null) {
  unwritten.forEach((does) => does());
  under = pageAddress();
  keepPlace();
  // The page doesn't move meanwhile, and as one goes there and back the browser isn't to move it either: the step has this from the page's
  window.history.scrollRestoration = 'manual';
  // What is only the page's own stays with its step
  const { y, opened, ...state } = window.history.state;
  window.history.pushState({ ...state, theater: id, under, asked }, '', theaterAddress(id, asked));
  tell();
}

/** Back to the page, as the browser's own Back leads there. */
export function stepOut() {
  if (isLeaving || !theaterNow()) return;
  isLeaving = true;
  window.history.back();
}

function stepped() {
  isLeaving = false;
  const id = theaterNow();
  if (id) {
    under = pageAddress();
    // Its card isn't there any more: then it is the talk's own page that has it
    setTimeout(() => theaterNow() === id && !document.querySelector('.reading.is-open') && window.location.reload(), PATIENCE);
  } else if (under === pageAddress()) {
    // The place kept is for a page that was built anew in between
    takePlace();
    window.history.scrollRestoration = 'auto';
    under = null;
  }
  tell();
}

export function followStep(one) {
  // Before all others that hear of a step: they are to find it as it will be
  if (!listeners.size) window.addEventListener('popstate', stepped, true);
  listeners.add(one);
  return () => {
    listeners.delete(one);
    if (!listeners.size) window.removeEventListener('popstate', stepped, true);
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
  const left = () => isOver() || window.location.reload();
  const wasStep = Boolean(window.history.state?.under);
  if (wasStep) window.addEventListener('popstate', left);
  const y = window.history.scrollRestoration === 'manual' ? takePlace() : undefined;
  if (y !== undefined) window.history.scrollRestoration = 'auto';
  const stop = y ? goBack(y) : null;
  return () => {
    owner = null;
    window.removeEventListener('popstate', left);
    stop?.();
  };
}
