import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GROUNDS } from './grounds.js';
import { pieceNamed } from './pieces.js';
import { Stage } from './Stage.jsx';
import './small.css';

/** How far from the screen's edge a piece is made ready (px). */
const SOON = '240px';
/** How wide a part of a page is drawn, and a thing that fills its room, before they are made small (px). */
const PAGE = 1000;
const WIDE = 600;

/**
 * A piece in a small frame: its first version, at rest on its own ground. While it is played, it goes the first of its
 * ways, and comes back after. What fills a page is drawn as wide as one, and made small. It lives only while it is on
 * the screen: far from there nothing of it is loaded, and nothing runs.
 */
export function Small({ name, isPlaying }) {
  const frame = useRef(null);
  const isHere = useOnScreen(frame);
  const { piece, wrong } = usePiece(name, isHere);
  const width = useWidth(frame);
  let drawn = null;
  if (piece && isHere && width) {
    const [first] = Object.keys(piece.states);
    const [way] = piece.ways;
    const isPage = piece.wide === 'page';
    const natural = isPage ? Math.max(width, Math.min(PAGE, window.innerWidth)) : piece.wide ? Math.max(width, WIDE) : width;
    // What needs a screen of its own would open over all of this one
    const state = way && !piece.screen ? way[Number(isPlaying)] : first;
    drawn = (
      <div className="small__room" style={{ '--natural': `${natural}px`, '--scale': width / natural }}>
        <Stage Draw={Object.values(piece.versions)[0]} name={name} state={state} props={piece.states[state]} on={(piece.on ?? Object.keys(GROUNDS))[0]} wide={piece.wide} go={() => {}} />
      </div>
    );
  }
  return (
    <div className="small" ref={frame} inert>
      {drawn}
      {wrong && <p className="small__wrong t-meta">{wrong}</p>}
    </div>
  );
}

function usePiece(name, isAsked) {
  const [found, set] = useState({});
  useEffect(() => {
    if (!isAsked) return;
    pieceNamed(name).then((piece) => set({ piece }), (error) => {
      console.error(error);
      set({ wrong: error.message });
    });
  }, [name, isAsked]);
  return found;
}

function useOnScreen(ref) {
  const [isHere, set] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => set(entry.isIntersecting), { rootMargin: `${SOON} 0px` });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return isHere;
}

function useWidth(ref) {
  const [width, set] = useState(0);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => set(Math.round(entry.contentRect.width)));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return width;
}
