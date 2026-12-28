import { useLayoutEffect, useRef } from 'react';
import { whenSized } from '#components/talks/whenSized.js';
import { laidIn } from '#lib/laidIn.js';

/** Between the last point and the foot, px. */
const UNDER = 14;

/**
 * For a card that keeps its size as it opens: how far its words go up over the photo, so that the points have room where the summary, or
 * more, has been. It is written on the card as --up. Returns the card's ref.
 * band:     so much of the photo stays, px, if the points don't need it;  without it, the words go up only as far as they must
 * andThen:  (card, up) => what else is to be written once that is known, or nothing
 */
export function useRoom({ band, andThen }) {
  const card = useRef(null);
  useLayoutEffect(() => {
    const el = card.current;
    const [photo, turns, points, foot] = ['.blog-card__photo', '.middle__turns', '.middle__points', '.middle__foot'].map((part) => el.querySelector(part));
    return whenSized([el, points], () => {
      const high = photo.offsetHeight;
      const needed = points.offsetHeight + UNDER - (laidIn(foot, el).y - laidIn(turns, el).y);
      const up = Math.round(Math.min(high, Math.max(0, needed, band === undefined ? 0 : high - band)));
      const more = andThen?.(el, up);
      return () => {
        el.style.setProperty('--up', `${up}px`);
        more?.();
      };
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return card;
}
