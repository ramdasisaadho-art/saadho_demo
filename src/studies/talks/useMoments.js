import { useMemo, useRef, useState } from 'react';
import { whereFilmIs } from './found/whereFilmIs.js';

/** So near (s) before a moment the film has come to it: the player begins at whole seconds. */
const NEAR = 1.5;

/**
 * The moments a film was found at, one of them on show: at first the best, then the one that is asked for, or the
 * one the film has come to as it plays.
 * said: its place of the kind "said", as useFound gives it, or undefined
 * Returns null without one, else { at, text, marks }, the one on show, and
 *   along         where all of them are in the film, 0–1, in its order;  n: which of them it is
 *   go(n)         shows the n-th; answers with its second
 *   move(by, on)  shows the next (1), or the one before (-1), round and round; answers with its second. While the film
 *                 plays (on) and hasn't come to the one on show, that is the next
 *   sent(second)  the film was sent there
 *   follow(second)  the film is there: the last moment it has passed is shown, before them all the first
 */
export function useMoments(said) {
  const order = useMemo(() => said?.along.map((where, i) => ({ where, i })).sort((a, b) => a.where - b.where), [said]);
  const [moved, setMoved] = useState(null);
  // Every moment with its second, read once the film plays
  const all = useRef({});
  // Where the film is
  const [where] = useState(whereFilmIs);
  const film = useRef(0);
  if (!said) return null;

  // Another search begins again with its best
  const { at, text, marks, n } = moved?.said === said ? moved : { ...said, n: order.findIndex(({ i }) => !i) };
  const show = (read, one) => setMoved({ ...read, said, n: one });
  async function go(one) {
    const read = await said.read(order[one].i).catch(() => null);
    if (read) show(read, one);
    return read?.at;
  }

  return {
    at,
    text,
    marks,
    n,
    along: order.map(({ where }) => where),
    go,
    move: (by, on) => go(on && by > 0 && film.current < at - NEAR ? n : (n + by + order.length) % order.length),
    sent(second) {
      film.current = second;
      where.sent(second);
    },
    follow(second) {
      if (all.current.said !== said) {
        const mine = { said };
        all.current = mine;
        Promise.all(order.map(({ i }) => said.read(i))).then((reads) => (mine.reads = reads), () => {});
      }
      if (where.heard(second) === null) return;
      film.current = second;
      const { reads } = all.current;
      if (!reads) return;
      const one = Math.max(0, reads.findLastIndex((read) => read.at <= second));
      if (one !== n) show(reads[one], one);
    },
  };
}
