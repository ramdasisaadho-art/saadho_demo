import { useLayoutEffect, useRef } from 'react';
import { whenSized } from '#components/talks/whenSized.js';
import { laidIn } from '#lib/laidIn.js';

/** What stays of the photo, px, where the short text doesn't need more of it; where that leaves room, up to so much of it, as a share… */
const BAND = 92;
const BAND_MOST = 0.5;
/** …and so much of that room stays empty, px. */
const AIR = 36;
/** Between the title and the short text, and between that and the foot, at least, px. */
const [OVER, UNDER] = [16, 4];

/**
 * For the card that keeps its size as it opens (CardBand.jsx; not where it is laid wide): how far its words go up over the photo, --up,
 * and where its short text stands before it goes up with them, --from: in the middle between the title and the foot. Returns the card's ref.
 */
export function useBand() {
  const card = useRef(null);
  useLayoutEffect(() => {
    const el = card.current;
    const [photo, title, foot, short] = ['photo', 'title', 'foot', 'short'].map((part) => el.querySelector(`.card-band__${part}, .middle__${part}`));
    if (!short) return undefined;
    return whenSized([el, title, short], () => {
      const high = photo.offsetHeight;
      const from = laidIn(title, el).y + title.offsetHeight + OVER;
      const room = laidIn(foot, el).y - UNDER - from;
      const needed = short.offsetHeight - room;
      const airy = Math.max(needed + AIR, high * (1 - BAND_MOST));
      const up = Math.round(Math.min(high, Math.max(0, needed, Math.min(airy, high - BAND))));
      const spare = Math.max(0, room + up - short.offsetHeight);
      return () => {
        el.style.setProperty('--up', `${up}px`);
        el.style.setProperty('--from', `${Math.round(from + spare / 2)}px`);
      };
    });
  }, []);
  return card;
}
