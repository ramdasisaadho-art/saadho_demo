import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';
import { lengthToSeconds } from '#lib/talks/length.js';

/* Real talks, each hard in its own way, in the order they stand in: two to a row under the newest. */
const FILES = import.meta.glob(
  [
    '/content/talks/the-mask-has-become-your-identity.yaml',
    '/content/talks/what-krishna-told-arjun.yaml',
    '/content/talks/kali-maa-ki-tasveer-ghar-mein.yaml',
    '/content/talks/live-sunday-satsang-87.yaml',
    '/content/talks/attachment-se-kaise-chhuten.yaml',
    '/content/talks/gurudev-sri-anish-at-stanford.yaml',
    '/content/talks/why-is-the-west-so-lonely.yaml',
    '/content/talks/power-of-attention-satsang-q-and-a.yaml',
    '/content/talks/bhavnaon-ka-samudra-dubane-ki-firaak-mein.yaml',
  ],
  { query: '?raw', import: 'default', eager: true },
);

const of = (id) => {
  const { length, published, ...said } = parse(FILES[`/content/talks/${id}.yaml`]);
  return { ...said, id, seconds: lengthToSeconds(length), published: String(published) };
};

/** The newest, which stands large over the others. */
export const NEWEST = of('the-mask-has-become-your-identity');

/** The first is the one a state is about; then its neighbour with a short title in Hindi; a title of two words beside a
    long one; the longest talk, and one with no question; one with no summary, and a title of three lines. */
export const TALKS = [
  'what-krishna-told-arjun',
  'kali-maa-ki-tasveer-ghar-mein',
  'live-sunday-satsang-87',
  'attachment-se-kaise-chhuten',
  'gurudev-sri-anish-at-stanford',
  'why-is-the-west-so-lonely',
  'power-of-attention-satsang-q-and-a',
  'bhavnaon-ka-samudra-dubane-ki-firaak-mein',
].map(of);

const words = parse(wordsOfTalks);
const { topics, tags } = parse(taxonomy);
const NAMES = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/** What a page of talks gives its cards (TalksContext). Nothing that this device remembers of the films is read or written here. */
export const CONTEXT = {
  words,
  features: { ...words.features, resume: false },
  subject: (key) => ({ key, name: NAMES.get(key) ?? key, link: { href: `/talks/on/${key}` } }),
};
