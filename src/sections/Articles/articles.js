import { getEntry } from 'astro:content';
import { z } from 'astro/zod';
import { listedArticles, subjectsOf } from '#lib/articles/listed.js';
import { coverSizes } from '#lib/coverSizes.js';
import { paintingNamed } from '#lib/images.js';
import { countChoices } from '#lib/talks/filters.js';

/** The groups of words every list has. What isn't said of articles is as the talks' page says it (content/site/talks.yaml). */
const GROUPS = ['sentence', 'subjects', 'list', 'more', 'foot', 'search', 'heads', 'bar', 'talk'];

/** The articles: the page that finds them, with all of them (content/articles), newest first. Its words are in content/site/articles.yaml. */
export const articles = {
  name: 'Articles',
  titled: false,
  designs: {
    // The newest large, its photo beside its words, and the others under it as cards, three in a row
    cards: {},
  },
  attrs: {
    // The painting at the page's head, by its name in assets/images.yaml
    picture: z.string(),
  },
  holds: { title: false },
  async read(_, { picture: name }, page) {
    const articles = await listedArticles();
    const { topics, tags } = await subjectsOf(articles);
    const common = (await getEntry('talksPage', 'talks')).data;
    const own = (await getEntry('articlesPage', 'articles')).data;
    const picture = await paintingNamed(name);
    const isHere = (key) => topics.some((topic) => topic.key === key);
    return {
      base: `/${page.id}`,
      // With a subject its title is the subject's
      title: page.ownTitle,
      subject: page.subject ?? null,
      picture: { ...picture, sizes: coverSizes(picture, '100vw', '480px') },
      articles,
      topics,
      tags,
      // Those with the most articles first
      first: topics.map(({ key }) => key),
      words: {
        ...own,
        ...Object.fromEntries(GROUPS.map((group) => [group, { ...common[group], ...own[group] }])),
        // The talks' five places, with the subjects that have an article
        places: common.places.map((place) => ({ ...place, subjects: place.subjects.filter(isHere) })).filter(({ subjects }) => subjects.length),
      },
      features: { lang: true, save: true },
      built: { counts: countChoices(articles.map(({ topicKeys, tagKeys, lang }) => ({ topics: topicKeys, tags: tagKeys, language: lang })), topics, tags) },
    };
  },
};
