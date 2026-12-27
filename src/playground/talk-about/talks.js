import { parse } from 'yaml';
import page from '/content/site/talks.yaml?raw';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import valley from '/assets/paintings/valley-by-day.webp?url';
import { lengthToSeconds } from '#lib/talks/length.js';
import { transcriptsToRead } from '#lib/talks/load.js';

/* Talks as their pages have them, from their own files: the one it is drawn with, and those that are hard to stand well. */

/** What is hard about each: its file's name. */
const NAMES = {
  mask: 'the-mask-has-become-your-identity',
  shortTitle: 'samyama',
  longHindi: 'bhavnaon-ka-samudra-dubane-ki-firaak-mein',
  longSummary: 'vasna-kya-hoti-hai-kahan-se-aati-hai',
  noSummary: 'can-we-overcome-suffering',
  nothingSaid: 'art-of-authenticity',
  titleAlone: 'why-there-is-so-much-suffering-in-the-world',
  oneSubject: 'now-is-the-time-to-upgrade-our-consciousness',
  threeSubjects: 'neo-spirituality-or-truth',
};

const FILES = import.meta.glob(
  [
    '/content/{talks,transcripts}/{the-mask-has-become-your-identity,samyama,bhavnaon-ka-samudra-dubane-ki-firaak-mein,vasna-kya-hoti-hai-kahan-se-aati-hai,can-we-overcome-suffering}.yaml',
    '/content/{talks,transcripts}/{art-of-authenticity,why-there-is-so-much-suffering-in-the-world,now-is-the-time-to-upgrade-our-consciousness,neo-spirituality-or-truth}.yaml',
  ],
  { query: '?raw', import: 'default', eager: true },
);
const read = (kind, id) => FILES[`/content/${kind}/${id}.yaml`] && parse(FILES[`/content/${kind}/${id}.yaml`]);

const names = Object.fromEntries(parse(taxonomy).tags.map(({ key, name }) => [key, name]));

/** { talk, tags, said }: what TalkPage is given of a talk, its lines among it. */
export const talks = Object.fromEntries(
  Object.entries(NAMES).map(([hard, id]) => {
    const { length, ...told } = read('talks', id);
    const talk = { ...told, id, seconds: lengthToSeconds(length) };
    const own = read('transcripts', id);
    return [hard, { talk, tags: talk.tags.map((key) => ({ key, name: names[key] })), said: transcriptsToRead(talk, new Map(own && [[id, own]]), false) }];
  }),
);

const words = parse(page);
export const pageWords = { ...words, skies: { valley: { painting: { src: valley } } } };
