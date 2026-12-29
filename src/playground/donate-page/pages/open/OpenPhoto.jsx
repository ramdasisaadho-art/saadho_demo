import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './open-photo.css';

/**
 * A photograph with its name on it, which opens (layer/OpenLayer.jsx): the one gesture of the page. What only shows something has its name under it, and no arrow.
 * photo: photos.js;  as: the heading its name is;  large: its name is a step larger
 * onOpen(event);  ref: to the button, out of which the layer grows (layer/fly.js reads data-photo, data-words, data-name)
 */
export function OpenPhoto({ photo, name, as: Heading = 'h3', large = false, onOpen, ref, className, sizes, eager }) {
  return (
    <Heading className={cx('dana-open-photo', className)} style={{ '--at': photo.at, '--at-wide': photo.wide }}>
      <button type="button" ref={ref} className="dana-open-photo__button" data-photo="" aria-haspopup="dialog" aria-label={name} onClick={onOpen}>
        <Photo photo={{ ...photo, alt: '', position: 'var(--here)' }} sizes={sizes} eager={eager} />
        <span className="dana-open-photo__words" data-words="">
          <span className={cx('dana-open-photo__name', large ? 't-heading-l' : 't-heading')} data-name="">{name}</span>
          <ArrowIcon />
        </span>
      </button>
    </Heading>
  );
}

/** What is inside a photograph, in its place on the page: only where there is no script to open it. */
export const Unscripted = ({ children }) => <div className="dana-open-unscripted">{children}</div>;
