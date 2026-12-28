import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfArticles from '/content/site/articles.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';

/** The words of the talks' page, as content/site/talks.yaml has them. */
export const words = parse(wordsOfTalks);
/** Those of an article's card, by its language: content/site/articles.yaml. */
export const cardWords = parse(wordsOfArticles).card;
const { topics, tags } = parse(taxonomy);
const NAMES = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/**
 * What a page of talks gives its cards (TalksContext).
 * resume: whether this device remembers the films (it doesn't, unless the piece is about that);  href(key): where a subject leads
 * words: the page's, or with what a piece has added
 */
export const contextOf = ({ words: own = words, resume = false, href = (key) => `/talks/on/${key}` } = {}) => ({
  words: own,
  features: { ...own.features, resume },
  subject: (key) => ({ key, name: NAMES.get(key) ?? key, link: { href: href(key) } }),
});

export const CONTEXT = contextOf();
