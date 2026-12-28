import { cx } from '#lib/cx.js';
import './photo.css';

/**
 * A photo, or a labelled placeholder that says which photo belongs here.
 * `photo` is a photo as photoNamed gives it (lib/images.js): its size (`width`,
 * `height`), when it has one, goes on the <img>, so the browser keeps its shape while it loads.
 * eager: fetched with the page. fetchPriority: 'high' for the one a page is seen by.
 */
export function Photo({ photo, className, style, eager = false, fetchPriority }) {
  if (photo?.src) {
    return (
      <img
        className={cx('photo', className)}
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
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path d="M3.1 4.2Q10 3.6 16.9 4.1 17.3 10 16.9 15.9 10 16.4 3.2 15.9 2.7 10 3.1 4.2ZM3.4 14.3Q6 11.1 8 9.3 11 11.6 13.4 14.8M12.9 6.7C13.6 6.6 14.2 7.2 14.1 7.9 14 8.6 13.4 9 12.8 8.9 12.2 8.8 11.8 8.3 11.9 7.7 12 7.1 12.4 6.8 12.9 6.7Z" />
        </svg>
        <span>{photo?.label ?? 'Photo'}</span>
      </div>
    </div>
  );
}
