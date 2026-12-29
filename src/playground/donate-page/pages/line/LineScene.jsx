import { useState } from 'react';
import { cx } from '#lib/cx.js';
import { LineDissolve } from './LineDissolve.jsx';
import './line-scene.css';

/**
 * The large photograph behind the line. It changes with what one gives to; while one writes who one is it lies in soft focus, so that no face is
 * beside an amount, and it comes back out of that.
 * photo: photos.js;  isSoft: in soft focus;  isLit: in full light, without the dark the words stand on;  isLight: it lies on the paper, and has no such dark
 */
export function LineScene({ photo, isSoft, isLit, isLight, className, ...rest }) {
  // As it comes out of soft focus it is another already: the blurred one stays as it was until it has gone
  const [soft, setSoft] = useState(photo);
  if (!isLit && soft !== photo) setSoft(photo);
  return (
    <div className={cx('line-scene', className)} data-soft={isSoft || undefined} data-lit={isLit || undefined} data-light={isLight || undefined} {...rest}>
      <LineDissolve className="line-scene__photo" photo={photo} eager />
      {!isLight && <div className="line-scene__shade" />}
      {/* A blurred copy that comes over it by its light: a filter that moved would be drawn anew on every frame */}
      <div className="line-scene__soft" aria-hidden="true">
        <LineDissolve className="line-scene__blur" photo={soft} eager />
      </div>
    </div>
  );
}
