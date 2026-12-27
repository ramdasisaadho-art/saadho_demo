import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';
import { lengthToSeconds } from '#lib/talks/length.js';

/* TODO(component, mid): six pieces still read real talks and make a TalksContext by themselves: this, card-face, card-still and talk-about (talks.js), first-film/films.js and
   list-foot/words.js, and the date is made text in different ways. tools/shared/theater/talks.js (`talksOf`, used by theater-ways and theater-linked) is the same thing done once:
   make playground/tools/shared/talks.js of it, with `talkNamed(id)` and `context`; each piece then only names its talks. A new field in a talk or in the context is then added once. */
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
