import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { GROUNDS } from './grounds.js';
import { frameOf, NO_ROOM } from './look.js';
import { useCut } from './useCut.js';
import { useFrame } from './useFrame.js';
import { useSize } from './useSize.js';
import './stage.css';
import './small.css';

/** The window a small thing stands in by itself, and how tall a frame is at first and at most (px). */
const THING = 640;
const TALL = 700;
const TALLEST = 3200;
/** Between the thing and the edge of its place, where it doesn't fill it (px). */
const INSET = 6;
/** Under what one looks at, in its frame (px). */
const UNDER = 40;

/**
 * One version of a piece, alive: in a frame as wide as the window, or as what it is made for, cut to the thing itself and made
 * small as far as it must be. What opens in it when it is pressed has its room: it is cut anew.
 * look:   how it is looked at (look.js)
 * most:   how large it may be drawn, 1 being its real size
 * tall:   how tall, px;  left out: it fits into the box its place gives it
 * isUsed: it takes presses; otherwise it is a picture
 * join, onHear:  useStage.js;  onFit({ scale, width }): how it was made to fit
 */
export function Small({ piece, version, look, most = 1, tall, isUsed = false, name = 'beside', join, onHear, onFit, className }) {
  const box = useRef(null);
  const room = useSize(box);
  const { tile = {}, wide, screen, tab } = piece;
  const { state, way } = look;
  const on = look.groundOf(version);
  const width = look.room === NO_ROOM ? Math.min(tile.width ?? (wide || screen ? Infinity : THING), window.innerWidth) : Number(look.room);
  const frame = useFrame({ box, address: frameOf(piece.name, version, { ...look, on }), onHear });
  const { ref, src, isReady, tell, anew } = frame;
  const cut = useCut({ frame: ref, isReady, piece, version, state: way ?? state, on, width });
  const [height, setHeight] = useState(screen ? (tile.height ?? window.innerHeight) : TALL);
  const [left, top, wideOf, tallOf] = cut ?? [0, 0, width, TALL];
  const isShort = !screen && top + tallOf + UNDER > height;
  useEffect(() => {
    if (isShort) setHeight(Math.min(TALLEST, top + tallOf + UNDER));
  }, [isShort, top, tallOf]);
  const inset = screen && !piece.shows ? 0 : 2 * INSET;
  const scale = room ? Math.min(most, (room.width - inset) / wideOf, ((tall ?? room.height) - inset) / tallOf) : 0;

  useEffect(() => join?.({ tell, anew }), [join, tell, anew]);
  useEffect(() => {
    if (cut && scale) onFit?.({ scale, width: wideOf });
  }, [cut && scale, wideOf]); // eslint-disable-line react-hooks/exhaustive-deps

  const { isDark, picture } = GROUNDS[on] ?? {};
  return (
    <div className={cx('small', className)} ref={box} inert={!isUsed} style={tall && cut && { height: tallOf * scale + inset }}>
      <div className={cx('stage', `stage--${on}`, isDark && 'stage--dark', 'small__ground')} style={picture && { '--picture': `url("${picture}")` }} />
      <div className="small__cut" style={{ width: wideOf * scale, height: tallOf * scale }}>
        <iframe
          className="small__frame"
          ref={ref}
          name={name}
          src={src ?? undefined}
          title={tab}
          width={width}
          height={height}
          data-ready={(isReady && cut) ? '' : undefined}
          style={{ transform: `scale(${scale}) translate(${-left}px, ${-top}px)` }}
          tabIndex={isUsed ? undefined : -1}
        />
      </div>
    </div>
  );
}
