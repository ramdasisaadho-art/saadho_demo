import { useEffect, useState } from 'react';
import { piecesOf } from '#components/talks/read/piecesOf.js';
import { linesOf } from '../talks.js';

const kept = new Map();

/** What is said in a talk, a sentence at a time (piecesOf), or null until it has come. isWanted: ask for it now. */
export function useSaid(talk, isWanted) {
  const [pieces, setPieces] = useState(() => kept.get(talk.id) ?? null);
  useEffect(() => {
    if (!isWanted || pieces) return undefined;
    let isHere = true;
    linesOf(talk.id).then((lines) => {
      if (!kept.has(talk.id)) kept.set(talk.id, piecesOf(lines, talk.seconds));
      if (isHere) setPieces(kept.get(talk.id));
    });
    return () => {
      isHere = false;
    };
  }, [talk, isWanted, pieces]);
  return pieces;
}
