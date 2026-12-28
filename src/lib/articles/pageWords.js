import { z } from 'astro/zod';
import { strictObject } from '../talks/strictObject.js';
import { line, words } from '../talks/features.js';

/** content/site/articles.yaml: the small words of the articles' page, those that aren't the talks' page's too. */
export const articlesPage = strictObject("The articles' page", {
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
  card: strictObject('A card', Object.fromEntries(['en', 'hi'].map((lang) => [lang, words(`A card, ${lang}`, 'minutes inShort close read things by')]))),
  article: words("An article's own page", 'back from next'),
  sharing: words('Sharing', 'whole'),
});
