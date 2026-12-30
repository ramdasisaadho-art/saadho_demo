import { stopFor } from './check.js';

/* Astro's own complaints about one file of the talks, the articles or the open roles, said as the other mistakes are, in the words of
   an editor: "content/talks/<file>.yaml, <what is wrong>". Two kinds come from Astro itself: a file
   whose words do not fit the shape (talk.js, transcript.js, ../articles/article.js), and a file that is not YAML at all.
   Anything else is let through as it is. */

// What to write instead, by the field that was wrong
const WRITE = {
  length: 'length: "4:03"',
  published: 'published: "2026-12-08"',
  draft: 'draft: true',
  youtube: 'youtube: wcjvAjEM0LU',
};
// What a file can't be without, said where it is empty
const NEEDS = {
  talks: 'A talk needs youtube, title, published, length, language, topics and tags (content/talks/README.md)',
  roles: 'A role needs title, department, time, where, place, intro, does and requirements (content/roles/README.md)',
  articles: 'An article needs title, language, published, topics, tags and opening',
};
const A = { string: 'text', number: 'a number', boolean: 'true or false', array: 'a list', object: 'a group of fields', null: 'nothing' };

/** One of zod's "Expected type X, received Y" as what is wrong and what to write. */
function wrongType(path, expected, received) {
  const example = WRITE[path] ? ` Write ${WRITE[path]}` : '';
  if (received === 'null') return `is empty: write it after the colon.${example}`;
  if (expected === 'string' && received === 'object') return 'has a colon followed by a space (": ") in it, which starts another field. Put the whole text in quotes';
  if (expected === 'string' && ['number', 'boolean'].includes(received)) return `is read as ${A[received]}, and ${path || 'this'} is text. Put it in quotes${WRITE[path] ? `: ${WRITE[path]}` : ''}`;
  if (expected === 'array') return `is ${A[received]} where a list is wanted. Put it in square brackets, like ${path || 'name'}: [one, two]`;
  if (expected === 'boolean') return `is ${received === 'string' ? 'text' : A[received]}; it is true, written without quotes, or the line is left out.${example}`;
  return `is ${A[received] ?? received}, and ${A[expected] ?? expected} is wanted here`;
}

/** The lines of Astro's report of a file whose words do not fit, one problem to a line. */
function fitProblems(file, body, folder) {
  const found = body.split('\n').filter((line) => line.trim()).map((line) => {
    const [, written, rest = line] = /^\s*([^:]*?):\s?(.*)$/.exec(line) ?? [];
    const path = (written ?? '').trim();
    // For a wrong kind of value Astro says the field's name twice
    const said = rest.replace(new RegExp(`^${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:\\s`), '');
    const type = /Expected type `"(\w+)"`, received `"(\w+)"`/.exec(said);
    const what = type ? wrongType(path, type[1], type[2]) : said === 'Required' ? (path ? `is missing: add the line "${path}:"` : `is empty. ${NEEDS[folder] ?? ''}`.trim()) : said;
    return { path, type: Boolean(type), text: `${file}, ${path ? `${path}: ` : ''}${what}` };
  });
  // Of a value of the wrong kind nothing else is worth saying ("has more than three" of a word)
  return found.filter((one) => one.type || !found.some((other) => other.type && other.path === one.path)).map((one) => one.text);
}

// What a YAML reader says when a file is not YAML, and what an editor has most likely done
const YAML_SLIPS = [
  [/Tabs are not allowed/, 'a line starts with a Tab. Indent with spaces (two for each step in), never the Tab key'],
  [/Nested mappings are not allowed/, 'a text has a colon followed by a space (": ") in it, which starts another field. Put the whole text in quotes, like title: "Why: it is so"'],
  [/Missing closing "?quote/i, 'a quote was opened and not closed. Close it at the end of the text'],
  [/Implicit map keys need to be followed by map values|Block (sequence|collection) entries must/, 'a line is not written as "field: words". Each line is a field name, a colon, a space, then its words'],
  [/Implicit keys need to be on a single line/, 'a line starts at the edge without a field name. If it belongs to the words over it, start it with two spaces, as they do'],
  [/Flow sequence in block collection must be sufficiently indented|Unexpected flow-seq-end|Flow sequence/, 'a list in square brackets is not closed or not set out right: [one, two]'],
  [/Map keys must be unique/, 'a field is written twice. Keep one'],
];

/** The words of a file that is not YAML: where, what it most likely is, and the line itself. */
function yamlProblem(file, reason) {
  const [headline, ...excerpt] = reason.split('\n');
  const line = /line (\d+)/.exec(headline)?.[1];
  const slip = YAML_SLIPS.find(([pattern]) => pattern.test(headline))?.[1];
  const written = headline.replace(/ at line .*$/, '').replace(/:$/, '');
  return [`${file}${line ? `, line ${line}` : ''}: ${slip ?? `it is not written the way these files are (${written})`}\n${excerpt.filter((l) => l.trim()).map((l) => `    ${l.replace(/\t/g, '<Tab>')}`).join('\n')}`.trimEnd()];
}

/** Astro's error, as the same kind of mistake the other checks make, or the error itself if it is of another kind. */
export function plainly(error, folder, extension = '.yaml') {
  // Astro makes parts of its message bold with **
  const message = String(error?.message ?? '').replace(/\*\*/g, '');
  const whose = ['articles', 'roles'].includes(folder) ? folder : 'talks';
  const fit = /^\w+ → (\S+) data does not match collection schema\.\n([\s\S]*)$/.exec(message);
  if (fit) return catching(() => stopFor(fitProblems(`content/${folder}/${fit[1]}${extension}`, fit[2], folder), whose));
  const parse = /content\/([^\s]+?\.(?:yaml|mdx)) failed to parse: ([\s\S]*)$/.exec(message);
  if (parse) return catching(() => stopFor(yamlProblem(`content/${parse[1]}`, parse[2]), whose));
  return error;
}

const catching = (stop) => {
  try {
    stop();
  } catch (error) {
    return error;
  }
};
