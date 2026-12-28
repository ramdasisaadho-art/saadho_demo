/*
  What is said in a talk, a sentence or so at a time. The transcript has it in lines of ten to twenty seconds, which
  begin and end anywhere in a sentence, and a third of them have no full stops at all. So the lines are read as one text,
  cut where a sentence ends, or, where none does for long, where one would draw breath; never in a word.
*/

/** Letters: longer than MOST is cut, into pieces of about GOOD; shorter than FEW stands with the one before it. */
const MOST = 150;
const GOOD = 110;
const FEW = 30;
/** How far from the middle of its room a cut may be moved to a better place. */
const REACH = 55;
/** Nobody speaks slower than so many letters a second: a line that lasts longer has a silence at its end. */
const SLOWEST = 6;
/** A silence of so many seconds ends a sentence. */
const SILENCE = 5;
/** Letters: what belongs together ends with the first sentence after so many, or after at most so many where none does. */
const PASSAGE = 280;
const LONGEST = 460;

const END = `[.?!।॥…]+["'”’)\\]]*`;
const ENDS = new RegExp(`${END}(?=\\s|$)`, 'g');
const AT_END = new RegExp(`${END}$`);
/** Whether these words end where a sentence does. */
export const endsSentence = (words) => AT_END.test(words);
/** A full stop that ends no sentence: Mr. Dr. J. */
const NO_END = /(?:^|\s)(?:mr|mrs|ms|dr|st|sri|vs|no|[a-z])\.$/i;
/** Words a new breath is often taken before. */
const BEFORE = /^(?:and|but|so|because|or|if|when|that|which|who|then|और|लेकिन|मगर|तो|क्योंकि|कि|या|जब|अगर|यदि|फिर|जो|इसलिए)(?=\s)/i;
/** Words that lean on the next one: none is taken after them. */
const LEANS = /\s(?:a|an|the|to|of|in|on|at|with|for|from|and|but|or|is|are|was|be|i|we|you|they|my|our|your|very|के|का|की|को|में|से|ने|एक|और|यह|वह|जो|कि)$/i;

/**
 * lines: [[second, words], …];  length: the talk's own, in seconds
 * Returns [{ at, text, opens, parts: [{ line, from, to, shift }] }]: the second each begins at, guessed by its share of
 * its line's letters (half are within 0.8 seconds of the voice, nine in ten within 2: measured on three talks against
 * YouTube's times of each word); whether a passage opens with it; and where in the lines it stands: the letters
 * from…to of a line are at from + shift in the piece.
 */
export function piecesOf(lines, length) {
  const spans = [];
  let text = '';
  lines.forEach(([at, words], line) => {
    const lasts = (lines[line + 1]?.[0] ?? length) - at;
    const speaks = Math.min(lasts, words.length / SLOWEST);
    spans.push({ line, at, speaks, isBroken: lasts - speaks > SILENCE, from: text.length, to: text.length + words.length });
    text += `${words} `;
  });

  const cuts = sentenceEnds(text, spans);
  // Where the voice begins again after one
  const silences = new Set(spans.filter(({ isBroken }) => isBroken).map(({ to }) => to + 1));
  const pieces = [];
  let from = 0;
  for (const to of cuts) {
    for (const [a, b] of breaths(text, from, to, spans)) {
      const before = pieces.at(-1);
      const isShort = b - a < FEW || (before && before[1] - before[0] < FEW);
      if (before && isShort && b - before[0] <= MOST) before[1] = b;
      else pieces.push([a, b]);
    }
    from = to;
  }

  let first = 0;
  return inPassages(pieces.flatMap(([a, b]) => {
    while (/\s/.test(text[a])) a++;
    const words = text.slice(a, b).trimEnd();
    if (!words) return [];
    while (spans[first].to <= a) first++;
    const parts = [];
    for (let i = first; spans[i] && spans[i].from < a + words.length; i++) {
      const { line, from: begins, to } = spans[i];
      parts.push({ line, from: Math.max(0, a - begins), to: Math.min(to, a + words.length) - begins, shift: begins - a });
    }
    const { at, speaks, from: begins, to } = spans[first];
    return [{ at: at + (speaks * (a - begins)) / (to - begins), text: words, isNew: silences.has(a), parts }];
  }));
}

/** What belongs together: a few sentences, to the end of one; a silence ends it too. */
function inPassages(pieces) {
  let letters = LONGEST;
  return pieces.map(({ isNew, ...piece }, n) => {
    const isEnd = n > 0 && endsSentence(pieces[n - 1].text);
    const opens = isNew || letters >= LONGEST || (isEnd && letters >= PASSAGE);
    letters = (opens ? 0 : letters) + piece.text.length;
    return { ...piece, opens };
  });
}

/** Where its sentences end, the end of the text among them. */
function sentenceEnds(text, spans) {
  const ends = [...text.matchAll(ENDS)]
    .map((end) => end.index + end[0].length)
    .filter((end) => !NO_END.test(text.slice(Math.max(0, end - 6), end)));
  const silences = spans.filter(({ isBroken }) => isBroken).map(({ to }) => to);
  return [...new Set([...ends, ...silences, text.length])].sort((a, b) => a - b);
}

/** A sentence as it is, or cut where one would draw breath: [[from, to], …]. */
function breaths(text, from, to, spans) {
  if (to - from <= MOST) return [[from, to]];
  const many = Math.ceil((to - from) / GOOD);
  const room = (to - from) / many;
  const middle = from + room;
  let best = null;
  for (let i = Math.max(from + 1, Math.floor(middle - REACH)); i < Math.min(to - 1, middle + REACH); i++) {
    if (text[i] !== ' ') continue;
    // The end of a line is where the captions' own machine heard a pause
    const isLine = spans.some((span) => span.to === i);
    const worth =
      Math.abs(i - middle) -
      (/[,;:—–]/.test(text[i - 1]) ? 60 : 0) -
      (isLine ? 36 : 0) -
      (BEFORE.test(text.slice(i + 1, i + 12)) ? 20 : 0) +
      (LEANS.test(text.slice(Math.max(0, i - 8), i)) ? 40 : 0);
    if (!best || worth < best.worth) best = { i, worth };
  }
  // No word ends there: the next that does
  const next = text.indexOf(' ', Math.ceil(middle));
  const cut = best?.i ?? (next > 0 && next < to ? next : to);
  return cut >= to ? [[from, to]] : [[from, cut], ...breaths(text, cut + 1, to, spans)];
}

/** The piece a second falls in, by its number; the first before that. */
export const pieceAt = (pieces, second) => Math.max(0, pieces.findLastIndex(({ at }) => at <= second));

/** Words found in the lines (Map: a line's number → [[from, to], …]) as they stand in the pieces: Map(piece → its marks). */
export function marksIn(pieces, marks) {
  if (!marks?.size) return new Map();
  return new Map(
    pieces.flatMap(({ parts }, n) => {
      const here = parts.flatMap(({ line, from, to, shift }) =>
        (marks.get(line) ?? []).flatMap(([a, b], i) => (a >= from && b <= to ? [{ line, n: i, mark: [a + shift, b + shift] }] : [])),
      );
      return here.length ? [[n, here]] : [];
    }),
  );
}

/** Those in one piece, as Marked takes them; undefined where there are none. marks: marksIn's */
export const marksOf = (marks, n) => marks.get(n)?.map(({ mark }) => mark);
