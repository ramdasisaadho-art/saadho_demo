import { useLayoutEffect, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import '#components/quotation.css';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import './rest.css';
import './quote-clay.css';

/** A quotation of more letters than this is read, not seen at once: it is set a step smaller. */
const LONG = 170;

/** Large, in clay, in the middle, with a wide rest before and after it; a short stroke of the brush, drawn as one comes to it, closes it. What it is given: ../ArticlePart.jsx. */
export function QuoteClay({ name, className, children }) {
  const says = useRef(null);
  const [isLong, setLong] = useState(false);
  const isHere = useInView(says);
  useLayoutEffect(() => setLong(says.current.textContent.replace(/\p{M}/gu, '').length > LONG), [children]);
  return (
    <figure className={cx('quotation quote-clay', isLong && 'quote-clay--long', className)}>
      <blockquote ref={says} className="quotation__says t-statement-l">{children}</blockquote>
      {name && <figcaption className="quote-clay__by t-meta">{name}</figcaption>}
      <Ornament name="rule-s" drawn={isHere} className="quotation__line" />
    </figure>
  );
}
