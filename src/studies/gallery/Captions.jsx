import { cx } from '#lib/cx.js';

/**
 * Every caption of a gallery in one place, laid over each other (the block's CSS stacks them in one grid cell), so that
 * the place keeps the room of the longest and the one on show is lit.
 * block:    the gallery's class: its `__captions` and `__caption` are the box and each caption
 * photos, at:  the gallery's; the captions that are not `at` are hidden from a screen reader
 * isShown(i):  whether caption i is the one lit
 * hidden:   the whole box is hidden from a screen reader instead (a design that reads its captions another way)
 * item(i):  more of caption i: { className, …attributes }
 * the rest: the box's own attributes
 */
export function Captions({ block, photos, at, isShown, hidden = false, item, ...box }) {
  return (
    <div className={`${block}__captions`} aria-hidden={hidden || undefined} {...box}>
      {photos.map((photo, i) => {
        if (!photo.caption) return null;
        const { className, ...own } = item?.(i) ?? {};
        return (
          <p key={i} className={cx(`${block}__caption t-meta`, isShown(i) && 'is-shown', className)} aria-hidden={hidden ? undefined : i !== at || undefined} {...own}>
            {photo.caption}
          </p>
        );
      })}
    </div>
  );
}
