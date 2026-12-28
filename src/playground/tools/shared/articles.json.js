/* /playground/articles.json: the real articles, with their pictures in all their widths, as their page is given them. The pictures
   are made on the server, so a piece can't read them from content/ itself. Only while you work (astro.config.mjs). */
import { listedArticles } from '#lib/articles/listed.js';

export const GET = async () => Response.json(await listedArticles());
