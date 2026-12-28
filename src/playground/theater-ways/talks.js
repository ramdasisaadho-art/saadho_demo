import { talksOf } from '../tools/shared/talks.js';

/** Real talks: the newest, which stands large, and those under it. */
const IDS = [
  'the-mask-has-become-your-identity',
  'what-krishna-told-arjun',
  'kali-maa-ki-tasveer-ghar-mein',
  'live-sunday-satsang-87',
  'why-is-the-west-so-lonely',
  'attachment-se-kaise-chhuten',
  'gurudev-sri-anish-at-stanford',
];
export const TALKS = talksOf(IDS);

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
