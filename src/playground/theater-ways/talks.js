import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';
import { lengthToSeconds } from '#lib/talks/length.js';

/* Real talks, as the talks' page has them, each with what is said in it. */
const FILES = import.meta.glob(
  [
    '/content/talks/the-mask-has-become-your-identity.yaml',
    '/content/talks/what-krishna-told-arjun.yaml',
    '/content/talks/kali-maa-ki-tasveer-ghar-mein.yaml',
    '/content/talks/live-sunday-satsang-87.yaml',
    '/content/talks/why-is-the-west-so-lonely.yaml',
    '/content/talks/attachment-se-kaise-chhuten.yaml',
    '/content/talks/gurudev-sri-anish-at-stanford.yaml',
  ],
  { query: '?raw', import: 'default', eager: true },
);
/** What is said is fetched as it is wanted, as it would be on the page. */
const SAID = import.meta.glob(
  [
    '/content/transcripts/the-mask-has-become-your-identity.yaml',
    '/content/transcripts/what-krishna-told-arjun.yaml',
    '/content/transcripts/kali-maa-ki-tasveer-ghar-mein.yaml',
    '/content/transcripts/live-sunday-satsang-87.yaml',
    '/content/transcripts/why-is-the-west-so-lonely.yaml',
    '/content/transcripts/attachment-se-kaise-chhuten.yaml',
    '/content/transcripts/gurudev-sri-anish-at-stanford.yaml',
  ],
  { query: '?raw', import: 'default' },
);

/** The newest, which stands large, and those under it. */
export const TALKS = Object.keys(FILES)
  .map((path) => path.match(/([\w-]+)\.yaml$/)[1])
  .map((id) => {
    const { length, published, ...said } = parse(FILES[`/content/talks/${id}.yaml`]);
    return { ...said, id, seconds: lengthToSeconds(length), published: String(published) };
  })
  .toSorted((a, b) => order(a) - order(b));

function order({ id }) {
  return ['the-mask-has-become-your-identity', 'what-krishna-told-arjun', 'kali-maa-ki-tasveer-ghar-mein', 'live-sunday-satsang-87', 'why-is-the-west-so-lonely', 'attachment-se-kaise-chhuten', 'gurudev-sri-anish-at-stanford'].indexOf(id);
}

/** What is said in a talk: [[second, words], …]. */
export async function linesOf(id) {
  return parse(await SAID[`/content/transcripts/${id}.yaml`]()).lines.map((line) => {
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

/** Drafts: what the ways into the theater say. */
export const SAYS = {
  theater: 'Theater',
  watch: 'Watch in the theater',
  goOn: 'Go on in the theater',
  here: 'Play here',
  leave: 'Back to the talks',
  play: 'Videos play',
  playHere: 'here',
  playThere: 'in the theater',
};
