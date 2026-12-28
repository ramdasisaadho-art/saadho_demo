import { useEffect, useMemo, useState } from 'react';
import { fetched } from '#lib/fetched.js';

/** Every talk, newest first (pages/talks/list.json.js), or null until it has come. */
export function useAllTalks() {
  const [talks, setTalks] = useState(null);
  useEffect(() => {
    let here = true;
    fetched('/talks/list.json').then((list) => here && setTalks(list), () => {});
    return () => {
      here = false;
    };
  }, []);
  return talks;
}

/**
 * The talks with their summaries and questions, by id. Those the page was built with have them; the rest
 * are fetched once a list needs one that hasn't come. Each stays the same object from then on, so its card needn't be drawn again.
 * built: what the page was built with, its talks (`items`) and the newest of all (talks.js);  needed: those on show, if they are to have their texts
 */
export function useTexts(built, needed) {
  const [texts, setTexts] = useState(null);
  const own = useMemo(() => new Map([...built.items, ...(built.newest ? [built.newest] : [])].map((talk) => [talk.id, talk])), [built]);
  const lacks = Boolean(needed && !texts && needed.some(({ id }) => !own.has(id)));
  useEffect(() => {
    if (!lacks) return;
    let here = true;
    Promise.all([fetched('/talks/list.json'), fetched('/talks/texts.json')]).then(([talks, all]) => {
      const byId = new Map(all.map((text) => [text.id, text]));
      if (here) setTexts(new Map(talks.map((talk) => [talk.id, own.get(talk.id) ?? { ...talk, ...byId.get(talk.id) }])));
    }, () => {});
    return () => {
      here = false;
    };
  }, [lacks, own]);
  return texts ?? own;
}
