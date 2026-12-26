import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { useCutAt } from '#studies/talks/useCutAt.js';
import './still-says.css';

/**
 * What a talk is about, in the few lines there are for it (--lines-at-rest); where there is more, the last line fades,
 * and once the card is open it goes on to its end (useStillCard).
 * isWhole: all of it, from the start
 */
export function StillSays({ text, isOpen = false, isWhole = isOpen, className, ...rest }) {
  const words = useRef(null);
  const cutAt = useCutAt(words);
  return (
    <p
      className={cx('still-says', 't-body-s', cutAt !== null && 'is-cut', isWhole && 'is-whole', className)}
      lang={langOf(text)}
      ref={words}
      style={{ '--cut-at': `${cutAt ?? 0}px` }}
      {...rest}
    >
      {text}
    </p>
  );
}
