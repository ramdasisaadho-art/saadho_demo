import { z } from 'astro/zod';
import { strictObject } from '../talks/strictObject.js';
import { line, words } from '../talks/features.js';
import { PARTS, PLAIN, designsOf } from '../../components/articles/look/parts.js';

const LANGUAGES = ['en', 'hi'];
const inEach = (thing, names) => Object.fromEntries(LANGUAGES.map((lang) => [lang, words(`${thing}, ${lang}`, names)]));

/** One design for each part of the page an article is read on; a part that isn't named is plain. */
const lookOf = (part) => {
  const names = designsOf(part);
  return z.enum(names, { error: ({ input }) => `there is no "${input}" for "${part}" on the site. There is: ${names.join(', ')}. Another that is only being tried is moved to the site first (AGENTS.md, 8)` }).default(PLAIN[part]);
};

/** content/site/articles.yaml: the small words of the articles' page, those that aren't the talks' page's too. */
export const articlesPage = strictObject("The articles' page", {
  look: strictObject('The look of an article’s page', Object.fromEntries(PARTS.map((part) => [part, lookOf(part)]))).prefault({}),
  short: z.record(z.string(), line),
  titleOn: line,
  descriptionOn: line,
  heads: words('The heads', 'title all'),
  sentence: words('The sentence', 'on'),
  subjects: words('The subjects', 'saved language show showOne'),
  list: words('The list', 'count one countOn oneOn none more'),
  more: words('The way through the list', 'newer items'),
  foot: words('The foot of the list', 'came'),
  search: words('The search', 'label withinThese withinOne leave items everywhere elsewhere elsewhereOne'),
  found: strictObject('Where an article was found', { kinds: words('The kinds of place', 'title subject description') }),
  card: strictObject('A card', inEach('A card', 'minutes inShort close read things by')),
  article: strictObject("An article's own page", { back: line, from: line, next: line, parts: words('The names of its parts', LANGUAGES.join(' ')) }),
  sharing: words('Sharing', 'whole'),
});
