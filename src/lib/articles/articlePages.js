import { getCollection, getEntry } from 'astro:content';
import { photoNamed } from '#lib/images.js';
import { nextTalks } from '#lib/talks/next.js';
import { listedArticles } from './listed.js';

/** How many follow an article. */
const MOST = 3;

/** Those that come after each, as the talks' do (lib/talks/next.js): nearest by subject and by words, in the same language if there are such. */
function nextOf(articles, files) {
  const read = articles.filter(({ href }) => href);
  const bySlug = new Map(read.map((article) => [article.slug, article]));
  const { nextOf: near } = nextTalks({
    talks: read.map(({ slug, lang, minutes, topicKeys, tagKeys }) => ({ id: slug, language: lang, seconds: minutes * 60, tags: [...tagKeys, ...topicKeys] })),
    files,
    names: {},
    words: { also: '', alsoShorter: '' },
  });
  return (slug) => {
    const nearest = near(slug, { most: MOST }).map(({ talk }) => bySlug.get(talk.id));
    // With no more of its subjects, the newest, in its language first
    const others = read.filter((one) => one.slug !== slug && !nearest.includes(one));
    const isOwn = ({ lang }) => lang === bySlug.get(slug).lang;
    return [...nearest, ...others.sort((a, b) => isOwn(b) - isOwn(a))].slice(0, MOST);
  };
}

/** Whether a text is signed, as a letter is: its last paragraph is a few words that are no sentence ("Om Tat Sat, Sri Anish"). */
function isSigned(text) {
  const last = text.trim().split(/\n\s*\n/).at(-1);
  return last.length <= 60 && !/^[#<>*\d-]|[.!?।>]$/.test(last);
}

/**
 * The page of each article that has a text, at the name of its file in content/articles, as a route's getStaticPaths takes them.
 * props: { page: what SiteLayout is given, entry: its file, for its text, article, next: as listed.js gives them, signed, words,
 *   who: { photo, at: [across, down], near, href, en, hi }: who Gurudev is, as content/site/articles.yaml says it }
 */
export async function articlePages() {
  const entries = new Map((await getCollection('articles')).map((entry) => [entry.id, entry]));
  const articles = await listedArticles();
  const next = nextOf(articles, new Map([...entries].map(([id, { data }]) => [id, data])));
  const { theme, marks, section } = (await getEntry('pages', 'articles')).data;
  const { card, talk, sharing } = (await getEntry('talksPage', 'talks')).data;
  const own = (await getEntry('articlesPage', 'articles')).data;
  const words = { article: own.article, card: own.card, language: { hi: card.hi }, talk: { save: talk.save, saved: talk.saved }, sharing: { ...sharing, ...own.sharing } };
  const { photo: { name, at, near }, ...whoSays } = own.who;
  const who = { photo: await photoNamed(name), at: at.split(' '), near, ...whoSays };
  return articles.filter(({ href }) => href).map((article) => ({
    params: { slug: article.slug },
    props: {
      page: { title: article.title, description: article.summary ?? article.opening, theme, marks, section, draft: true },
      entry: entries.get(article.slug),
      article,
      next: next(article.slug),
      signed: isSigned(entries.get(article.slug).body),
      words,
      who,
    },
  }));
}
