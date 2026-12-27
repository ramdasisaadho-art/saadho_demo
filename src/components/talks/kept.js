import { useSyncExternalStore } from 'react';
import { stored } from '#lib/stored.js';

/*
  What this device remembers of the talks, and nothing else does: where each film was left, the last
  one watched, those saved for later, and whether more talks come by themselves at the list's foot. Without storage (a
  private window) it lasts as long as the page.
    { at: { <talk>: second }, last: <talk> | null, saved: [<talk>, …], comesBySelf: boolean }
  An older `bySelf` may still lie there: it was written down without anyone having chosen it, so it isn't heeded.
*/
const NOTHING = { at: {}, last: null, saved: [], comesBySelf: false };
// A film is worth going on with once it is under way and until it is nearly over
const BEGUN = 15;
const NEARLY_OVER = 30;
// How often, in seconds of film, its place is written down
const EVERY = 4;

const own = stored('saadho-talks', (found) => ({ ...NOTHING, ...found }));
const { read } = own;
const keep = (change) => own.write({ ...read(), ...change });

const all = (kept) => kept;
/** What is remembered, as it changes; nothing in the built page. pick(kept): the part one asks for, useKept((kept) => kept.saved): one is
    told only when that is another. It gives what is kept itself or a plain value, never an object made anew. */
export const useKept = (pick = all) => useSyncExternalStore(own.follow, () => pick(read()), () => pick(NOTHING));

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
/** …for one talk, told only when its own changes. */
export const usePlaceIn = (talk) => placeIn({ at: { [talk.id]: useKept((kept) => kept.at[talk.id]) } }, talk);
