import { getEntry } from 'astro:content';

/** The look of the articles' pages, whole: { part: the name of its design } (parts.js), as content/site/articles.yaml says it. */
export const articleLook = async () => (await getEntry('articlesPage', 'articles')).data.look;
