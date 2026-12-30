import { cx } from '#lib/cx.js';
import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import './names-picture.css';

/**
 * A small photograph among words, with the edge of a broad brush; where it opens, the whole of it is seen.
 * picture: as pictures.js has it;  isWhole: it is open;  frame: a ref to what is seen of it
 * It stands among a name's words, so it says nothing of its own to a reader.
 */
export function NamesPicture({ picture, isWhole = false, frame, className, style }) {
  const { photo, position, wide, subject, small, edge } = picture;
  return (
    <span
      ref={frame}
      className={cx('names-picture', isWhole && 'is-whole', className)}
      style={{ '--names-edge': edge, '--names-subject': subject, '--names-wide': wide, '--names-small': small, ...style }}
      aria-hidden="true"
    >
      <img ref={litWhenLoaded} src={photo.src} alt="" width={photo.width} height={photo.height} style={{ objectPosition: position }} decoding="async" draggable="false" />
    </span>
  );
}
