import { useSyncExternalStore } from 'react';

/*
  What this device remembers of the talks, and nothing else does: where each film was left, the last
  one watched, those saved for later, and whether more talks come by themselves at the list's foot. Without storage (a
  private window) it lasts as long as the page.
    { at: { <talk>: second }, last: <talk> | null, saved: [<talk>, …], comesBySelf: boolean }
  An older `bySelf` may still lie there: it was written down without anyone having chosen it, so it isn't heeded.
*/
const KEY = 'saadho-talks';
const NOTHING = { at: {}, last: null, saved: [], comesBySelf: false };
// A film is worth going on with once it is under way and until it is nearly over
const BEGUN = 15;
const NEARLY_OVER = 30;
// How often, in seconds of film, its place is written down
const EVERY = 4;

const listeners = new Set();
let kept = null;

function read() {
  if (kept) return kept;
  try {
    kept = { ...NOTHING, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    kept = NOTHING;
  }
  return kept;
}

function keep(change) {
  kept = { ...read(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // Kept for this page only
  }
  listeners.forEach((tell) => tell());
}

/* TODO(code, high): the comment below promises to read again when the browser brings this page back, but only `storage` is listened to, and a page that
   is kept aside may not hear that. So `kept` can be old, and the next keep() writes it over what the page in between remembered (read in the code, not seen).
   Listen to `pageshow` too, as follow() of lib/preview.js does. Better: one lib/stored.js (key, what there is without it) for both: they are the same store twice. */
const follow = (tell) => {
  // Another tab, or this page brought back by the browser
  const again = (e) => {
    if (e.type === 'storage' && e.key !== KEY) return;
    kept = null;
    tell();
  };
  listeners.add(tell);
  window.addEventListener('storage', again);
  return () => {
    listeners.delete(tell);
    window.removeEventListener('storage', again);
  };
};

// TODO(perf, mid): everyone who asks is told of every change. A film that plays writes its second every 4 seconds (leftAt), and
// the whole talks page is drawn again each time, for useTalksPage.js asks too, and so does each card (useTalkFilm.js): 22 ms of script
// with 200 cards, and as many `storage` listeners. Let one ask for a part, useKept((kept) => kept.at[id]), which is only told when that
// changes, with one `storage` listener for all; the page itself needs `saved`, and `at` only of the last one watched.
/** What is remembered, as it changes; nothing in the built page. */
export const useKept = () => useSyncExternalStore(follow, read, () => NOTHING);

/** A film is at this second: written down from time to time, and forgotten once it is seen to its end. */
export function leftAt({ id, seconds }, second) {
  const { at, last } = read();
  if (second < BEGUN || Math.abs(second - (at[id] ?? 0)) < EVERY) return;
  if (second < seconds - NEARLY_OVER) {
    keep({ at: { ...at, [id]: Math.floor(second) }, last: id });
    return;
  }
  if (!(id in at)) return;
  const { [id]: _, ...others } = at;
  keep({ at: others, last: last === id ? null : last });
}

/** Saves a talk for later, or takes it off the list again. */
export function save(id) {
  const { saved } = read();
  keep({ saved: saved.includes(id) ? saved.filter((one) => one !== id) : [id, ...saved] });
}

/** Whether more talks come by themselves as one goes down the list: only for whoever has asked for it. */
export const letBySelf = (comesBySelf) => keep({ comesBySelf });

/** Where a talk's film goes on from, and how much of it has been watched in %, if it was left part way. */
export const placeIn = ({ at }, { id, seconds }) => (at[id] ? { from: at[id], done: Math.round((at[id] / seconds) * 100) } : { from: 0 });
