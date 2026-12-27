import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { link, withChanges, write } from './address.js';
import { changesOf } from './changes.js';
import { GROUNDS } from './grounds.js';
import { ALL, frameOf, NARROWEST, SCREENS, WIDEST } from './look.js';
import { thingsIn } from './useCut.js';
import { useFrame } from './useFrame.js';
import { useSize } from './useSize.js';
import './on-screen.css';

/** Between two screens, and the line of words under one (px). */
const GAP = 20;
const WORDS = 34;
/** Over the thing itself, where a page is scrolled to it, and what is seen of the page under it (px); and how long the page takes to stand (ms). */
const OVER = 28;
const UNDER = 90;
const STANDS = 450;
/** An arrow's step, and with Shift (px). */
const STEP = 10;
const LEAP = 60;
/** More places than this aren't told one by one. */
const FEW = 3;
/** So near to a place where it changes, its line is lit (px). */
const NEAR = 14;

const wideOf = (room) => SCREENS[room]?.wide ?? room;
const tallOf = (wide) => Object.values(SCREENS).find((screen) => wide <= screen.wide + 200)?.tall ?? SCREENS.laptop.tall;

/** A version as it is on a screen, or on all three beside each other: each a window of that width, small enough to fit. */
export function OnScreen({ piece, version, look, rank, join, onHear, address }) {
  const box = useRef(null);
  const given = useSize(box);
  const isAll = look.room === ALL;
  const rooms = isAll ? Object.keys(SCREENS) : [look.room];
  // A phone's is less small than a laptop's, so that all three can be read
  const shares = rooms.map((room) => wideOf(room) ** 0.55);
  const across = given && given.width - GAP * (rooms.length - 1);
  return (
    <div className="screens" ref={box} data-all={isAll || undefined}>
      {given &&
        rooms.map((room, i) => (
          <Screen
            key={isAll ? room : 'one'}
            room={room}
            place={{ width: (across * shares[i]) / shares.reduce((a, b) => a + b), height: given.height - WORDS }}
            canPull={!isAll}
            href={isAll ? withChanges(address, { room }) : null}
            {...{ piece, version, look, rank, join, onHear }}
          />
        ))}
    </div>
  );
}

function Screen({ room, place, canPull, href, piece, version, look, rank, join, onHear }) {
  const box = useRef(null);
  const [pulled, setPulled] = useState(null);
  const [changes, setChanges] = useState(null);
  const [whole, setWhole] = useState(Infinity);
  const wide = pulled ?? wideOf(room);
  const { state, way } = look;
  const on = look.groundOf(version);
  const { ref, src, isReady, tell, anew } = useFrame({ box, address: frameOf(piece.name, version, { ...look, on }), rank, onHear });
  const isWhole = Boolean(piece.screen);
  const scale = Math.min(1, place.width / wide, isWhole ? place.height / tallOf(wide) : 1);
  const height = isWhole ? tallOf(wide) : Math.min(place.height / scale, whole);

  useEffect(() => join({ tell, anew }), [join, tell, anew]);
  // As it is pulled its words take more lines or fewer, and it stays in its place
  useEffect(() => {
    if (!pulled || isWhole) return;
    const win = ref.current.contentWindow;
    const [thing] = thingsIn(win, piece, version);
    if (thing) win.scrollBy({ top: thing.getBoundingClientRect().top - OVER, behavior: 'instant' });
  }, [pulled, isWhole, piece, version, ref]);
  // As tall as it needs to be, and the thing itself in sight
  useEffect(() => {
    if (!isReady || pulled) return undefined;
    const stands = setTimeout(() => {
      if (canPull) setChanges(changesOf(ref.current, piece, version));
      const win = ref.current.contentWindow;
      const things = isWhole ? [] : thingsIn(win, piece, version).map((thing) => thing.getBoundingClientRect());
      setWhole(things.length ? Math.max(...things.map(({ bottom }) => bottom)) - Math.min(...things.map(({ top }) => top)) + OVER + UNDER : (win.document.querySelector('.stage__room')?.offsetHeight ?? Infinity));
      if (things.length) win.scrollTo({ top: win.scrollY + things[0].top - OVER, behavior: 'instant' });
    }, STANDS);
    return () => clearTimeout(stands);
  }, [isReady, piece, version, state, way, wide, pulled, canPull, isWhole, ref]);

  const { name } = SCREENS[room] ?? {};
  const { isDark } = GROUNDS[on] ?? {};
  return (
    <figure className="screen" ref={box}>
      <div className="screen__glass" style={{ width: wide * scale, height: height * scale }}>
        <div className="screen__clip">
          <iframe
            className="screen__window"
            ref={ref}
            src={src ?? undefined}
            title={`${piece.tab}, ${name ?? `${wide} wide`}`}
            width={wide}
            height={height}
            data-ready={isReady || undefined}
            data-pulled={pulled ? '' : undefined}
            style={{ transform: `scale(${scale})` }}
          />
        </div>
        {canPull && <Edge wide={wide} scale={scale} onPull={setPulled} />}
        {pulled && changes?.filter((at) => at * scale <= place.width).map((at) => <i key={at} className={cx('screen__change', Math.abs(at - wide) < NEAR && 'is-near', isDark && at < wide && 'screen__change--on-dark')} style={{ left: `calc(50% + ${(at * scale) / 2}px)` }} />)}
      </div>
      <figcaption className="screen__words t-meta">
        {href ? <a className="screen__to" {...link(href)}>{name}</a> : <>{(pulled || !name) && <><span className="screen__wide">{wide} wide.</span>{' '}</>}{saidOf(changes)}</>}
      </figcaption>
    </figure>
  );
}

function saidOf(changes) {
  if (!changes) return ' ';
  if (!changes.length) return 'It keeps its form on every screen.';
  if (changes.length > FEW) return 'It changes little by little. Pull the edge to see it.';
  return `It changes at ${changes.join(', ').replace(/, (\d+)$/, ' and $1')} wide. Pull the edge to see it.`;
}

/** The right edge, pulled by hand or by the arrow keys: the window is as wide as it says. */
function Edge({ wide, scale, onPull }) {
  const start = useRef(null);
  const within = (to) => Math.round(Math.min(WIDEST, Math.max(NARROWEST, to)));
  const leave = () => {
    if (!start.current) return;
    start.current = null;
    write({ room: String(wide) });
    onPull(null);
  };
  return (
    <span
      className="screen__edge"
      role="slider"
      tabIndex={0}
      aria-label="How wide the screen is"
      aria-valuemin={NARROWEST}
      aria-valuemax={WIDEST}
      aria-valuenow={wide}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, wide, scale };
      }}
      onPointerMove={(e) => {
        const from = start.current;
        // It stands in the middle, so both its edges go
        if (from) onPull(within(from.wide + (2 * (e.clientX - from.x)) / from.scale));
      }}
      onPointerUp={leave}
      onPointerCancel={leave}
      onKeyDown={(e) => {
        const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!way) return;
        e.preventDefault();
        write({ room: String(within(wide + way * (e.shiftKey ? LEAP : STEP))) });
      }}
    />
  );
}
