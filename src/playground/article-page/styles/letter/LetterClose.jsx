import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { SignedStroke } from './SignedStroke.jsx';
import './letter-close.css';

/**
 * How the letter ends: a blessing at the left, then the name to the right, and under it one slow stroke of the brush. They come one after
 * the other as one gets there. Without a blessing or a name the rest stands as it is; without both, the stroke alone.
 */
export function LetterClose({ blessing, name, lang }) {
  const close = useRef(null);
  const isHere = useInView(close, 1);
  return (
    <footer ref={close} className={cx('letter-close', isHere && 'is-here')} lang={lang}>
      {blessing && <p className="letter-close__blessing">{blessing}</p>}
      <div className="letter-close__signed">
        {name && <p className="letter-close__name">{name}</p>}
        <SignedStroke drawn={isHere} className="letter-close__stroke" />
      </div>
    </footer>
  );
}
