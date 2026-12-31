import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { CloseUp } from '../playground/tools/CloseUp.jsx';
import { lookOf } from '../playground/tools/look.js';
import { usePieces } from '../playground/tools/pieces.js';
import { stillAt, useMadeStills } from './madeStills.js';
import './still.css';

/**
 * One version of a component, small, as wide as its place and always of one shape (still.css): its photograph, or, until there is one,
 * the thing itself, small and alive. It takes no presses.
 * piece, version: names, as a card's versions have them;  isAlive: never the photograph
 */
export function Still({ piece: name, version, isAlive = false, className }) {
  const made = useMadeStills();
  const piece = usePieces()[name];
  const box = useRef(null);
  const isNear = useSeen(box);
  const picture = !isAlive && stillAt(made, name, version);
  return (
    <span className={cx('still', className)} ref={box}>
      {picture && <img className="still__picture" src={picture} alt="" decoding="async" />}
      {!picture && (made || isAlive) && isNear && piece && <CloseUp piece={piece} version={version} look={lookOf(new URLSearchParams({ version }), piece)} isPicture inset={12} />}
    </span>
  );
}

/**
 * Whether it has been in the window. Not only near it: Safari's engine lets nothing move in a frame outside the window, so one begun
 * there never says that it is ready, and keeps the others waiting.
 */
function useSeen(ref) {
  const [isSeen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      watch.disconnect();
      setSeen(true);
    });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return isSeen;
}
