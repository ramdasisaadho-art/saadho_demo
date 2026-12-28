import { cx } from '#lib/cx.js';
import './short-text.css';

/**
 * What one reads in an article's card once it is open: what the kinds of it share (shorts.js). Its parts (.short__part) come one after
 * the other, each at its place in the order, --i, and the way into the article last (WayIn.jsx).
 */
export const ShortText = ({ article: { lang }, opening: { isOpen, id }, className, children }) => (
  <div className={cx('short', className)} id={id} lang={lang} inert={!isOpen}>
    {children}
  </div>
);

/** The small body, in the letters of its language. */
export const smallBody = (lang) => cx('t-body-s', lang === 'hi' && 't-hindi');
