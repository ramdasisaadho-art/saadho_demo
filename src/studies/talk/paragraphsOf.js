import { endsSentence } from '#components/talks/read/piecesOf.js';

/* What is said comes in lines of ten to twenty seconds. A page to read wants paragraphs, and nobody has said
   where they are: they end where a sentence does, and best where he was silent for a moment. */

/** How long a paragraph is, in letters: no shorter, no longer, and best. A machine that writes no full stops
    leaves nothing to rest on inside of one, so those are shorter. */
const LEAST = 260;
const MOST = 880;
const BEST = 420;
const BEST_WITHOUT_STOPS = 320;

/** Words that lean on what comes after them, and Hindi's that lean on what went before: no paragraph ends between. */
const LEANS_ON = /(^|\s)(the|an?|of|to|and|or|but|in|on|at|for|from|with|by|as|is|are|was|be|have|has|not|very|that|this|what|when|if|so|because|my|your|his|her|our|their|i|you|we|they|he|she|it|और|कि|जो|एक|यह|वो|वह|ये|मैं|तुम|हम)$/i;
const LEANS_BACK = /^(का|की|के|को|से|में|पर|ने|है|हैं|हो|हूं|था|थी|थे|तो|ही|भी|और|कि)(\s|$)/;
const middleOf = (numbers) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)];

/**
 * lines: [[second, words], …]. Returns { paragraphs: [[number of its first line, the one after its last], …],
 * hasStops: whether its sentences end in a full stop }.
 */
export function paragraphsOf(lines) {
  const hasStops = lines.filter(([, words]) => endsSentence(words)).length > lines.length / 2;
  const best = hasStops ? BEST : BEST_WITHOUT_STOPS;
  // A line that took longer than its letters do has a silence in it: how long, in seconds
  const took = lines.slice(1).map(([at], i) => at - lines[i][0]);
  const pace = middleOf(took.map((seconds, i) => seconds / Math.max(1, lines[i][1].length)));
  const silence = took.map((seconds, i) => Math.max(0, seconds - lines[i][1].length * pace));

  const endsAfter = (i) => {
    if (endsSentence(lines[i][1])) return 3;
    return LEANS_ON.test(lines[i][1]) || LEANS_BACK.test(lines[i + 1][1]) ? -1 : 0;
  };

  const paragraphs = [];
  for (let first = 0; first < lines.length; ) {
    let letters = 0;
    let end = lines.length;
    let most = -Infinity;
    for (let i = first; i < lines.length; i++) {
      letters += lines[i][1].length;
      if (letters > MOST && most > -Infinity) break;
      if (i === lines.length - 1) {
        // What is left makes one of its own only if it is long enough to
        if (letters < MOST) end = lines.length;
        break;
      }
      if (letters < LEAST) continue;
      const good = endsAfter(i) + Math.min(silence[i], 5) / 5 - (1.5 * Math.abs(letters - best)) / best;
      if (good > most) [most, end] = [good, i + 1];
    }
    paragraphs.push([first, end]);
    first = end;
  }
  return { paragraphs, hasStops };
}
