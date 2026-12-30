import { cx } from '#lib/cx.js';
import './near-cut.css';

/** Where a piece lies on its photograph, for near-cut.css: `box` of cuts.js. */
export const cutAt = ([x0, y0, x1, y1]) => ({ '--cut-x': x0, '--cut-y': y0, '--cut-w': +(x1 - x0).toFixed(4), '--cut-h': +(y1 - y0).toFixed(4) });

/**
 * Somebody cut out of a photograph, lying where the photograph has them: its parent is as large as the whole photograph.
 * Its parent may say from which point of the photograph it grows, in shares of it: --from-x, --from-y (else from its own middle).
 * cut: one of cuts.js;  sizes: how wide the piece is drawn;  alt: left out where the photograph itself, or what stands beside it, says who it is
 */
export function NearCut({ cut, sizes, alt = '', className, eager = false, fetchPriority }) {
  return (
    <img
      {...cut.picture}
      className={cx('near-cut', className)}
      sizes={cut.picture.srcSet && sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={fetchPriority}
      decoding="async"
      draggable="false"
      style={cutAt(cut.box)}
    />
  );
}
