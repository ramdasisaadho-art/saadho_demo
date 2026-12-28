import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import '#components/quotation.css';
import './painted.css';

/**
 * A quotation with strokes of ink round it or under it: what the designs of ?quote= have in common. Its words are set as every quotation's
 * (components/quotation.css) and come up by light as the ink does, once one arrives there.
 * strokes: the ink (Ink.jsx);  size: the role of its words;  the rest: as a design is given it (../ArticlePart.jsx)
 */
export function Painted({ name, strokes, size = 't-statement-m', className, children }) {
  const figure = useRef(null);
  const isHere = useInView(figure);
  return (
    <figure ref={figure} className={cx('quotation painted', isHere && 'is-here', className)}>
      {strokes}
      <blockquote className={cx('quotation__says painted__says', size)}>{children}</blockquote>
      {name && <figcaption className="quotation__by painted__by t-label">{name}</figcaption>}
    </figure>
  );
}
