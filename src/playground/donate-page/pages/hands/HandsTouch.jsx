import { useImperativeHandle, useRef } from 'react';
import { HandsView } from './HandsView.jsx';
import { TILAK } from './photos.js';
import giver from './tilak-giver.webp?url';
import leaves from './tilak-leaves.webp?url';
import './hands-touch.css';

/**
 * She puts the tilak on his forehead. She stands apart from the photograph, as she is in it, and comes to him from the side: her hand is far, and nearer, and touches
 * him, and then it is the photograph itself. (tilak-giver.webp is she, tilak-leaves.webp what is behind her, painted from the leaves above.)
 *
 * ref: { comes(near) }: 0 is far away, 1 is the touch. Where she begins is CSS: --far, in shares of the photograph
 */
export function HandsTouch({ className, sizes, ref }) {
  const view = useRef(null);
  useImperativeHandle(ref, () => ({ comes: (near) => view.current.style.setProperty('--comes', near.toFixed(4)) }));
  return (
    <HandsView ref={view} className={`hands-touch ${className}`} photo={TILAK} sizes={sizes}>
      <img className="hands-touch__leaves" src={leaves} alt="" draggable="false" />
      <img className="hands-touch__giver" src={giver} alt="" draggable="false" />
      <span className="hands-touch__light" />
    </HandsView>
  );
}
