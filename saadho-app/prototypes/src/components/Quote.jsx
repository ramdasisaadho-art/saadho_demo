import { cx } from '../lib/cx.js';
import './quote.css';

/**
 * Someone's words and their name: a seeker's, or Gurudev's. Line breaks in `quote`
 * become paragraphs. It takes the text colour of where it's placed (cream on dark).
 * size: 's' (among others, on a hairline) | 'l' (set large, on its own)
 */
export function Quote({ quote, name, size = 's', className, style }) {
  return (
    <figure className={cx('quote', `quote--${size}`, className)} style={style}>
      <blockquote>
        {quote.split('\n').map((p, i) => (
          <p key={i} className={`t-statement t-statement--${size}`}>
            {p}
          </p>
        ))}
      </blockquote>
      <figcaption className={size === 'l' ? 't-label' : 't-meta'}>{name}</figcaption>
    </figure>
  );
}
