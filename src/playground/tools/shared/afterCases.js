import { withFace } from '#lib/talks/faces.js';
import cases from './after-cases.json';

/** A few talks and what comes after each, as their pages are given it: { name of the case: { next, fullTalk … } } */
export default Object.fromEntries(
  Object.entries(cases).map(([of, { next, ...rest }]) => [of, { ...rest, next: next.map((one) => ({ ...one, talk: withFace(one.talk) })) }]),
);
