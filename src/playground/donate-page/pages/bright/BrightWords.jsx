import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import './bright-words.css';

/**
 * Words in the light: until it reaches them they lie pale on the paper, so that no part of the page is ever empty; then they come into their ink one after
 * another, once. Beside a picture on a laptop they leave it the first moment (bright-words.css).
 * beside: they stand beside a picture there
 */
export function BrightWords({ as: Tag = 'div', beside = false, className, children }) {
  const box = useRef(null);
  const { arrived, mark } = useArrival(box, 0.12);
  return (
    <Tag ref={box} className={cx('bright-words', beside && 'bright-words--beside', arrived && 'is-lit', className)} data-arrived={mark}>
      {children}
    </Tag>
  );
}
