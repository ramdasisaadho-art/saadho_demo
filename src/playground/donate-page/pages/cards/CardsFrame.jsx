import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './cards-frame.css';

/** A photograph, and under it what it shows (children). It comes softly, once, as one reaches it. The parent gives it its shape: --shape, or --high */
export function CardsFrame({ as: Tag = 'figure', photo, sizes, className, children }) {
  return (
    <Tag className={cx('dana-cards-frame', className)} ref={arrives}>
      <div className="dana-cards-frame__photo"><Photo photo={photo} sizes={sizes} /></div>
      {children}
    </Tag>
  );
}
