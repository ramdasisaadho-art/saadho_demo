import { useState } from 'react';
import { cx } from '#lib/cx.js';
import { Still } from './Still.jsx';
import './turns.css';

/**
 * What stands here turns softly into the next: the one goes as it was, then the other comes, in one place. Only the one
 * that is there now has room; turned back halfway, the first comes again from as much light as it has.
 * Words of which there are only two, whose place is to stay as wide as the longer: talks/SwapWords.jsx.
 * is: a word for what it is now;  children: what it is;  wide: its place is the whole line, so long words may take several;
 * atEnd: they end in one place, and don't begin there
 */
export function Turns({ is, wide, atEnd, children }) {
  const [all, setAll] = useState([is]);
  if (all.at(-1) !== is) setAll([...all.filter((one) => one !== is), is]);
  return (
    <span className={cx('turns', wide && 'turns--wide', atEnd && 'turns--at-end')}>
      {all.map((one) => (
        <span
          key={one}
          className="turns__one"
          data-goes={one !== is || undefined}
          aria-hidden={one !== is || undefined}
          inert={one !== is}
          onTransitionEnd={(e) => e.target === e.currentTarget && one !== is && setAll(all.filter((other) => other !== one))}
        >
          <Still on={one !== is}>{children}</Still>
        </span>
      ))}
    </span>
  );
}
