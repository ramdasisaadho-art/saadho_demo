import { faceOf } from '#lib/talks/faces.js';
import { talksOf } from '../tools/shared/theater/talks.js';

/* Real talks: one with a bright picture, the longest titles there are in Hindi and in English, the second on a dark picture, and one
   whose words nobody has written down */
const IDS = ['wear-the-mask-just-do-not-become-it', 'har-sadhak-ki-khoj-main-kaun-hoon', 'why-a-child-has-more-potential-than-us', 'destiny-is-everything-in-my-life-pre-decided'];
const FILES = import.meta.glob(
  [
    '/content/talks/wear-the-mask-just-do-not-become-it.yaml',
    '/content/talks/har-sadhak-ki-khoj-main-kaun-hoon.yaml',
    '/content/talks/why-a-child-has-more-potential-than-us.yaml',
    '/content/talks/destiny-is-everything-in-my-life-pre-decided.yaml',
  ],
  { query: '?raw', import: 'default', eager: true },
);
export const TALKS = talksOf(FILES, IDS).map((talk) => ({ ...talk, face: faceOf(talk.id) }));
