import { getEntry } from 'astro:content';
import { z } from 'astro/zod';
import { listedArticles, subjectsOf } from '#lib/articles/listed.js';
import { toLines } from '#lib/readSection.js';

/** The articles: the whole of their page, its name and all of them (content/articles), newest first. */
export const articles = {
  name: 'Articles',
  designs: {
    // One under another, each with its picture beside it. Bare: what the designs under study begin from
    list: {},
  },
  attrs: {
    // After the number of minutes it takes to read one
    minutes: z.string(),
    // Before the name of the paper it stood in first
    from: z.string(),
  },
  holds: { opening: 1 },
  async read({ opening }, words, page) {
    const articles = await listedArticles();
    return {
      base: `/${page.id}`,
      intro: toLines(opening),
      articles,
      words: { minutes: words.minutes, from: words.from },
      find: { words: (await getEntry('articlesPage', 'articles')).data, ...(await subjectsOf(articles)) },
    };
  },
};
