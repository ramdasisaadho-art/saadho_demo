import { useEffect, useRef, useState } from 'react';
import { passes } from '#lib/talks/filters.js';
import { byKind, onlyIn, surer, together } from '#lib/talks/places.js';

/** How many talks two answers have together. */
const countOf = ([found, heard]) => together(found.talks, heard.talks).counts.all;

/** How long the typing rests before an answer is looked for, in ms. */
const REST = 160;
/** How long an answer waits for what has to be fetched, in ms: longer, and it comes in two parts. */
const PATIENCE = 1500;
const SILENCE = { talks: [], isGuess: false };

/**
 * The answer to the words asked for, from all that is written of the items and what is said in them.
 * It comes whole, so that nothing on the page moves twice; until it is there, the one before it stands.
 *
 * asked: the words;  items, topics, tags: all there are;  chosen: what the search stays in
 * kind:  only where it is found there (places.js), or null
 * most:  how many to bring; or how many of each kind, { title: 2, said: 4, … }, each talk under its strongest place:
 *        an object that stays the same while its numbers do
 * inFilms: whether what is said is searched (the feature "said")
 * loadSource: brings the page's own search (ListPage.jsx)
 * Returns null until there is one, then { asked, failed } or
 *   { asked, kind, counts, led, list, total, subjects, near, beyond }
 * list: the first `most` as [{ id, places, text }], a place that is said with its { at, text, marks },
 *   and read(n), a promise of the same for the n-th of its moments (`along`, said.js);  led: how many talks each kind leads;
 * kind: the one asked for, unless nothing is found there;  beyond: how many more every talk would have.
 */
export function useFound(asked, { items, topics, tags, chosen, narrowed, kind, most, inFilms, loadSource }) {
  const [answer, setAnswer] = useState(null);
  const last = useRef(null);
  useEffect(() => {
    if (!items) return;
    let here = true;

    async function put({ search, textOf }, answered) {
      const [found, heard] = surer(search.find(asked, chosen), answered);
      const isIn = new Set(items.filter((item) => passes(item, chosen)).map(({ id }) => id));
      const heardIn = heard.talks.filter(({ id }) => isIn.has(id));
      const all = together(found.talks, heardIn);
      const kindNow = all.counts[kind] ? kind : null;
      const only = onlyIn(all, heardIn, kindNow);
      const groups = byKind(all);
      const some = typeof most === 'number' ? only.slice(0, most) : Object.entries(groups).flatMap(([one, talks]) => talks.slice(0, most[one]));
      const list = await Promise.all(
        some.map(async ({ id, places }) => ({
          id,
          places: await Promise.all(places.map(async (place) => (place.kind === 'said' ? { ...place, ...(await heard.read(id)), read: (n) => heard.read(id, n) } : place))),
          text: textOf?.(id) ?? {},
        })),
      );
      const led = Object.fromEntries(Object.entries(groups).map(([one, talks]) => [one, talks.length]));
      const beyond = narrowed ? countOf(surer(search.find(asked), answered)) - all.counts.all : 0;
      if (here) setAnswer({ asked, kind: kindNow, counts: all.counts, led, list, total: only.length, subjects: found.subjects, near: found.near, beyond });
      last.current = asked;
    }

    // Without a connection what is written still stands
    const putAll = (from, heard) => put(from, heard).catch(() => put(from, SILENCE));

    async function look() {
      let from;
      try {
        const source = await loadSource();
        from = { ...source, search: await source.wakeSearch({ items, topics, tags }) };
      } catch {
        if (here) setAnswer({ asked, failed: true });
        return;
      }
      const both = Promise.all([inFilms ? from.searchSaid(asked).catch(() => SILENCE) : SILENCE, from.wakeTexts?.().catch(() => {})]);
      const inTime = await Promise.race([both, new Promise((late) => setTimeout(late, PATIENCE))]);
      if (!here) return;
      if (!inTime) await put(from, SILENCE);
      if (here) await putAll(from, (await both)[0]);
    }
    const rest = setTimeout(look, last.current === asked ? 0 : REST);
    return () => {
      here = false;
      clearTimeout(rest);
    };
  }, [asked, items, topics, tags, chosen, narrowed, kind, most, inFilms, loadSource]);
  return answer;
}
