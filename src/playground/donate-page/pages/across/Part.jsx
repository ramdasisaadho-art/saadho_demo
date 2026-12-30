import { cx } from '#lib/cx.js';
import { arrives } from '#components/arrive/arrives.js';
import { Crossing } from './Crossing.jsx';
import './part.css';

/**
 * One part of the page: its word and its photograph, and in the free corner what it says.
 * crossing: Crossing's own, { word, photo, crop, … };  side: the photograph's, 'right' or 'left'
 * high: the word stands at the photograph's head and what it says under it, else at its foot; 'wide': on a laptop only
 * id: the part's; its heading is `${id}-title`
 */
export function Part({ id, side, crossing, high = false, as: Tag = 'section', className, children }) {
  return (
    <Tag className={cx('across-ground across-part', high === true && 'across-part--high', high && 'across-part--high-wide', className)} data-side={side} aria-labelledby={Tag === 'section' ? `${id}-title` : undefined}>
      <Crossing side={side} {...crossing} />
      <div className="across-part__says" ref={arrives}>{children}</div>
    </Tag>
  );
}

/** What a part is called, in clay under its word, and a small label over it. */
export function PartName({ id, label, as: Tag = 'h2', children }) {
  return (
    <>
      {label && <p className="across-part__label t-label">{label}</p>}
      <Tag className="across-part__name t-title-s" id={`${id}-title`}>{children}</Tag>
    </>
  );
}
