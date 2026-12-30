import { useEffect, useRef, useState } from 'react';
import { placesOf } from './photos.js';
import './lens-picture.css';

/**
 * One photograph and its lens. Nothing is blurred as one looks: every step of the sharpness's way is a picture (photos.js), and each comes by its light over the
 * one before, by the scroll. isSoft: nothing in it is sharp (one photograph is giving way to another; useLens.js)
 */
export function LensPicture({ photo, isSoft }) {
  const { alt, steps, mid, all, size } = photo;
  // The steps after the first are fetched once that one is seen
  const [isSeen, setSeen] = useState(false);
  const first = useRef(null);
  useEffect(() => {
    if (isSoft) return undefined;
    let isHere = true;
    first.current.decode().catch(() => {}).then(() => isHere && setSeen(true));
    return () => void (isHere = false);
  }, [isSoft]);

  return (
    <div className="lens-picture" data-soft={isSoft || undefined} style={placesOf(photo)}>
      <div className="lens-picture__steps">
        <img ref={first} src={steps[0]} width={size[0]} height={size[1]} alt={alt} fetchPriority="high" decoding="async" />
        {isSeen && steps.slice(1).map((src, i) => <img key={src} className="lens-picture__step" style={{ '--i': i }} src={src} alt="" decoding="async" />)}
        <img className="lens-picture__mid" src={mid} alt="" />
        <img className="lens-picture__all" src={all} alt="" />
      </div>
    </div>
  );
}
