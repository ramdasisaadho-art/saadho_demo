import { getCollection, getEntry } from 'astro:content';
import { countChoices } from './talks/filters.js';
import { talksForPage } from './talks/load.js';
import { say } from './talks/tell.js';

/** The pages that are a list, by their address: whose words they have (content/site), and its items, as the counts take them. */
export const LISTS = {
  talks: { words: 'talksPage', items: async () => talksForPage(await getCollection('talks')), hasTags: true },
  articles: { words: 'articlesPage', items: async () => (await getCollection('articles')).map(({ data }) => data) },
};

/**
 * Every page the site has from content/pages, as a route's getStaticPaths takes them: one for each
 * file, at its address. A page that is a list is also built once for each of its subjects,
 * /talks/on/anger, with that subject chosen and named in its title.
 * props: { page: its entry, data: its front matter, subject?: a topic's or a tag's key }
 */
export async function sitePages() {
  const pages = await getCollection('pages');
  const own = pages.map((page) => ({ params: { slug: page.id }, props: { page, data: { ...page.data, ownTitle: page.data.title } } }));
  const lists = own.filter(({ props }) => props.page.id in LISTS);
  return [...own, ...(await Promise.all(lists.map(subjectsOf))).flat()];
}

/** Those of one list, for its own route, whose address is [...on]. */
export const pagesOf = async (id) =>
  (await sitePages())
    .filter(({ props }) => props.page.id === id)
    .map(({ params, props }) => ({ params: { on: params.slug.slice(id.length + 1) || undefined }, props }));

async function subjectsOf({ props: { page, data } }) {
  const { words, items, hasTags } = LISTS[page.id];
  const { titleOn, descriptionOn } = (await getEntry(words, page.id)).data;
  const { topics, tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const counts = countChoices(await items(), topics, tags);
  return [...topics.map((t) => ({ ...t, n: counts.topics[t.key] })), ...(hasTags ? tags : []).map((t) => ({ ...t, n: counts.tags[t.key] }))]
    .filter(({ n }) => n)
    .map(({ key, name, n }) => ({
      params: { slug: `${page.id}/on/${key}` },
      props: { page, subject: key, data: { ...data, title: say(titleOn, { subject: name }), description: say(descriptionOn, { subject: name, n }) } },
    }));
}
