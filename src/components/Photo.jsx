import { ImagePlus } from 'lucide-react';
import { cx } from '#lib/cx.js';
import './photo.css';

/* TODO(component, mid): lucide-react is in the project for two signs: ImagePlus here, which is seen only where a photo is
   missing, and Clock in sections/Schedule/ScheduleNotes.jsx. AGENTS.md 4 asks for the pen or the brush. Draw both in
   icons/PenIcon.jsx and take the package out of package.json: one look for all signs, and no icon library in the script
   of the hero and the gallery. */
/**
 * A photo, or a labelled placeholder that says which photo belongs here.
 * `photo` is a photo as photoNamed gives it (lib/images.js): its size (`width`,
 * `height`), when it has one, goes on the <img>, so the browser keeps its shape while it loads.
 */
export function Photo({ photo, className, style, eager = false }) {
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
        decoding="async"
      />
    );
  }
  return (
    <div className={cx('photo photo--placeholder', className)} style={style} role="img" aria-label={photo?.alt}>
      <div className="photo__hint t-meta">
        <ImagePlus aria-hidden="true" />
        <span>{photo?.label ?? 'Photo'}</span>
      </div>
    </div>
  );
}
