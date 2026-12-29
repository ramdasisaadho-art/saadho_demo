import { useEffect, useRef, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { afterTransitions, onceDone } from '#lib/motion.js';
import './line-dissolve.css';

/** Once it can be drawn at once, so that no empty place comes up in its stead. */
const isReady = ({ src }) => {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => {});
};

/**
 * One frame whose picture changes: the new one comes up by its light over the one that is there, from whatever is seen just now. The frame's shape is
 * the parent's (className). photo: photos.js
 */
export function LineDissolve({ photo, eager, className, ...rest }) {
  const [all, setAll] = useState([{ id: 0, photo }]);
  const top = useRef(null);
  const last = all.at(-1);

  useEffect(() => {
    if (last.photo.name === photo.name) return undefined;
    return onceDone(isReady(photo), () => setAll((now) => [...now, { id: now.at(-1).id + 1, photo }]));
  }, [last, photo]);

  // What lies under it goes once it is covered
  useEffect(() => {
    if (all.length < 2) return undefined;
    return onceDone(afterTransitions(top.current), () => setAll((now) => now.slice(-1)));
  }, [all]);

  return (
    <div className={cx('line-dissolve', className)} {...rest}>
      {all.map(({ id, photo: one }) => (
        <div key={id} ref={id === last.id ? top : undefined} className={cx('line-dissolve__one', id > 0 && 'line-dissolve__one--comes', one.beside && 'line-dissolve__one--beside', one.whole && 'line-dissolve__one--whole', one.hangs && 'line-dissolve__one--hangs')} style={{ '--at': one.at, '--at-narrow': one.narrow, '--tall': one.tall, '--beside': one.beside }} aria-hidden={id !== last.id || undefined}>
          <Photo photo={one} eager={eager || id > 0} style={{ objectPosition: null }} />
        </div>
      ))}
    </div>
  );
}
