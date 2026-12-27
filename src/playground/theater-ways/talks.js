import { talksOf } from '../tools/shared/theater/talks.js';

/** The newest, which stands large, and those under it. */
const IDS = [
  'the-mask-has-become-your-identity',
  'what-krishna-told-arjun',
  'kali-maa-ki-tasveer-ghar-mein',
  'live-sunday-satsang-87',
  'why-is-the-west-so-lonely',
  'attachment-se-kaise-chhuten',
  'gurudev-sri-anish-at-stanford',
];
/* Real talks, as the talks' page has them. Written out: the bundler reads these names */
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
export const TALKS = talksOf(FILES, IDS);

/** Drafts: what the ways into the theater say. */
export const SAYS = {
  theater: 'Theater',
  watch: 'Watch in the theater',
  goOn: 'Go on in the theater',
  here: 'Play here',
  play: 'Videos play',
  playHere: 'here',
  playThere: 'in the theater',
};
