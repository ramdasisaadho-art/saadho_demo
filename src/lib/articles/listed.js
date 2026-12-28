import { getCollection, getEntry } from 'astro:content';
import { photoNamed } from '#lib/images.js';
import { dayOf } from '#lib/talks/tell.js';
import { readingMinutes } from './minutes.js';

/** Its picture by its name, or a stop that names the article's file. */
const pictureOf = ({ id, data }) => photoNamed(data.picture).catch((e) => {
  throw new Error(`content/articles/${id}.mdx, picture: ${e.message}`);
});

/** The first sentence of a few, with the quotation mark that closes it; Hindi ends one with । */
const firstOf = (sentences) => /^.*?[.!?।]+[”’"]*(?=\s|$)/s.exec(sentences)?.[0] ?? sentences;

/** The articles as a page shows them, newest first. What each has is said in src/sections/Articles/ArticlesPage.jsx. */
export async function listedArticles() {
  const { topics } = (await getEntry('taxonomy', 'taxonomy')).data;
  const nameOf = (key) => topics.find((topic) => topic.key === key).name;
  const entries = (await getCollection('articles')).sort((a, b) => b.data.published.localeCompare(a.data.published) || a.id.localeCompare(b.id));
  return Promise.all(entries.map(async (entry) => {
    const { title, language, published, topics: keys, tags, opening, line = firstOf(opening), summary, short, from, picture } = entry.data;
    return {
      slug: entry.id,
      // Where it is read, once it has a text
      href: entry.body?.trim() ? `/articles/${entry.id}` : undefined,
      title,
      lang: language,
      published,
      day: dayOf(published),
      minutes: readingMinutes(entry.body),
      topics: keys.map(nameOf),
      topicKeys: keys,
      tagKeys: tags,
      opening,
      line,
      summary,
      short,
      from,
      picture: picture && (await pictureOf(entry)),
    };
  }));
}

/** The subjects these articles have, as the page offers them (sections/Articles/articles.js): { topics, tags }, the topics with the most articles first. */
export async function subjectsOf(articles) {
  const { topics, tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const howMany = ({ key }) => articles.filter(({ topicKeys }) => topicKeys.includes(key)).length;
  return {
    // No tags under them: a tag only leads the search to an article
    topics: topics.filter(howMany).sort((a, b) => howMany(b) - howMany(a)).map(({ key, name }) => ({ key, name, tags: [] })),
    tags: tags.filter(({ key }) => articles.some(({ tagKeys }) => tagKeys.includes(key))),
  };
}
