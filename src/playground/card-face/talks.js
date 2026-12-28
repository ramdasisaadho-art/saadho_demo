import { talkNamed } from '../tools/shared/talks.js';

/** The newest, which stands large over the others. */
export const NEWEST = talkNamed('the-mask-has-become-your-identity');

/* Real talks, each hard in its own way, in the order they stand in: two to a row under the newest. The first is the one a state is about;
   then its neighbour with a short title in Hindi; a title of two words beside a long one; the longest talk, and one with no question;
   one with no summary, and a title of three lines. */
export const TALKS = [
  'what-krishna-told-arjun',
  'kali-maa-ki-tasveer-ghar-mein',
  'live-sunday-satsang-87',
  'attachment-se-kaise-chhuten',
  'gurudev-sri-anish-at-stanford',
  'why-is-the-west-so-lonely',
  'power-of-attention-satsang-q-and-a',
  'bhavnaon-ka-samudra-dubane-ki-firaak-mein',
].map(talkNamed);
