import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';
import { lengthToSeconds } from '#lib/talks/length.js';

/* Real talks for the piece: long titles and short, Hindi and English, none asked to six, one without a summary. */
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
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** A talk by the name of its file. */
export function talkNamed(id) {
  const { length, published, ...talk } = parse(FILES[`/content/talks/${id}.yaml`]);
  return { id, ...talk, published: String(published), seconds: lengthToSeconds(length) };
}

const words = parse(wordsOfTalks);
const { tags } = parse(taxonomy);

/** What the talks' pieces are told (TalksContext). */
export const context = {
  words,
  features: words.features,
  subject: (key) => ({ key, name: tags.find((tag) => tag.key === key)?.name ?? key, link: { href: `/talks?on=${key}` } }),
};
