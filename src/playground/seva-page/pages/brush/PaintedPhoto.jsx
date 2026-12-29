import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { usePainted } from './usePainted.js';
import { FRONTS } from './strokes.js';
import './painted.css';
import './painted-photo.css';

/**
 * A photograph painted onto the paper in broad strokes, one after another: as many layers of the same picture, each seen through its own
 * stroke. Its parent gives it its width and height.
 * photo:   { src, srcSet?, alt, position }
 * strokes: [{ goes: 'right' | 'left', style }], in the order they are laid; style holds the mask: --stroke, or whatever the parent's CSS
 *          makes --stroke of (another one on a phone)
 * eager:   it is on the screen at once
 */
export function PaintedPhoto({ photo, strokes, sizes, eager = false, className }) {
  const ref = useRef(null);
  const painted = usePainted(ref);
  return (
    <div ref={ref} className={cx('seva-brush-photo', className)} style={FRONTS} {...painted}>
      {strokes.map(({ goes, style }, i) => (
        <img
          key={i}
          className="seva-brush-stroke seva-brush-photo__layer"
          data-goes={goes}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={photo.srcSet && sizes}
          alt={i ? '' : photo.alt}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
          style={{ objectPosition: photo.position, '--nth': i, ...style }}
        />
      ))}
    </div>
  );
}
