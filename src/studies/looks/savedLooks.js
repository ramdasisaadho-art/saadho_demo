import { useSyncExternalStore } from 'react';
import { followers } from '#lib/followers.js';
import { CHANGED } from '../../tasks/waits.js';
import { inTheWay } from './lookName.js';
import { kindOf, setsAt } from './readySets.js';

/*
  The looks the owner has kept, as they are now in tasks/looks.json (tasks/server/looks.js, which also says what can be asked of them). They
  are on the page from its first moment, by a script in its head (LOOKS_AT, readySets.js), as window.saadhoLooks: { kind of page: [look] }.
*/

const API = '/tasks/api/looks';
const { follow, tell } = followers();
let asked = 0;
let told = 0;

function take({ looks }, n) {
  // The newest answer counts, whichever comes last
  if (n < told) return;
  told = n;
  window.saadhoLooks = looks;
  tell();
}

/** Asks, and returns the answer: { looks, name? }, or { wrong } in words for the panel. */
async function ask(options) {
  const n = ++asked;
  try {
    const response = await fetch(API, options);
    const answer = await response.json();
    if (response.ok) take(answer, n);
    return response.ok ? answer : { wrong: answer.wrong };
  } catch {
    return { wrong: 'The site isn’t answering just now. Please try again in a moment.' };
  }
}

/** One change to the looks of this kind of page (tasks/server/looks.js, change). Returns { name } or { wrong }. */
export function changeLooks(change) {
  const path = window.location.pathname;
  // (Of the owner's own the server knows)
  const other = change.title && inTheWay(change.title, setsAt(path).filter((look) => !look.isYours));
  if (other) return { wrong: `There is one called “${other.title}” already.` };
  return ask({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ at: kindOf(path), ...change }) });
}

const load = () => ask();
import.meta.hot?.on(CHANGED, load);
// A page that comes back as it was left may have missed what was said
window.addEventListener('pageshow', (e) => e.persisted && load());

/** The looks there are: another object once they have changed. */
export const useSavedLooks = () => useSyncExternalStore(follow, () => window.saadhoLooks);
