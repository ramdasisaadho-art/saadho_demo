import { useEffect, useRef, useState } from 'react';
import { TALL, WIDE } from './pictures.js';
import './wall-picture.css';

/**
 * The wall, and he before it. The wall is there from the first; he comes by light out of it, once his photograph is there. As one scrolls he stays
 * behind a little, longest at first, so that he is still beside the words when they are his own.
 */
export function WallPicture() {
  const img = useRef(null);
  const [isHere, setHere] = useState(false);
  useEffect(() => {
    let isOn = true;
    // One that can't be drawn leaves the wall
    img.current.decode().then(() => isOn && setHere(true), () => {});
    return () => {
      isOn = false;
    };
  }, []);
  return (
    <div className="wall-picture">
      <div className="wall-picture__stays">
        <picture>
          <source media="(width < 760px)" srcSet={TALL.src} width={TALL.width} height={TALL.height} />
          <img ref={img} className="wall-picture__him" data-here={isHere || undefined} src={WIDE.src} width={WIDE.width} height={WIDE.height} alt={WIDE.alt} fetchPriority="high" decoding="async" />
        </picture>
      </div>
    </div>
  );
}
