import { useRef, useState } from 'react';
import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { cx } from '#lib/cx.js';
import { useArrival, useReadTo } from '#lib/hooks.js';
import { pictureNamed } from './pictures.js';
import './river-wash.css';

/**
 * A watercolour on the page's paper that is painted before one's eyes, its wet edge running ahead; then it stays.
 *
 * It is painted with two transforms and nothing else: a box with a soft edge goes over its place, and the painting in the box goes the other
 * way by as much, so it stands still and is uncovered. Nothing is painted anew by the browser as it moves.
 *
 * name:   the painting, in assets/images.yaml
 * flows:  'down': as one scrolls. Its edge keeps to the foot of the screen, so it rests when one rests, and is never late, however fast
 *         one goes. A browser that can't tie a movement to the scroll paints it once, by time, as one comes to it.
 *         'in': once, from the left, as soon as the picture is there: for the first screen
 * The parent places it and fades its edges (className; river-wash.css has the properties). Decorative.
 */
export function RiverWash({ name, flows = 'down', className }) {
  const place = useRef(null);
  const foot = useRef([]);
  const [isThere, setThere] = useState(false);
  const [hasCome, setCome] = useState(false);
  const { arrived, still } = useArrival(place, 0);
  const isRead = useReadTo(foot, 1);
  const isPainted = hasCome || (flows === 'down' && (isRead || still));
  const first = flows === 'in';
  return (
    <div
      ref={place}
      className={cx('seva-river-wash', `seva-river-wash--${flows}`, (first ? isThere : arrived) && 'is-coming', className)}
      data-painted={isPainted || undefined}
      aria-hidden="true"
    >
      <div className="seva-river-wash__front" onAnimationEnd={(e) => e.target === e.currentTarget && setCome(true)}>
        <div className="seva-river-wash__still">
          <img
            // (it may have come before the script did)
            ref={first ? (img) => img?.complete && setThere(true) : litWhenLoaded}
            className="seva-river-wash__paint"
            src={pictureNamed(name).src}
            alt=""
            onLoad={() => setThere(true)}
            // Fetched with the page, so that nobody comes to a place where it isn't yet
            fetchPriority={first ? 'high' : 'low'}
            decoding="async"
          />
        </div>
      </div>
      <span className="seva-river-wash__foot" ref={(el) => void (foot.current = [el])} />
    </div>
  );
}
