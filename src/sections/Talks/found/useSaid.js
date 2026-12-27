import { useCallback, useEffect, useMemo, useState } from 'react';

/**
 * The moments something is said at in a film, with his words, in the film's order: the best few, and on asking all.
 * place:  the place of the kind "said", as the answer gives it, or undefined
 * isRead: they are to be read now. Before that there is the best alone
 * few: how many are shown at first, of how many: a number, or (all) => a number
 * grow(apply): what they stand in makes room for more of them
 * Returns { list: [{ at, text, marks }], rest: how many more there are, read(): a promise, once they are there, all() }
 */
export function useSaid(place, isRead, { few = 5, grow = straight } = {}) {
  const most = typeof few === 'function' ? few(place?.along.length ?? 0) : few;
  const best = useMemo(() => (place ? [{ at: place.at, text: place.text, marks: place.marks }] : []), [place]);
  const [got, setGot] = useState(null);
  const list = got && got.place === place ? got.list : best;
  const read = useCallback(
    async (many = most, put = straight) => {
      if (!place) return;
      const all = await Promise.all(place.along.slice(0, many).map((_where, n) => place.read(n))).catch(() => null);
      if (all) put(() => setGot((now) => (now?.place === place && now.list.length >= all.length ? now : { place, list: all.sort((a, b) => a.at - b.at) })));
    },
    [place, most],
  );
  useEffect(() => {
    if (isRead) read();
  }, [isRead, read]);
  return { list, rest: (place?.along.length ?? 0) - list.length, read, all: () => read(Infinity, grow) };
}

const straight = (apply) => apply();
