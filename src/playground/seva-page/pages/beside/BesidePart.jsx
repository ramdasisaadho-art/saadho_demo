import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { cx } from '#lib/cx.js';
import './beside-part.css';

/**
 * A part of the page: its words, in the middle of a screen of their own. Without a pane its picture stands over them: it stays under the
 * header while the words' paper comes up over it, and its foot melts into that paper.
 * name: what stands beside it (data-beside: useHere.js);  photo: that picture;  over: something else that stands there (the video)
 */
export function BesidePart({ id, name, photo, over, className, children, ...rest }) {
  return (
    <section id={id} className={cx('seva-beside-part', className)} aria-labelledby={headingId(id)} data-beside={name} {...rest}>
      {photo && <BesidePhoto photo={photo} />}
      {over}
      <div className="seva-beside-part__words">{children}</div>
    </section>
  );
}

/** The picture over a part's words, where there is no pane. */
export const BesidePhoto = ({ photo, ...rest }) => (
  <div className="seva-beside-part__photo" {...rest}>
    <Photo photo={photo} sizes="100vw" style={{ objectPosition: photo.over }} />
  </div>
);
