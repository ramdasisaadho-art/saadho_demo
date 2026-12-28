import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { GROUNDS } from './grounds.js';
import { link, withChanges } from './address.js';
import { frameOf, REAL } from './look.js';
import { useCut } from './useCut.js';
import { useFrame } from './useFrame.js';
import { useSize } from './useSize.js';
import './stage.css';
import './close-up.css';
import './words.css';

/** The window a small thing stands in by itself; the narrowest one for what fills a page: narrower, its versions become alike, and that is
    what the screens are for; and how tall a frame is at first and at most (px). */
const THING = 640;
const WIDE = 900;
const TALL = 700;
const TALLEST = 6000;
/** Under what one looks at, in its frame (px). */
const UNDER = 40;
/** Round what is cut out of more, for its shadow (px). */
const SHADOW = 24;
/** A small thing is drawn larger: narrower than so many px, so many times. */
const LARGER = [[120, 3], [260, 2]];
/** What would have to be smaller than NEARLY to be seen whole stays readable, and scrolls. */
const NEARLY = 0.36;
const READABLE = 0.5;
const TIMES = { 2: 'Two', 3: 'Three' };

/**
 * One version of a piece, alive, alone on its ground: in a frame as wide as a page, or as what it is made for, cut to the thing
 * itself and made small as far as it must be to fit its place.
 * look:       how it is looked at (look.js)
 * isPicture:  it takes no presses, is seen whole, and plays what it is about while the pointer is on it (hasPointer)
 * inset:      between the thing and the edge of its place, px
 * rank, join, onHear: useFrame.js, useStage.js;  onShape(how wide it is by its height);  address: of the page, for a small thing's true size;
 * to: what makes an address into a link there
 */
export function CloseUp({ piece, version, look, address, isPicture = false, hasPointer = false, inset = 24, rank, join, onHear, onShape, to = link, className }) {
  const box = useRef(null);
  const room = useSize(box);
  const { tile = {}, wide, screen, tab } = piece;
  const { state, way, ownWay } = look;
  const on = look.groundOf(version);
  const width = tile.width ?? (wide || screen ? Math.max(window.innerWidth, WIDE) : THING);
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

  const { isDark, picture } = GROUNDS[on] ?? {};
  // A picture under it goes from edge to edge
  const isAcross = Boolean(picture && wide && !piece.shows);
  const cut = { left: 0, top: 0, wide: width, tall: TALL, ...seen.cut, ...(isAcross && { left: 0, wide: width }) };
  const isShort = !screen && cut.top + cut.tall + UNDER > height;
  useEffect(() => {
    if (isShort) setHeight(Math.min(TALLEST, cut.top + cut.tall + UNDER));
  }, [isShort, cut.top, cut.tall]);

  const shape = seen.cut && cut.wide / cut.tall;
  useEffect(() => {
    if (shape) onShape?.(shape);
  }, [shape]); // eslint-disable-line react-hooks/exhaustive-deps

  const larger = seen.cut ? (LARGER.find(([than]) => cut.wide < than)?.[1] ?? 1) : 1;
  const most = look.room === REAL ? 1 : larger;
  const across = room ? Math.min(most, (room.width - (isAcross ? 0 : 2 * inset)) / cut.wide) : 0;
  const whole = room ? Math.min(across, (room.height - 2 * inset) / cut.tall) : 0;
  const scale = isPicture || screen || whole > NEARLY ? whole : Math.min(across, READABLE);
  // Alone in its frame it is not cut at all: its light goes as far as it goes
  const isCut = Boolean(piece.shows);
  const air = isCut && wide !== 'page' ? Math.min(inset, SHADOW) : 0;
  return (
    <div
      className={cx('close-up', 'no-bar', 'stage', `stage--${on}`, isDark && 'stage--dark', className)}
      ref={box}
      inert={isPicture}
      style={picture && { '--picture': `url("${picture}")` }}
    >
      <div className="close-up__cut" data-cut={isCut || undefined} style={{ width: cut.wide * scale + 2 * air, height: cut.tall * scale + 2 * air, padding: air, marginBlock: inset - air, '--air': `${air}px` }}>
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
      {!isPicture && larger > 1 && (
        <p className="close-up__size t-meta">
          {most > 1 ? `${TIMES[larger]} times its size` : 'Its true size'}
          <a className="playground__link" {...to(withChanges(address, { room: most > 1 ? REAL : null }))}>{most > 1 ? 'True size' : 'Larger'}</a>
        </p>
      )}
    </div>
  );
}
