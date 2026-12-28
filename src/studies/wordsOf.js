import talk from '#components/talks/talk.js?raw';
import article from '#components/articles/look/parts.js?raw';
import talks from '#sections/Talks/talks.js?raw';
import designs from './designs.js?raw';

/*
  What is said of a design: the comment over its line in designs.js, or in its section's own list
  (src/sections/Talks/talks.js, src/components/articles/look/parts.js), so that it is written once and is always there. One that is over
  several lines is about all of them together, and is said of none.
*/

/** { 'talks.tags.beads': 'Small beads of dark glass …' }: each entry's comment, by the names it stands in. */
function readComments(text) {
  const said = {};
  const path = []; // [indentation, name] of each list one is in
  let comment = [];
  let last = null; // the entry before, on the same level, with a comment of its own
  for (const line of text.split('\n')) {
    const note = line.match(/^\s*\/\/ ?(.*)/);
    const entry = line.match(/^(\s+)'?([\w-]+)'?: [[{]/);
    if (note) comment.push(note[1]);
    else {
      if (entry) {
        const [, { length: depth }, name] = entry;
        while (path.length && path.at(-1)[0] >= depth) path.pop();
        path.push([depth, name]);
        const key = path.map(([, one]) => one).join('.');
        if (comment.length) said[key] = comment.join(' ');
        else if (last?.depth === depth) delete said[last.key];
        last = { depth, key };
      } else if (line.trim()) last = null;
      comment = [];
    }
  }
  return said;
}

const STUDIED = readComments(designs.slice(designs.indexOf('export const STUDIES')));
const PICKED = { talks: readComments(talks), talk: readComments(talk), article: readComments(article) };

/** What is said of a design. path: [kind], or [kind, part] */
export function wordsOf(path = [], name) {
  const words = PICKED[path[0]]?.[['parts', ...path.slice(1), name].join('.')] ?? STUDIED[[...path, name].join('.')];
  return words && (/[.!?]$/.test(words) ? words : `${words}.`);
}
