import { useState } from 'react';
import { cx } from '../lib/cx.js';
import './bloom-photo.css';

/**
 * A photo printed onto the paper that opens in black and white, slightly close, then
 * settles back as colour blooms outward from the person's face. Two stacked copies:
 * mono below, colour above, revealed by a widening soft circle (bloom-photo.css).
 *
 * photo:   { src, alt, position (framing), focus (where the colour starts) }
 * shown:   plays the arrival; when false it fades out, then resets unseen.
 * decorative: the photo only illustrates nearby words (no alt; hidden from readers).
 * load:    fetch the photo. Until then it asks for nothing, so photos waiting in a panel
 *          or a menu level nobody has opened cost nothing; once asked for it stays, so
 *          showing it again is instant. The parent asks a little ahead of showing it
 *          (when you first reach for the header, or open the phone menu).
 * The parent places and feathers it (className) and may set its pace (see the CSS).
 */
export function BloomPhoto({ photo, shown, load = true, decorative = false, className, fetchPriority }) {
  const [loaded, setLoaded] = useState(load);
  if (load && !loaded) setLoaded(true);
  const img = { src: loaded ? photo.src : undefined, decoding: 'async', fetchPriority };
  return (
    <div
      className={cx('bloom-photo', shown && 'is-shown', className)}
      style={{ '--pos': photo.position, '--focus': photo.focus }}
      aria-hidden={decorative || undefined}
    >
      <img className="bloom-photo__img bloom-photo__img--mono" alt="" {...img} />
      <img className="bloom-photo__img bloom-photo__img--color" alt={decorative ? '' : photo.alt} {...img} />
    </div>
  );
}
