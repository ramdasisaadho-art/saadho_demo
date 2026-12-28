/* /playground/article-pages.json: what the page of each article is given but its text, by its slug: { article, next, words, theme, marks, look }. The
   text is on the page itself (article-page/given/articleOf.js). Only while you work (astro.config.mjs). */
import { articleLook } from '#components/articles/look/articleLook.js';
import { articlePages } from '#lib/articles/articlePages.js';

export const GET = async () => {
  const [pages, look] = await Promise.all([articlePages(), articleLook()]);
  return Response.json(Object.fromEntries(pages.map(({ params, props: { page, article, next, words } }) => [params.slug, { article, next, words, theme: page.theme, marks: page.marks, look }])));
};
