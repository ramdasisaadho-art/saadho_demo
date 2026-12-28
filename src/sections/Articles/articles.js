import { getEntry } from 'astro:content';
import { z } from 'astro/zod';
import { listedArticles, subjectsOf } from '#lib/articles/listed.js';
import { photoNamed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';

/** The articles: the whole of their page, its name and all of them (content/articles), newest first. Its small words are in content/site/articles.yaml. */
export const articles = {
  name: 'Articles',
  designs: {
    // The newest large, its photo beside its words, and the others under it as cards, three in a row
    cards: {},
  },
  attrs: {
    // The photograph at the page's head, by its name in assets/images.yaml
    picture: z.string(),
  },
  holds: { opening: 1 },
  async read({ opening }, { picture }, page) {
    const articles = await listedArticles();
    return {
      base: `/${page.id}`,
      intro: toLines(opening),
      picture: await photoNamed(picture),
      articles,
      words: (await getEntry('articlesPage', 'articles')).data,
      find: await subjectsOf(articles),
    };
  },
};
