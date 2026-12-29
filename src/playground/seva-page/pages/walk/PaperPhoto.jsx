import { cx } from '#lib/cx.js';
import { Photo } from '#components/Photo.jsx';
import './paper-photo.css';

/**
 * A photograph without an edge: it thins out into the paper. Its light sky takes the paper's colour, so that it is the paper it goes over into, and
 * no grey. Where it thins out is its place's to say: `mask-image` on `className`, as many as it needs, which are laid over each other.
 * children: what lies over it (the hero's mist);  ref: its place; anything else goes to <Photo>
 */
export function PaperPhoto({ className, children, ref, ...photo }) {
  return (
    <div ref={ref} className={cx('walk-paper-photo', className)}>
      <Photo {...photo} />
      {children}
    </div>
  );
}
