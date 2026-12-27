import { useState } from 'react';
import { cx } from '#lib/cx.js';
import './valley.css';

/** The painting these are read under, drawn as wide as the design says. Its light waits until it is there, on a slow line too. */
export function Valley({ painting, className }) {
  const [isThere, setThere] = useState(false);
  return (
    <div className={cx('reading-valley', isThere && 'is-there', className)}>
      <img ref={(img) => img?.complete && setThere(true)} src={painting.src} alt="" decoding="async" onLoad={() => setThere(true)} />
    </div>
  );
}
