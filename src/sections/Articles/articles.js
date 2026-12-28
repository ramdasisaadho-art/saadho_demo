import { z } from 'astro/zod';
import { listedArticles } from '#lib/articles/listed.js';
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
    // The foot under the list: the button, which of all are on show ({n} of {all}), what stands in its place while more are
    // coming, and what is said of the end ({time}, {n}) and read aloud as more came ({n})
    more: z.string(),
    shown: z.string(),
    coming: z.string(),
    began: z.string(),
    allOf: z.string(),
    came: z.string(),
  },
  holds: { opening: 1 },
  async read({ opening }, words) {
    return { intro: toLines(opening), articles: await listedArticles(), words: Object.fromEntries(['minutes', 'from', 'more', 'shown', 'coming', 'began', 'allOf', 'came'].map((name) => [name, words[name]])) };
  },
};
