import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';
import { lengthToSeconds } from '#lib/talks/length.js';

/* What a piece with talks in it takes from content/, as the talks' pages have it: the real talks, their words, and what a page of talks
   gives its cards. A piece only names its talks. */

/** Real talks, each hard in its own way. Written out: the bundler reads these names */
const FILES = import.meta.glob(
  [
    '/content/talks/the-mask-has-become-your-identity.yaml',
    '/content/talks/kali-maa-ki-tasveer-ghar-mein.yaml',
    '/content/talks/spiritual-path-making-job-feel-heavier.yaml',
    '/content/talks/live-sunday-satsang-87.yaml',
    '/content/talks/what-krishna-told-arjun.yaml',
    '/content/talks/why-is-the-west-so-lonely.yaml',
    '/content/talks/power-of-attention-satsang-q-and-a.yaml',
    '/content/talks/gurudev-sri-anish-at-stanford.yaml',
    '/content/talks/attachment-se-kaise-chhuten.yaml',
    '/content/talks/bhavnaon-ka-samudra-dubane-ki-firaak-mein.yaml',
    '/content/talks/when-all-your-desires-disappear.yaml',
    '/content/talks/how-fears-impact-our-expressions.yaml',
    '/content/talks/pursuit-of-happiness.yaml',
    '/content/talks/20-minutes-daily-with-sri-anish.yaml',
    '/content/talks/buddhi-ki-samajh-bhram-ka-doosra-naam.yaml',
    '/content/talks/is-navratri-asli-swaroop-ka-janm.yaml',
    '/content/talks/you-dont-need-to-escape-your-life.yaml',
    '/content/talks/wear-the-mask-just-do-not-become-it.yaml',
    '/content/talks/har-sadhak-ki-khoj-main-kaun-hoon.yaml',
    '/content/talks/why-a-child-has-more-potential-than-us.yaml',
    '/content/talks/destiny-is-everything-in-my-life-pre-decided.yaml',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** A talk by the name of its file. */
export function talkNamed(id) {
  const { length, published, ...said } = parse(FILES[`/content/talks/${id}.yaml`]);
  return { ...said, id, seconds: lengthToSeconds(length), published: String(published) };
}

export const words = parse(wordsOfTalks);
const { topics, tags } = parse(taxonomy);
const NAMES = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/**
 * What a page of talks gives its cards (TalksContext).
 * resume: whether this device remembers the films (it doesn't, unless the piece is about that);  href(key): where a subject leads
 * words: the page's, with what a piece has added
 */
export const contextOf = ({ words: own = words, resume = false, href = (key) => `/talks/on/${key}` } = {}) => ({
  words: own,
  features: { ...own.features, resume },
  subject: (key) => ({ key, name: NAMES.get(key) ?? key, link: { href: href(key) } }),
});

/** What is said is fetched as it is wanted, as it would be on the page. */
const SAID = import.meta.glob('/content/transcripts/*.yaml', { query: '?raw', import: 'default' });
const pathOf = (id) => `/content/transcripts/${id}.yaml`;

/** Real talks, in the order of `ids`. One without words to read says so. */
export const talksOf = (ids) => ids.map((id) => ({ ...talkNamed(id), ...(!SAID[pathOf(id)] && { isUnread: true }) }));

/** What is said in a talk: [[second, words], …]. */
export async function linesOf(id) {
  return parse(await SAID[pathOf(id)]()).lines.map((line) => {
    const end = line.indexOf(' ');
    return [lengthToSeconds(line.slice(0, end)) ?? 0, line.slice(end + 1)];
  });
}

/** As the page hands them to what is read (useReading.jsx). */
export const readWords = { ...words.read, playFrom: words.talk.playFrom };

export const CONTEXT = contextOf();
