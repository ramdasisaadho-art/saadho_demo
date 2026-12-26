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
const THING = 640;
/** How much larger than itself a small thing may be drawn, and how much of its tile it fills. */
const LARGER = 1.8;
const FILLS = 0.86;
/** What stands under a piece that is over films (tile.films). */
const FILMS = ['authenticity-leads-to-bliss', 'kali-maa-ki-tasveer-ghar-mein'];

/**
 * A piece as a small picture of itself: whole, laid out at the width it is made for and then made small, so that it looks
 * as it does on a page. A small thing is drawn somewhat larger than it is. It is drawn once one comes near it, and rests while it is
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
  const isThing = !wide && !tile.width;
  const drawn = useRef(null);
  const most = Math.min(tile.width ?? (wide === 'page' ? PAGE : wide ? WIDE : THING), Math.max(window.innerWidth, room.width));
  // While it plays it keeps the size it had at rest
  const size = useOwnSize(drawn, tile.ends, isPlaying);
  const width = isThing ? size.width : most;
  const fits = Math.min(room.width / (width || 1), room.height / (size.height || 1));
  const scale = isThing ? Math.min(LARGER, FILLS * fits) : fits;
  const rest = tile.state ?? Object.keys(states)[0];
  const state = ways.length && isPlaying ? ways[0][1] : rest;
  const on = tile.on ?? groundOf(piece);
  const behind = tile.behind ?? on;
  const { picture, isDark } = GROUNDS[behind];
  return (
    <>
      <div className={cx('stage', `stage--${behind}`, isDark && 'stage--dark', 'small__ground')} style={picture && { '--picture': `url("${picture}")` }} />
      {tile.films && <div className="small__films">{FILMS.map((id) => <img key={id} src={`/talks/stills/${id}.avif`} alt="" />)}</div>}
      <div
        className="small__drawn"
        data-measured={size.height > 0 || undefined}
        style={{ width: isThing ? 'max-content' : most, maxWidth: most, height: isThing ? undefined : size.height || undefined, top: tile.films && '24%', transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div className="small__own" ref={drawn}>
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
  const { width = PAGE, height = 700, from = 0, state = Object.keys(states)[0] } = tile;
  const scale = Math.min(room.width / width, room.height / (height - from));
  const asked = new URLSearchParams({ tools: 0, state, version: tile.version ?? mainVersion(piece), on: groundOf(piece) });
  return (
    <>
      <div className={cx('stage', `stage--${groundOf(piece)}`, 'small__ground')} />
      <iframe className="small__drawn small__screen" data-measured="" src={`/playground/${name}?${asked}`} width={width} height={height} style={{ transform: `translate(-50%, calc(-50% - ${(from * scale) / 2}px)) scale(${scale})` }} scrolling="no" title={piece.title} tabIndex={-1} />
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

/** How large it is before it is made small: { width, height }; or how far down the element `ends` reaches, with some air
    under it. isHeld: it is as it was. */
function useOwnSize(ref, ends, isHeld) {
  const [size, set] = useState({ width: 0, height: 0 });
  const held = useRef(isHeld);
  held.current = isHeld;
  useLayoutEffect(() => {
    let frame = 0;
    const measure = () => {
      if (!ref.current || held.current) return;
      const own = ref.current.offsetWidth;
      const whole = ref.current.offsetHeight;
      const say = (height) => set((was) => (was.width === own && was.height === height ? was : { width: own, height }));
      const last = ends && ref.current.querySelector(ends);
      if (!last) {
        say(whole);
        return;
      }
      // By where it is laid out: the cards of a list still travel as one comes to them
      let foot = last.offsetHeight;
      for (let el = last; el && el !== ref.current; el = el.offsetParent) foot += el.offsetTop;
      say(Math.min(whole, foot + 28));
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
  return size;
}
