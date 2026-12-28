import { z } from 'astro/zod';

/* Fields that a talk's file and an article's have alike (talk.js, ../articles/article.js). */

/** Words that may not be empty. what: what to do about it */
export const words = (what) => z.string().trim().min(1, `is empty. ${what}`);

/** The topics or tags a file names: keys of content/site/taxonomy.yaml, each once, from min to max of them. */
export const keys = (name, min, max) =>
  z
    .array(z.string().min(1, 'has an empty place'), {
      error: (issue) => (issue.code === 'invalid_type' ? `${issue.input === undefined ? 'is missing' : 'is not a list'}: write it like ${name}: [${name === 'topics' ? 'mind, emotions' : 'anger, peace'}]` : undefined),
    })
    .min(min, `has none: there is at least ${min} of them`)
    .max(max, { error: (issue) => `has ${issue.input.length}, and there may be ${max} at most. Keep the ones that say most` })
    .refine((list) => new Set(list).size === list.length, 'names one twice');
