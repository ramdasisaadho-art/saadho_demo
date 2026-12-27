import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';
import { lengthToSeconds } from '#lib/talks/length.js';

/* What a piece with talks in it and the theater takes from content/, as the talks' pages have it. */

/** What is said is fetched as it is wanted, as it would be on the page. */
const SAID = import.meta.glob('/content/transcripts/*.yaml', { query: '?raw', import: 'default' });
const pathOf = (id) => `/content/transcripts/${id}.yaml`;

/** Real talks, in the order of `ids`. files: import.meta.glob of their files, raw and eager. One without words to read says so. */
export const talksOf = (files, ids) =>
  ids.map((id) => {
    const { length, published, ...said } = parse(files[`/content/talks/${id}.yaml`]);
    return { ...said, id, seconds: lengthToSeconds(length), published: String(published), ...(!SAID[pathOf(id)] && { isUnread: true }) };
  });

/** What is said in a talk: [[second, words], …]. */
export async function linesOf(id) {
  return parse(await SAID[pathOf(id)]()).lines.map((line) => {
    const end = line.indexOf(' ');
    return [lengthToSeconds(line.slice(0, end)) ?? 0, line.slice(end + 1)];
  });
}

export const words = parse(wordsOfTalks);
/** As the page hands them to what is read (useReading.jsx). */
export const readWords = { ...words.read, playFrom: words.talk.playFrom };
const { topics, tags } = parse(taxonomy);
const NAMES = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/** What a page of talks gives its cards (TalksContext). Nothing that this device remembers of the films is read or written here. */
export const CONTEXT = {
  words,
  features: { ...words.features, resume: false },
  subject: (key) => ({ key, name: NAMES.get(key) ?? key, link: { href: `/talks/on/${key}` } }),
};
