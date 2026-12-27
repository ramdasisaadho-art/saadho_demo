import { useState } from 'react';
import { Still } from '../ListOrFound.jsx';
import './turns.css';

/**
 * What stands here turns softly into the next: the one goes as it was, then the other comes, in one place. Only the one
 * that is there now has room; turned back halfway, the first comes again from as much light as it has.
 * is: a word for what it is now;  children: what it is
 */
export function Turns({ is, children }) {
  const [all, setAll] = useState([is]);
  if (all.at(-1) !== is) setAll([...all.filter((one) => one !== is), is]);
  return (
    <span className="turns">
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
