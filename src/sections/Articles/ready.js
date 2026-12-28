import { makeSearch } from '#lib/talks/search.js';

/* What searches the articles (`loadSource`, parts/list/ListPage.jsx): the talks' own search, made as it is first needed. */

let search = null;

/** An article's tags lead to it, but only the topics are subjects to choose here. */
export async function wakeSearch({ items, topics, tags }) {
  if (search) return search;
  const { find, ...rest } = makeSearch({ talks: items, topics, tags });
  const isTopic = new Set(topics.map(({ key }) => key));
  search = {
    ...rest,
    find: (...asked) => {
      const { subjects, ...found } = find(...asked);
      return { ...found, subjects: subjects.filter(({ key }) => isTopic.has(key)) };
    },
  };
  return search;
}

export const makeReady = wakeSearch;
