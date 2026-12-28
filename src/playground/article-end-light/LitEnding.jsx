import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Ending } from '../tools/shared/article-end/Ending.jsx';
import './lit-ending.css';

/** An end that light comes to, once, as one gets there. Who leaps past it, or comes back up to it from below, finds it as it is at rest. Its props: Ending.jsx */
export function LitEnding({ isHere, className, children, ...given }) {
  const words = useRef(null);
  const { arrived, still } = useArrival(words, 1);
  return (
    <Ending {...given} isHere={isHere ?? arrived} className={cx('lit-ending', still && 'is-still', className)}>
      <div ref={words} className="lit-ending__words">{children}</div>
    </Ending>
  );
}

/** A light under the words. Its CSS says what it is (--light, a gradient), how far it reaches from its middle (--wide, --high), and how it comes. */
export const Light = ({ className }) => <span className={cx('end-light', className)} aria-hidden="true" />;
