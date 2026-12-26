import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { GROUNDS } from './grounds.js';
import { mainVersion, pieceNamed } from './pieces.js';
import { Stage } from './Stage.jsx';
import './small.css';

/** How far from the screen's edge a piece is made ready (px). */
const SOON = '400px';
/** The width a part of a page is made for, what fills its room, and a thing by itself (px). */
const PAGE = 1000;
const WIDE = 720;
const THING = 340;

/**
 * A piece as a small picture of itself: whole, laid out at the width it is made for and then made small, so that it looks
 * as it does on a page. A small thing stands at its own size. It is drawn once one comes near it, and rests while it is
 * out of sight. While a small thing is played, it goes the first of its ways, and comes back after.
 */
export function Small({ name, isPlaying }) {
  const frame = useRef(null);
  const { piece, wrong } = usePiece(name, useCameNear(frame));
  const room = useSize(frame);
  return (
    <div className="small" ref={frame} inert>
      {piece && room && (piece.screen ? <OwnScreen piece={piece} room={room} /> : <Drawn piece={piece} room={room} isPlaying={isPlaying} />)}
      {wrong && <p className="small__wrong t-meta">{wrong}</p>}
    </div>
  );
}

const groundOf = (piece) => (piece.on ?? Object.keys(GROUNDS))[0];

function Drawn({ piece, room, isPlaying }) {
  const { tile = {}, wide, states, ways } = piece;
  const drawn = useRef(null);
  const width = Math.min(tile.width ?? (wide === 'page' ? PAGE : wide ? WIDE : Math.max(THING, room.width)), Math.max(window.innerWidth, room.width));
  const height = useHeight(drawn, tile.ends);
  const scale = Math.min(room.width / width, room.height / (height || 1));
  const rest = tile.state ?? Object.keys(states)[0];
  const state = ways.length && isPlaying ? ways[0][1] : rest;
  const on = groundOf(piece);
  const { picture, isDark } = GROUNDS[on];
  return (
    <>
      <div className={cx('stage', `stage--${on}`, isDark && 'stage--dark', 'small__ground')} style={picture && { '--picture': `url("${picture}")` }} />
      <div
        className="small__drawn"
        data-measured={height > 0 || undefined}
        style={{ width, height: height || undefined, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div ref={drawn}>
          <Stage Draw={piece.versions[tile.version ?? mainVersion(piece)]} name={piece.name} state={state} props={states[state]} on={on} wide={wide} go={stay} />
        </div>
      </div>
    </>
  );
}

const stay = () => {};

/** What lies over a page is seen on a page of its own, made small: the piece's own page without its tools. */
function OwnScreen({ piece, room }) {
  const { tile = {}, name, states } = piece;
  const { width = PAGE, height = 700, state = Object.keys(states)[0] } = tile;
  const scale = Math.min(room.width / width, room.height / height);
  const asked = new URLSearchParams({ tools: 0, state, version: tile.version ?? mainVersion(piece), on: groundOf(piece) });
  return (
    <>
      <div className={cx('stage', `stage--${groundOf(piece)}`, 'small__ground')} />
      <iframe className="small__drawn small__screen" data-measured="" src={`/playground/${name}?${asked}`} width={width} height={height} style={{ transform: `translate(-50%, -50%) scale(${scale})` }} scrolling="no" title={piece.title} tabIndex={-1} />
    </>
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

function useCameNear(ref) {
  const [came, set] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      set(true);
      watch.disconnect();
    }, { rootMargin: `${SOON} 0px` });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return came;
}

function useSize(ref) {
  const [size, set] = useState(null);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => set({ width: ref.current.clientWidth, height: ref.current.clientHeight }));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return size;
}

/** How tall it is at its own width, before it is made small; or how far down the element `ends` reaches, with some air under it. */
function useHeight(ref, ends) {
  const [height, set] = useState(0);
  useLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      if (!ref.current) return undefined;
      const whole = ref.current.offsetHeight;
      const last = ends && ref.current.querySelector(ends);
      if (!last) return set(whole);
      const { top, width } = ref.current.getBoundingClientRect();
      const scale = width / ref.current.offsetWidth;
      return set(Math.min(whole, Math.round((last.getBoundingClientRect().bottom - top) / scale) + 28));
    };
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const watch = new ResizeObserver(soon);
    watch.observe(ref.current);
    // What it ends with may move while the whole stays as tall as it was: a page arranges itself in steps
    const changes = new MutationObserver(soon);
    if (ends) changes.observe(ref.current, { subtree: true, childList: true, attributes: true });
    const drawn = ref.current;
    for (const end of ['animationend', 'transitionend']) drawn.addEventListener(end, soon);
    document.fonts.ready.then(soon);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      changes.disconnect();
      for (const end of ['animationend', 'transitionend']) drawn.removeEventListener(end, soon);
    };
  }, [ref, ends]);
  return height;
}
