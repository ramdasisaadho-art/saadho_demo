import { findIn } from '#lib/talks/findIn.js';
import { marksIn } from '#components/talks/read/piecesOf.js';
import { linesOf } from '../tools/shared/theater/talks.js';
import told from './finds.json';

/** What the search answers to these words (finds.json), as useFound gives it, each with its talk; and `from`: Map(the second a moment is
    said to be at → the one his sentence begins at). */
export const findsOf = (asked) =>
  told.answers[asked].map(({ id, places }) => {
    const { talk, text } = told.talks[id];
    return {
      talk,
      hit: {
        id,
        text,
        places: places.map(({ moments, ...place }) => (moments ? { ...place, ...moments[0], read: async (n = 0) => moments[n] } : place)),
      },
      from: new Map(places.flatMap(({ moments = [] }) => moments.map(({ at, from }) => [at, from]))),
    };
  });

/** The words that were searched for as they stand in what he says: marksIn's. */
export async function marksOf(talk, asked, pieces) {
  const found = findIn(await linesOf(talk.id))(asked);
  return marksIn(pieces, new Map(found.map(({ line, marks }) => [line, marks])));
}
