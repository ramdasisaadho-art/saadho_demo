/* Indian words in English letters, as people write them: "bakti" is bhakti, "krod" krodh, "siva" shiva.
   The breath of a letter (bh, dh, kh …) and the h of sh are left out or added, and vowels come as they please.

   Only the words that the talks' titles, subjects, summaries and questions have in Hindi letters too are read
   so kindly: in English a letter more is another word ("tank", "thank"). An English word that is taken for one of
   them all the same belongs in english.js. */

import { IN_HINDI } from './english.js';
import { FIT, fitting, known } from './match.js';
import { difference, unbreathed } from './sound.js';
import { isHindi, isSmall } from './words.js';

/** What a word spelled another way fits, of what the word itself does: a true spelling comes first. */
const CLOSE = 0.9;
/** How far the vowels may be apart, by the number of consonants. */
const NEAR = [0, 0, 0.1, 0.35];
const MOST = 0.5;

const agree = (a, b) => difference(a, b) <= (NEAR[a.bones.length] ?? MOST);
const soundAlike = (one, other) => one.sounds.some((a) => other.sounds.some((b) => a.bones === b.bones && agree(a, b)));
/** The same but for the breath of its letters, both in English letters: Hindi ones say it (क्रोध is not करोड़). */
const isClose = (one, other) => !one.hindi && !other.hindi && one.word !== other.word && !one.sounds[0].english && !other.sounds[0].english
  && unbreathed(one.sounds[0].bones) === unbreathed(other.sounds[0].bones) && agree(one.sounds[0], other.sounds[0]);

/** Written otherwise and said just the same, as a machine may write it: "bacti". */
const isHeardAs = (asked, one) => !one.hindi && asked.sounds[0].bones === one.sounds[0].bones && difference(asked.sounds[0], one.sounds[0]) <= NEAR[2];

/**
 * vocabulary: the words that are written of the talks, as match.js knows them
 * Returns fits(word, vocabulary) → Map(place in the list → fit): the words of any vocabulary that fit the word,
 * or what it is another spelling of.
 */
export function makeNames(vocabulary) {
  const hindi = new Map();
  for (const one of vocabulary) if (one.hindi) for (const { bones } of one.sounds) hindi.set(bones, [...(hindi.get(bones) ?? []), one]);
  const names = vocabulary.filter((one) => {
    const { bones, english } = one.sounds[0];
    return !one.hindi && bones.length > 1 && !english && !isSmall(one.word) && !Object.hasOwn(IN_HINDI, one.word) && hindi.get(bones)?.some((its) => soundAlike(one, its));
  });
  const isName = (word) => names.some((name) => name.word === word);

  return function fits(word, among) {
    const found = fitting(word, among);
    if (isHindi(word) || isSmall(word) || Object.hasOwn(IN_HINDI, word)) return found;
    const asked = known(word), spelled = names.filter((name) => isClose(asked, name));
    const add = (i, fit) => { if (fit > (found.get(i) ?? 0)) found.set(i, fit); };
    // Once a name is known in it, what only shares its consonants goes: "krod" is krodh, not करोड़ nor "crowd"
    if (spelled.length) for (const [i, fit] of found) if (fit < FIT.whole && !isHeardAs(asked, among[i])) found.delete(i);
    for (const name of spelled) for (const [i, fit] of fitting(name.word, among)) add(i, fit * CLOSE);
    if (spelled.length || isName(word)) among.forEach((one, i) => { if (isClose(asked, one)) add(i, CLOSE); });
    // As someone types: "bakt"
    if (!found.size && word.length > 3) {
      const [{ bones, vowels }] = asked.sounds, begins = unbreathed(bones);
      for (const { word: name, sounds: [its] } of names) {
        if (unbreathed(its.bones).startsWith(begins) && its.vowels[1] === vowels[1]) for (const [i, fit] of fitting(name, among)) add(i, fit * CLOSE * CLOSE);
      }
    }
    return found;
  };
}
