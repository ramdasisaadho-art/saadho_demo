import { z } from 'astro/zod';
import { day } from '../talks/day.js';
import { keys, words } from '../talks/fields.js';
import { strictObject } from '../talks/strictObject.js';

/* An article: content/articles/<slug>.yaml. The topics and tags are keys of content/site/taxonomy.yaml, checked in
   loaders.js; the picture is a name in assets/images.yaml, checked as it is read (listed.js). */

export const article = strictObject('An article', {
  title: words('Every article needs its title'),
  language: z.enum(['en', 'hi'], { error: 'is en (English) or hi (Hindi): the language it is written in' }),
  // The day it was first published
  published: day,
  // How long it takes to read
  minutes: z.number().int('is whole minutes, like 5').min(1, 'is at least 1'),
  topics: keys('topics', 1, 2),
  tags: keys('tags', 1, 3),
  // Its first sentences, or what it is about: one to three sentences
  opening: words('Every article needs its opening, one to three sentences'),
  // One sentence of Gurudev's from it, word for word. Without one, the first of the opening stands for it
  line: words('Leave it out if there is none').optional(),
  // What it is about, in one or two sentences, as the writer puts it: at most 25 words. Leave it out if it isn't written
  summary: words('Leave it out if there is none')
    .refine((text) => text.split(/\s+/).length <= 25, 'is long: at most 25 words, one or two sentences')
    .optional(),
  // Three or four short thoughts of it, shown when the card opens: at most 12 words each, no question, no full stop
  points: z
    .array(
      words('Leave a point out rather than empty')
        .refine((text) => text.split(/\s+/).length <= 12, 'is long: a point is at most 12 words')
        .refine((text) => !/[?？]\s*$/.test(text), 'is a question: a point says what the article says')
        .refine((text) => !/[.।]\s*$/.test(text), 'ends with a full stop: leave it off'),
    )
    .min(3, 'has too few: three or four, or leave them out')
    .max(4, 'has too many: three or four')
    .optional(),
  // The paper it stood in first
  from: words('Leave it out if there is none').optional(),
  picture: words('Leave it out if there is none').optional(),
});
