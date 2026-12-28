import { faceOf } from '#lib/talks/faces.js';
import { talksOf } from '../tools/shared/talks.js';

/* Real talks: one with a bright picture, the longest titles there are in Hindi and in English, the second on a dark picture, and one
   whose words nobody has written down */
const IDS = ['wear-the-mask-just-do-not-become-it', 'har-sadhak-ki-khoj-main-kaun-hoon', 'why-a-child-has-more-potential-than-us', 'destiny-is-everything-in-my-life-pre-decided'];
export const TALKS = talksOf(IDS).map((talk) => ({ ...talk, face: faceOf(talk.id) }));
