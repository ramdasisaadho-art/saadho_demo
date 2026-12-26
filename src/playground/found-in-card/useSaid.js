import { useMemo, useState } from 'react';

/** How many of the moments are shown at first. */
const FEW = 5;

/**
 * The moments something is said at in a film, with his words, in the film's order: the best few, and on asking all.
 * place: the place of the kind "said", as the answer gives it, or undefined
 * grow(apply): the card makes room for more of them
 * Returns { list: [{ at, text, marks }], rest: how many more there are, read(): a promise, once they are fetched, all() }
 */
export function useSaid(place, grow) {
  const best = useMemo(() => (place ? [{ at: place.at, text: place.text, marks: place.marks }] : []), [place]);
  const [got, setGot] = useState({ place, list: best });
  const list = got.place === place ? got.list : best;
  async function read(most = FEW, put = (apply) => apply()) {
    if (!place || list.length >= Math.min(most, place.along.length)) return;
    const all = await Promise.all(place.along.slice(0, most).map((_where, n) => place.read(n))).catch(() => null);
    if (all) put(() => setGot({ place, list: all.sort((a, b) => a.at - b.at) }));
  }
  return { list, rest: (place?.along.length ?? 0) - list.length, read, all: () => read(Infinity, grow) };
}
