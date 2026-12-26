import { z } from 'astro/zod';
import { day } from './day.js';
import { lengthToSeconds } from './length.js';
import { strictObject } from './strictObject.js';

/* A talk: content/talks/<slug>.yaml. The slug is its address, /talks/<slug>, fixed once made. The
   topics and tags are keys of content/site/taxonomy.yaml, checked in check.js. */

const words = (what) => z.string().trim().min(1, `is empty. ${what}`);
const keys = (name, min, max) =>
  z
    .array(z.string().min(1, 'has an empty place'), {
      error: (issue) => (issue.code === 'invalid_type' ? `${issue.input === undefined ? 'is missing' : 'is not a list'}: write it like ${name}: [${name === 'topics' ? 'mind, emotions' : 'anger, peace'}]` : undefined),
    })
    .min(min, `has none: a talk has at least ${min} of them`)
    .max(max, { error: (issue) => `has ${issue.input.length}, and a talk has at most ${max}. Keep the ones that say most` })
    .refine((list) => new Set(list).size === list.length, 'names one twice');

const other = z.string({ error: 'is the name of a talk’s file, like the-mask-has-become-your-identity' }).min(1, 'is empty. Leave it out if there is none');
const place = z
  .string({ error: 'is a time in quotes, like "25:23"' })
  .refine((t) => lengthToSeconds(t) !== null, { error: (issue) => `is "${issue.input}", which is not a time like "25:23" or "1:02:03"` })
  .transform(lengthToSeconds);

/** The longer talk one was cut from: its name, or with the place in it, { talk, from, to } in seconds. */
const fullTalk = z.preprocess(
  (full) => (typeof full === 'string' ? { talk: full } : full),
  strictObject('fullTalk', { talk: other, from: place.optional(), to: place.optional() })
    .refine(({ from, to }) => (from === undefined) === (to === undefined), 'has from or to alone: give both, or neither')
    .refine(({ from, to }) => from === undefined || from < to, 'ends before it begins: from comes before to'),
);

export const talk = strictObject('A talk', {
  youtube: z.string({ error: 'is the 11 letters after v= in the YouTube address, like wcjvAjEM0LU' }).regex(/^[\w-]{11}$/, {
    error: (issue) => {
      const given = /(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/.exec(issue.input)?.[1];
      return given ? `is the whole address. Write only the 11 letters: youtube: ${given}` : 'is the 11 letters after v= in the YouTube address, like "wcjvAjEM0LU"';
    },
  }),
  title: words('Every talk needs its title'),
  // What the title's tail said that a reader would miss: "ASK #59", "Part 2"
  subtitle: words('Leave it out if there is none').optional(),
  published: day,
  length: z
    .string()
    .refine((l) => lengthToSeconds(l) !== null, { error: (issue) => `is "${issue.input}", which is not a length. A length is minutes and seconds, like "12:12", or "1:02:03" for over an hour` }),
  language: z.enum(['hi', 'en'], { error: 'is hi (Hindi) or en (English): the language spoken' }),
  topics: keys('topics', 1, 2),
  tags: keys('tags', 1, 3),
  // Talks to go on to from this one, by the names of their files, in this order. They come before those the
  // site finds by itself (next.js), which fill up what is left of the three
  related: z.array(other).min(1, 'is empty: leave it out if there are none').max(3, 'has more than three: three are shown').optional(),
  // It was cut from this longer talk, which is here too
  fullTalk: fullTalk.optional(),
  // The same film is here under another title: the two are never offered beside each other
  copyOf: other.optional(),
  summary: words('Leave it out if there is none').optional(),
  // The questions answered in the talk, each a whole sentence
  questions: z.array(words('Leave a question out rather than empty')).min(1, 'is empty: leave it out if there are none').optional(),
  // Which of YouTube's three still frames of the film to use, when the picked one is a poor one
  still: z.union([z.literal(1), z.literal(2), z.literal(3)], { error: "is 1, 2 or 3: which of YouTube's three frames" }).optional(),
  // Left out of the lists, the search and the built site until it is ready; while you work (make dev) it has its page
  draft: z.boolean().optional(),
});
