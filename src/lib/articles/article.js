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
  // The paper it stood in first
  from: words('Leave it out if there is none').optional(),
  picture: words('Leave it out if there is none').optional(),
});
