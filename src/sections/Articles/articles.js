import { z } from 'astro/zod';
import { listedArticles } from '#lib/articles/listed.js';
import { photoNamed } from '#lib/images.js';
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
    // The photograph at the page's head, by its name in assets/images.yaml
    picture: z.string(),
  },
  holds: { opening: 1 },
  async read({ opening }, words) {
    return {
      intro: toLines(opening),
      picture: await photoNamed(words.picture),
      articles: await listedArticles(),
      words: { minutes: words.minutes, from: words.from },
    };
  },
};
