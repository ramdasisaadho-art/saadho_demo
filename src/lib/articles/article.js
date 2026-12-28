import { z } from 'astro/zod';
import { day } from '../talks/day.js';
import { keys, words } from '../talks/fields.js';
import { strictObject } from '../talks/strictObject.js';

/* An article: content/articles/<slug>.yaml. The topics and tags are keys of content/site/taxonomy.yaml, checked in
   loaders.js; the picture is a name in assets/images.yaml, checked as it is read (listed.js). */

const count = (text) => text.split(/\s+/).length;

/* The three kinds of what a card says when it opens (src/components/articles/…). A question is what the article answers, and
   `begins` the two or three sentences, word for word, where the answer starts; a quote is one sentence of Gurudev's; things are
   three that one will understand from it, the strongest first. */
const short = z
  .strictObject(
    {
      question: words('Leave it out if there is none').optional(),
      begins: words('Leave it out if there is none').optional(),
      quote: words('Leave it out if there is none').optional(),
      things: z.array(words('Leave a thing out rather than empty')).optional(),
    },
    { error: (issue) => (issue.code === 'unrecognized_keys' ? `doesn't know ${issue.keys.map((k) => `"${k}"`).join(', ')}. It may have question and begins, or quote, or things` : undefined) },
  )
  .superRefine((short, ctx) => {
    const say = (message) => ctx.addIssue({ code: 'custom', message });
    const kinds = [short.question !== undefined || short.begins !== undefined ? 'question' : '', short.quote !== undefined ? 'quote' : '', short.things !== undefined ? 'things' : ''].filter(Boolean);
    if (kinds.length !== 1) return say('is one of three kinds, and only one: question with begins, or quote, or things');
    const [kind] = kinds;
    if (kind === 'question') {
      if (short.question === undefined || short.begins === undefined) return say('a question needs its begins too, and begins its question');
      if (count(short.question) > 14) say('question is long: at most 14 words');
      if (!/[?？]$/.test(short.question)) say('question ends with a question mark');
      if (count(short.begins) < 25 || count(short.begins) > 60) say(`begins has ${count(short.begins)} words: two or three sentences of the article, 25 to 60 words`);
    } else if (kind === 'quote') {
      if (count(short.quote) > 22) say('quote is long: one sentence of at most 22 words');
    } else {
      if (short.things.length !== 3) say(`things has ${short.things.length}: there are exactly three, the strongest first`);
      for (const thing of short.things) if (count(thing) > 10) say(`the thing "${thing}" is long: at most 10 words`);
    }
  });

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
  // What one reads when its card opens: one of three kinds, whichever suits the article best
  short: short.optional(),
  // The paper it stood in first
  from: words('Leave it out if there is none').optional(),
  picture: words('Leave it out if there is none').optional(),
});
