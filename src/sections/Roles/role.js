import { z } from 'astro/zod';
import { words } from '#lib/talks/fields.js';
import { strictObject } from '#lib/talks/strictObject.js';
import { share } from '#lib/smallTags.js';

/* An open role: content/roles/<key>.yaml, whose README.md tells an editor what each line is for; and the small words of all of them, content/site/roles.yaml. */

/** Where a role is done. */
const WHERE = ['ashram', 'city', 'home'];

const points = (name) => {
  const empty = `is empty: write at least one point under ${name}:, on a line of its own after "- "`;
  const missing = 'is missing: write it as a list, each point on a line of its own after "- "';
  return z.array(words('Leave a point out rather than empty'), { error: ({ input }) => (input === undefined ? missing : input === null ? empty : undefined) }).min(1, empty);
};

export const openRole = strictObject('A role', {
  order: z.number({ error: 'is a number, like 25: a role with a smaller one stands before it' }).optional(),
  sample: z.boolean().optional(),
  title: words('Every role needs its title'),
  department: words('Every role is in a department'),
  line: words('Leave it out if there is none').optional(),
  stipend: z.boolean({ error: 'is true (with a stipend) or false (offered freely), without quotes; or the line is left out' }).optional(),
  time: words('Write how much time it asks, like: 5 hours a week'),
  where: z.enum(WHERE, { error: `is one of ${WHERE.join(', ')}: where the role is done` }),
  place: words('Write the town, or: Online, from anywhere'),
  intro: words('Write one or two sentences that open the role'),
  does: points('does'),
  requirements: points('requirements'),
});

const said = words('Every one of these words is needed');
const photo = z.strictObject({ name: said, position: share.optional() });
const place = z.strictObject({ name: said, among: z.tuple([photo, photo], { error: 'is two photographs' }), beside: photo });

export const rolesWords = z.strictObject({
  filters: z.strictObject({ all: said, departments: said }),
  card: z.strictObject({ stipend: said, free: said, button: said }),
  list: z.strictObject({ more: said, shown: said, department: said, none: said }),
  detail: z.strictObject({ role: said, requirements: said, apply: said, close: said, before: said, next: said }),
  where: z.strictObject(Object.fromEntries(WHERE.map((where) => [where, place]))),
  instead: photo,
});
