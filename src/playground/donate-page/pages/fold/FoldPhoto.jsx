import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { photoOf } from './pictures.js';
import './fold-photo.css';

/**
 * A photograph in its frame, cropped as this page wants it: so much nearer, out of the point it is held at.
 * at, near:   on a laptop ('40% 66%', 1.12);  narrow: { at, near }, where the page is a phone's
 */
export function FoldPhoto({ name, at, near = 1, narrow = {}, eager, className }) {
  const crop = { '--fold-at': at, '--fold-near': near, '--fold-at-narrow': narrow.at ?? at, '--fold-near-narrow': narrow.near ?? near };
  return (
    <div className={cx('fold-photo', className)} style={crop}>
      <Photo photo={{ ...photoOf(name), position: undefined }} className="fold-photo__img" eager={eager} />
    </div>
  );
}
