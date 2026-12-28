import { useLayoutEffect, useRef } from 'react';
import { ms, token } from '#lib/motion.js';

/** As the sentences are (useSaying.js): the light is there a little before the voice. */
const AHEAD = 0.2;
/** Nobody speaks slower than so many letters a second: what is left of a sentence's time is a silence. */
const SLOWEST = 7;
/** The film may be taken elsewhere: so often it is asked where it is, and further than this from the light the light goes there; in ms. */
const LOOKS_MS = 250;
const OFF_MS = 150;

/**
 * The light that goes along the words of a sentence as it is said. Its whole way is told once, as the sentence begins, and the browser runs it
 * by itself: each word's own opacity (paler until he comes to it, --to-come) and that of the gold over it (its ::after, sentence.css). So
 * nothing is styled or drawn while he speaks, and where something changes (a pause, a jump) each goes on softly from what it is just then.
 * There are no times for a word: each has its share of the sentence's, by its letters.
 * said:     a ref to the sentence, whose children are its words;  ends: how many of its letters are said with each of them
 * isSaid:   he is saying it now; else the whole of it is as if it were said, to be read
 * from, to: the second it begins at, and the next one;  clock(): the exact second the film is at
 */
export function useWordLight(said, { ends, isSaid, from, to, clock }) {
  const wasSaid = useRef(false);
  useLayoutEffect(() => {
    // A new line is already at rest. Reading every word's opacity here would force layout of the whole transcript as it opens.
    if (!isSaid && !wasSaid.current) return;
    wasSaid.current = isSaid;
    if (!isSaid) return tell(said.current, ends.map(() => 0));
    const letters = ends.at(-1) + 1;
    const lasts = Math.min(to - from, letters / SLOWEST) * 1000;
    let began = Infinity;
    const look = () => {
      const at = (clock() + AHEAD - from) * 1000;
      if (Math.abs(performance.now() - at - began) < OFF_MS) return;
      began = performance.now() - at;
      tell(said.current, ends.map((end) => Math.max(0, (end / letters) * lasts - at)));
    };
    look();
    const looks = setInterval(look, LOOKS_MS);
    return () => clearInterval(looks);
  }, [said, ends, isSaid, from, to, clock]);
}

/** Tells the light its way from now on. ends: in how many ms each word will have been said, 0 for one that was */
function tell(said, ends) {
  const [comes, goes, easing] = [ms('--dur'), ms('--dur-bloom'), token('--ease-tone')];
  const toCome = getComputedStyle(said).getPropertyValue('--to-come');
  // All of them end together: at each end the browser would have something to do
  const duration = ends.at(-1) + comes + goes;
  const before = said.getAnimations({ subtree: true });
  const ways = [...said.children].flatMap((word, i) => {
    const [at, gone] = [ends[i - 1] ?? 0, ends[i]];
    const lit = Math.max(at + comes, gone);
    const waits = Math.min(goes, at);
    const ink = at ? [[waits, toCome], [at, toCome], [at + comes, 1]] : [[goes, 1]];
    const gold = gone ? [[waits, 0], [at, 0], [at + comes, 1], [lit, 1], [lit + goes, 0]] : [[goes, 0]];
    return [
      { word, way: ink, isStill: !at, rests: '1' },
      { word, way: gold, isStill: !gone, rests: '0', pseudoElement: '::after' },
    ].map((one) => ({ ...one, now: getComputedStyle(word, one.pseudoElement).opacity }));
  });
  before.forEach((one) => one.cancel());
  for (const { word, way, isStill, rests, pseudoElement, now } of ways) {
    if (isStill && now === rests) continue;
    const frames = [[0, now], ...way, [duration, rests]].map(([when, opacity]) => ({ offset: when / duration, opacity, easing }));
    word.animate(frames, { duration, pseudoElement });
  }
}
