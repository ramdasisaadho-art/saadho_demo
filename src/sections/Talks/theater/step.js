import { theaterAddress } from '#lib/talks/theaterMark.js';
import { keepPlace, takePlace } from '../useReturn.js';

/*
  The theater opened from the list is a step of its own, with the talk's own address and a mark. Back brings the list again, as it was,
  and Forward the theater; a reload, or the link given to someone, opens the talk's own page with its theater open. The page is the
  list's all the while: the step has all that the list keeps with its own, and the list's address as `under`.
*/

/** So long the card of a step one goes forward to may take to be there, in ms. */
const PATIENCE = 800;

const listeners = new Set();
const tell = () => listeners.forEach((one) => one());
let isLeaving = false;
/** The list's address under the theater that is open. */
let under = null;

/** Whose theater is open, or null. */
export const theaterNow = () => window.history.state?.theater ?? null;

/** The list's address, also while the theater lies over it. */
export const listAddress = () => window.history.state?.under ?? window.location.pathname + window.location.search;

export function stepIn(id) {
  under = listAddress();
  keepPlace();
  // The page doesn't move meanwhile, and as one goes there and back the browser isn't to move it either: the step has this from the list's
  window.history.scrollRestoration = 'manual';
  const { y, ...state } = window.history.state;
  window.history.pushState({ ...state, theater: id, under }, '', theaterAddress(id));
  tell();
}

/** Back to the list, as the browser's own Back leads there. */
export function stepOut() {
  if (isLeaving || !theaterNow()) return;
  isLeaving = true;
  window.history.back();
}

function stepped() {
  isLeaving = false;
  const id = theaterNow();
  if (id) {
    under = listAddress();
    // Its card isn't in the list any more: then it is the talk's own page that has it
    setTimeout(() => theaterNow() === id && !document.querySelector('.reading.is-open') && window.location.reload(), PATIENCE);
  } else if (under === listAddress()) {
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
