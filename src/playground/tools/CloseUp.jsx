import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { GROUNDS } from './grounds.js';
import { frameOf } from './look.js';
import { useCut } from './useCut.js';
import { useFrame } from './useFrame.js';
import { useSize } from './useSize.js';
import './stage.css';
import './close-up.css';

/** The window a small thing stands in by itself, and how tall a frame is at first and at most (px). */
const THING = 640;
const TALL = 700;
const TALLEST = 3200;
/** Under what one looks at, in its frame (px). */
const UNDER = 40;
/** Round a cut, for a shadow wider than the room it has (px). */
const SHADOW = 24;
/** A small thing is drawn twice as large; what is long is made no smaller than this to be seen whole, but scrolls. */
const SMALL = 260;
const LARGER = 2;
const READABLE = 0.5;

/**
 * One version of a piece, alive, alone on its ground: in a frame as wide as the window, or as what it is made for, cut to the thing
 * itself and made small as far as it must be to fit its place.
 * look:       how it is looked at (look.js)
 * isPicture:  it takes no presses, is seen whole, and plays what it is about while the pointer is on it (hasPointer)
 * inset:      between the thing and the edge of its place, px
 * rank, join, onHear: useFrame.js, useStage.js;  onShape(how wide it is by its height)
 */
export function CloseUp({ piece, version, look, isPicture = false, hasPointer = false, inset = 24, rank, join, onHear, onShape, className }) {
  const box = useRef(null);
  const room = useSize(box);
  const { tile = {}, wide, screen, tab } = piece;
  const { state, way, ownWay } = look;
  const on = look.groundOf(version);
  const width = Math.min(tile.width ?? (wide || screen ? Infinity : THING), window.innerWidth);
  const [height, setHeight] = useState(screen ? (tile.height ?? window.innerHeight) : TALL);

  // A picture stands still, at the end of what it plays, or in the midst of it, until the pointer comes
  const plays = isPicture ? (hasPointer || tile.at) && ownWay : way;
  const how = !isPicture || hasPointer ? {} : { speed: tile.at && plays ? '0' : '1', at: tile.at };
  const goesTo = plays ? plays.split('.')[1] : state;
  // It is seen where it comes to first, so that there is room for it from the beginning
  const [isKnown, setKnown] = useState(false);
  const isWaiting = !isPicture && plays && !isKnown;
  const asked = { ...look, ...how, on, state: goesTo, way: isWaiting ? null : plays || null };
  const { ref, src, isReady, tell, anew } = useFrame({ box, address: frameOf(piece.name, version, asked), rank, onHear });
  const seen = useCut({ frame: ref, isReady, piece, version, state: goesTo, on, width, isGoing: Boolean(asked.way) });
  useEffect(() => setKnown(seen.isKnown), [seen.isKnown]);
  useEffect(() => {
    if (isReady && isWaiting) tell('settle');
  }, [isReady, isWaiting, version, goesTo, tell]);
  useEffect(() => join?.({ tell, anew }), [join, tell, anew]);

  const cut = seen.cut ?? { left: 0, top: 0, wide: width, tall: TALL };
  const isShort = !screen && cut.top + cut.tall + UNDER > height;
  useEffect(() => {
    if (isShort) setHeight(Math.min(TALLEST, cut.top + cut.tall + UNDER));
  }, [isShort, cut.top, cut.tall]);

  const shape = seen.cut && cut.wide / cut.tall;
  useEffect(() => {
    if (shape) onShape?.(shape);
  }, [shape]); // eslint-disable-line react-hooks/exhaustive-deps

  const most = cut.wide < SMALL ? LARGER : 1;
  const across = room ? Math.min(most, (room.width - 2 * inset) / cut.wide) : 0;
  const whole = room ? Math.min(across, (room.height - 2 * inset) / cut.tall) : 0;
  const scale = isPicture ? whole : Math.max(whole, Math.min(across, READABLE));
  const { isDark, picture } = GROUNDS[on] ?? {};
  // Alone it isn't cut close, for its shadow
  const air = piece.shows && wide === 'page' ? 0 : Math.min(inset, SHADOW);
  return (
    <div
      className={cx('close-up', 'stage', `stage--${on}`, isDark && 'stage--dark', className)}
      ref={box}
      inert={isPicture}
      style={picture && { '--picture': `url("${picture}")` }}
    >
      <div className="close-up__cut" style={{ width: cut.wide * scale + 2 * air, height: cut.tall * scale + 2 * air, padding: air, marginBlock: inset - air }}>
        <iframe
          className="close-up__frame"
          ref={ref}
          src={src ?? undefined}
          title={tab}
          width={width}
          height={height}
          data-ready={isReady && seen.cut && !isWaiting ? '' : undefined}
          style={{ transform: `scale(${scale}) translate(${-cut.left}px, ${-cut.top}px)` }}
          tabIndex={isPicture ? -1 : undefined}
        />
      </div>
    </div>
  );
}
