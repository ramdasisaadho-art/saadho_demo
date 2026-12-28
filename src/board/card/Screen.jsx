import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { GROUNDS } from '../../playground/tools/grounds.js';
import { frameOf, SCREENS } from '../../playground/tools/look.js';
import { thingsIn, useCut } from '../../playground/tools/useCut.js';
import { useFrame } from '../../playground/tools/useFrame.js';
import '../../playground/tools/stage.css';

/** A part of a page is drawn in a window that grows with it, and seen cut to it: over it, under it, and the least that is seen (px). */
const TALL = 700;
const TALLEST = 6000;
const AIR = 18;
const LEAST = 170;

/**
 * A version in a window as wide as that screen's, made small to fit its place. It is seen where it comes to first, so that there is room for it from the
 * beginning, and plays what it is about once all the screens one sees are there (isSettled).
 * isHidden: it isn't to be seen yet;  place: { x, y, scale, tall } (fit.js);  onTell(room, { of: the version, tall }): it stands, and needs so much
 */
export function Screen({ room, piece, version, look, place, isShown, isSettled, isHidden, join, rank, onTell, onHear }) {
  const box = useRef(null);
  const { wide, tall: whole, name } = SCREENS[room];
  const isWhole = Boolean(piece.screen);
  const { state, way } = look;
  const on = look.groundOf(version);
  const goesTo = way ? way.split('.')[1] : state;
  const asked = { ...look, on, state: goesTo, way: isSettled ? way : null };
  const { ref, src, isReady, tell, anew } = useFrame({ box, address: frameOf(piece.name, version, asked), rank, onHear });
  const { cut, isKnown } = useCut({ frame: ref, isReady, piece, version, state: goesTo, on, width: wide, isGoing: Boolean(asked.way) });
  useEffect(() => join({ tell, anew }), [join, tell, anew]);
  useEffect(() => {
    if (isReady && !isSettled) tell('settle');
  }, [isReady, isSettled, version, goesTo, tell]);

  // From where it was measured it would first have to go back: what plays begins as if it had just come
  useEffect(() => {
    if (isSettled && way) anew();
  }, [isSettled]); // eslint-disable-line react-hooks/exhaustive-deps

  const [height, setHeight] = useState(isWhole ? whole : TALL);
  const needs = cut && !isWhole ? Math.min(TALLEST, cut.top + cut.tall + Math.max(AIR, LEAST)) : 0;
  if (needs > height) setHeight(needs);
  // What is lower than the least stands in the middle of it
  const air = cut ? Math.max(AIR, (LEAST - cut.tall) / 2) : 0;
  const top = cut && !isWhole ? Math.max(0, cut.top - air) : 0;
  const tall = isWhole ? whole : cut && cut.top + cut.tall + air - top;
  useEffect(() => {
    // Its size may be known from before, while its frame is still to come
    if (isReady && isKnown && tall) onTell(room, { of: version, tall });
  }, [isReady, isKnown, tall, room, version, onTell]);
  // On a whole page the thing may stand further down
  useEffect(() => {
    if (!isReady || !isKnown || !isWhole) return;
    const win = ref.current.contentWindow;
    const [thing] = thingsIn(win, piece, version);
    if (thing && thing.getBoundingClientRect().bottom > win.innerHeight) thing.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [isReady, isKnown, isWhole, piece, version, ref]);

  const seen = place?.tall ?? TALL;
  return (
    <figure
      className={cx('screen-glass', 'stage', `stage--${on}`, GROUNDS[on]?.isDark && 'stage--dark')}
      ref={box}
      data-shown={isShown || undefined}
      data-hidden={isHidden || undefined}
      inert={!isShown}
      style={{ width: wide, height: seen, '--scale': place?.scale ?? 0.3, transform: `translate(${place?.x ?? 0}px, ${place?.y ?? 0}px) scale(${place?.scale ?? 0.3})` }}
    >
      <div className="screen-glass__room no-bar" data-long={(!isWhole && tall > seen + 1) || undefined}>
        <div className="screen-glass__cut" style={{ height: tall ?? seen }}>
          <iframe className="screen-glass__window" ref={ref} src={src ?? undefined} title={`${piece.tab}, ${name}`} width={wide} height={height} scrolling={isWhole ? undefined : 'no'} style={{ translate: `0 ${-top}px` }} />
        </div>
      </div>
    </figure>
  );
}
