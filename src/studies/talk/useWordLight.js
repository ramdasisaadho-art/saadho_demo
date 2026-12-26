import { useLayoutEffect } from 'react';

/** As the sentences are (useSaying.js): the light is there a little before the voice. */
const AHEAD = 0.2;
/** Nobody speaks slower than so many letters a second: what is left of a sentence's time is a silence. */
const SLOWEST = 7;
/** The film may be taken elsewhere: so often it is asked where it is, in ms. */
const LOOKS_MS = 250;

/**
 * The light that goes along the words of a sentence as it is said: each of its elements has data-light, `to-come` or `on`,
 * and none once it was said. There are no times for a word: each has its share of the sentence's, by its letters.
 * said:     a ref to the sentence, whose children are its words
 * isSaid:   he is saying it now; else the whole of it is as if it were said, to be read
 * from, to: the second it begins at, and the next one;  clock(): the exact second the film is at
 */
export function useWordLight(said, { text, isSaid, from, to, clock }) {
  useLayoutEffect(() => {
    const words = [...said.current.children];
    const tell = (now) => words.forEach((word, i) => (i < now ? word.removeAttribute('data-light') : (word.dataset.light = i > now ? 'to-come' : 'on')));
    if (!isSaid) return tell(Infinity);
    const letters = text.length + 1;
    const lasts = Math.min(to - from, letters / SLOWEST);
    let far = 0;
    const ends = words.map((word) => (far += word.textContent.length) / letters);
    let timer;
    const go = () => {
      const at = (clock() + AHEAD - from) / lasts;
      const now = ends.findIndex((end) => end > at);
      tell(now < 0 ? Infinity : now);
      timer = setTimeout(go, now < 0 ? LOOKS_MS : Math.min(LOOKS_MS, Math.max(16, (ends[now] - at) * lasts * 1000)));
    };
    go();
    return () => clearTimeout(timer);
  }, [said, text, isSaid, from, to, clock]);
}
