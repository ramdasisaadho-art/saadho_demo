import { ImagePlus } from 'lucide-react';
import './photo.css';

/**
 * A photo, or a labelled placeholder that says which photo belongs here.
 * `photo` is an entry from src/assets.js.
 */
export function Photo({ photo, className = '', style, eager = false }) {
  if (photo?.src) {
    return (
      <img
        className={`photo ${className}`}
        src={photo.src}
        alt={photo.alt ?? ''}
        style={{ objectPosition: photo.position, ...style }}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    );
  }
  return (
    <div className={`photo photo--placeholder ${className}`} style={style} role="img" aria-label={photo?.alt}>
      <div className="photo__hint t-meta">
        <ImagePlus aria-hidden="true" />
        <span>{photo?.label ?? 'Photo'}</span>
      </div>
    </div>
  );
}
