import { z } from 'astro/zod';
import { strictObject } from '../talks/strictObject.js';
import { line, words } from '../talks/features.js';

const LANGUAGES = ['en', 'hi'];
const inEach = (thing, names) => Object.fromEntries(LANGUAGES.map((lang) => [lang, words(`${thing}, ${lang}`, names)]));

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
  card: strictObject('A card', inEach('A card', 'minutes inShort close read things by')),
  article: strictObject("An article's own page", { back: line, from: line, next: line, parts: words('The names of its parts', LANGUAGES.join(' ')) }),
  who: strictObject('Who Gurudev is', {
    photo: strictObject('His photo', {
      name: line,
      at: z.string().regex(/^[\d.]+% [\d.]+%$/, 'is where his face is in the photo, across and then down, like 47% 30%'),
      near: z.number().min(1),
    }),
    href: line,
    ...inEach('Who Gurudev is', 'says hint link'),
  }),
  sharing: words('Sharing', 'whole'),
});
