import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import './dawn-round.css';

/**
 * What gives light on this page is round: a photograph in a circle with a fine ring, and a soft light about it. It comes up like the sun, from a
 * little lower, as one reaches it, and its light grows after it.
 * photo: photoOf(…);  windowRef: the round pane itself (DawnFires measures it);  isAway: its picture has gone out of it, only its light is there
 * The parent gives the width.
 */
export function DawnRound({ photo, sizes, eager, windowRef, isAway, className }) {
  const ref = useRef(null);
  const isUp = useInView(ref, 0.1);
  return (
    <span ref={ref} className={cx('dawn-round', isUp && 'is-up', className)}>
      <span className="dawn-round__sun">
        <span className="dawn-round__light" />
        <span ref={windowRef} className="dawn-round__window" data-away={isAway || undefined}>
          <Photo photo={photo} sizes={sizes} eager={eager} style={photo.closer && { transformOrigin: photo.closer.at, scale: `${photo.closer.by}` }} />
        </span>
      </span>
    </span>
  );
}
