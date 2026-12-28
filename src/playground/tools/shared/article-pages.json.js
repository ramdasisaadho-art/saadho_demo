/* /playground/article-pages.json: what the page of each article is given but its text, by its slug: { article, next, words, theme, marks }. The
   text is on the page itself (article-page/given/articleOf.js). Only while you work (astro.config.mjs). */
import { articlePages } from '#lib/articles/articlePages.js';

export const GET = async () => {
  const pages = await articlePages();
  return Response.json(Object.fromEntries(pages.map(({ params, props: { page, article, next, words } }) => [params.slug, { article, next, words, theme: page.theme, marks: page.marks }])));
};
