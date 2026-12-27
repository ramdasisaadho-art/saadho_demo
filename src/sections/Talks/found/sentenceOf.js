import { piecesOf } from '#components/talks/read/piecesOf.js';
import { saidIn } from '#components/talks/theater/useTheater.jsx';

/* By its marks: the same line may be found for another word, which he says in another sentence of it */
const kept = new WeakMap();

/**
 * A moment that was found, as the way into the theater takes one (useTheater, `to`): { at, begins, find() }. It is told with the second its line
 * begins at, and a line holds several sentences: `begins` is where the one with the word does, known once find() has fetched what he says.
 * moment: { at, marks }, of a place of the kind "said"
 */
export function sentenceOf(talk, { at, marks }) {
  if (!kept.has(marks)) {
    const moment = {
      at,
      begins: undefined,
      async find() {
        // What is searched is said in the talk's own language, which is the first
        const [{ lines }] = await saidIn(talk);
        moment.begins ??= beginOf(lines, talk.seconds, moment.at, marks[0]?.[0] ?? 0);
        return moment.begins;
      },
    };
    kept.set(marks, moment);
  }
  return kept.get(marks);
}

/** letter: where the word stands in the line that begins at a second, or, further on than that is long, in the one after it. */
function beginOf(lines, length, at, letter) {
  let line = lines.findIndex(([second]) => second === at);
  if (line < 0) return at;
  let from = letter;
  if (from > lines[line][1].length && lines[line + 1]) {
    from -= lines[line][1].length + 1;
    line++;
  }
  const piece = piecesOf(lines, length).find(({ parts }) => parts.some((part) => part.line === line && from >= part.from && from < part.to));
  return piece?.at ?? at;
}
