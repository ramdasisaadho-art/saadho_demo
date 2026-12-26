import { useCallback, useEffect, useRef, useState } from 'react';
import { pieceAt } from './piecesOf.js';

/** The light takes about a second to go over to a sentence. The times it goes by are half a second early on the whole
    (piecesOf), so with so many seconds more it is half there as the voice begins. */
const AHEAD = 0.2;
/** For so long after a press the player may still tell where it was before. */
const SEEKS_MS = 2500;

/**
 * Which piece of what is said is being said: { now, play(n): from the beginning of one }.
 * pieces: as piecesOf gives them, or null;  film: as a design is given it (read/README.md)
 */
export function useSaying(pieces, film) {
  const { isOn, isPlaying, second, play: start, clock } = film;
  const heard = pieces ? pieceAt(pieces, second === null ? 0 : second + AHEAD) : 0;

  // It tells whole seconds, and a sentence begins between two of them
  const [begun, setBegun] = useState(null);
  useEffect(() => {
    const next = pieces?.[heard + 1];
    if (!isPlaying || !next) return;
    const wait = next.at - AHEAD - clock();
    if (wait > 1) return;
    const timer = setTimeout(() => setBegun({ pieces, second, n: heard + 1 }), Math.max(0, wait) * 1000);
    return () => clearTimeout(timer);
  }, [pieces, isPlaying, second, heard, clock]);
  const said = begun?.pieces === pieces && begun.second === second ? begun.n : heard;

  // One that was pressed is the one, until the film is there
  const [pressed, setPressed] = useState(null);
  const isThere = pressed === null || pressed.pieces !== pieces || (isOn && said === pressed.n);
  useEffect(() => {
    if (pressed === null) return;
    const wait = setTimeout(() => setPressed(null), isThere ? 0 : SEEKS_MS);
    return () => clearTimeout(wait);
  }, [pressed, isThere]);

  // At its end the player is taken away; the words stay at the last of them
  const last = useRef(null);
  useEffect(() => {
    if (isOn) last.current = { pieces, said };
  }, [isOn, pieces, said]);
  const play = useCallback(
    (n) => {
      setPressed({ pieces, n });
      start(pieces[n].at);
    },
    [pieces, start],
  );
  const ended = !isOn && last.current?.pieces === pieces ? last.current.said : null;
  return { now: isThere ? (ended ?? said) : pressed.n, play };
}
