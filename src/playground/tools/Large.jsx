import { useEffect, useRef, useState } from 'react';
import { frameOf, LARGE, NO_ROOM } from './look.js';
import { Small } from './Small.jsx';
import { useFrame } from './useFrame.js';
import { useSize } from './useSize.js';
import './large.css';

/** How much larger than itself a mark is drawn. */
const LARGER = 2;
/** How much of the window a part of a page has, so that the tools and its name are seen with it. */
const PART = 0.8;
/** Over the thing itself, where a page is scrolled to it (px), and how long the page takes to stand (ms). */
const OVER = 40;
const STANDS = 500;

/** One version, large, and used as on a page. What fills a page has a window of its own, which scrolls; the rest is cut to itself. */
export function Large({ size, ...props }) {
  const { piece, look } = props;
  if (piece.wide === 'page' || piece.screen || look.room !== NO_ROOM || look.fills) return <Window {...props} />;
  return <Small {...props} className="large" name={LARGE} isUsed most={size === 'Mark' && !piece.wide ? LARGER : 1} tall={Infinity} />;
}

/** A window as wide as one's own, or as is asked for, made small to fit. */
function Window({ piece, version, look, join, onHear, onFit }) {
  const box = useRef(null);
  const given = useSize(box);
  const { state, way, fills } = look;
  const on = look.groundOf(version);
  const { ref, src, isReady, tell, anew } = useFrame({ box, address: frameOf(piece.name, version, { ...look, on }), onHear });
  const width = look.room === NO_ROOM ? window.innerWidth : Number(look.room);
  const most = fills ? (given?.height ?? 0) : piece.screen ? window.innerHeight : Math.round(window.innerHeight * PART);
  const [whole, setWhole] = useState(Infinity);
  const height = fills || piece.screen ? most : Math.min(most, whole);
  const scale = given ? Math.min(1, given.width / width) : 0;

  useEffect(() => join({ tell, anew }), [join, tell, anew]);
  useEffect(() => {
    if (scale) onFit({ scale, width });
  }, [scale, width]); // eslint-disable-line react-hooks/exhaustive-deps
  // As tall as it needs to be, and the thing itself in sight
  useEffect(() => {
    if (!isReady || way) return undefined;
    const stands = setTimeout(() => {
      const win = ref.current.contentWindow;
      const { shows } = piece;
      const room = win.document.querySelector('.stage__room');
      setWhole(room ? Math.ceil(room.getBoundingClientRect().bottom + win.scrollY) : Infinity);
      const thing = shows && win.document.querySelector(typeof shows === 'object' ? shows[version] : shows)?.getBoundingClientRect();
      if (thing && (thing.top < 0 || thing.bottom > win.innerHeight)) win.scrollTo({ top: win.scrollY + thing.top - OVER, behavior: 'instant' });
    }, STANDS);
    return () => clearTimeout(stands);
  }, [isReady, piece, version, state, way, ref]);

  return (
    <div className="large large--window" ref={box} style={fills ? undefined : { height: height * scale }}>
      <iframe
        className="large__window"
        ref={ref}
        name={LARGE}
        src={src ?? undefined}
        title={piece.tab}
        width={width}
        height={fills ? most / (scale || 1) : height}
        data-ready={isReady || undefined}
        style={{ transform: `translateX(-50%) scale(${scale})` }}
      />
    </div>
  );
}
