import { cx } from '#lib/cx.js';
import { litWhenLoaded } from './arrive/litWhenLoaded.js';
import { PenIcon } from './icons/PenIcon.jsx';
import './photo.css';

/**
 * A photo, or a labelled placeholder that says which photo belongs here.
 * `photo` is a photo as photoNamed gives it (lib/images.js): its size (`width`,
 * `height`), when it has one, goes on the <img>, so the browser keeps its shape while it loads.
 * sizes: how wide it is drawn, for the browser to choose by (lib/coverSizes.js).
 * It comes up by its light once it is there, out of what its place is painted with (litWhenLoaded).
 * eager: fetched with the page, and nothing holds it back. fetchPriority: 'high' for the one a page is seen by.
 */
export function Photo({ photo, sizes, className, style, eager = false, fetchPriority }) {
  if (photo?.src) {
    return (
      <img
        ref={eager ? undefined : litWhenLoaded}
        className={cx('photo', className)}
        sizes={photo.srcSet && sizes}
        srcSet={photo.srcSet}
        src={photo.src}
        alt={photo.alt ?? ''}
        width={photo.width}
        height={photo.height}
        style={{ objectPosition: photo.position, ...style }}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={fetchPriority}
        decoding="async"
      />
    );
  }
  return (
    <div className={cx('photo photo--placeholder', className)} style={style} role="img" aria-label={photo?.alt}>
      <div className="photo__hint t-meta">
        <PenIcon name="picture" />
        <span>{photo?.label ?? 'Photo'}</span>
      </div>
    </div>
  );
}
