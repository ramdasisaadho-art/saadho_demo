import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './sankalp-photo.css';

/** A plate: a photograph with square corners, cut and brought nearer as photos.js says. The parent gives its size. */
export const SankalpPhoto = ({ photo: { at, near, lowAt, lowNear, ...photo }, className, eager }) => (
  <span className={cx('sankalp-photo', className)} style={{ '--at': at, '--near-by': near, '--low-at': lowAt, '--low-near-by': lowNear }}>
    <Photo photo={photo} eager={eager} className="sankalp-photo__img" style={{ objectPosition: 'var(--here)' }} />
  </span>
);
