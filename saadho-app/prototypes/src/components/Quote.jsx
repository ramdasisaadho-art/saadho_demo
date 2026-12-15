import { Fragment } from 'react';
import { cx } from '../lib/cx.js';
import './quote.css';

// A sentence ends at . ! or ?, perhaps followed by a closing quote mark
const SENTENCE_END = /(?<=[.!?][”’"]?)\s+/;

/**
 * Someone's words and their name (after a short line): a seeker's, or Gurudev's. Line
 * breaks in `quote` become paragraphs. It takes the text colour of where it's placed.
 *
 * size:   's' | 'm' | 'l' (.t-statement-s / -m / -l)
 * align:  'start' | 'center': centred, the name stands between two short lines
 * The parent may lengthen the lines by the name with --quote-line, and colour the name and
 * its lines with --quote-name (quote.css).
 * sign:   the name is written in script (.t-signature), without the short lines
 * marks:  wraps the words in quotation marks (the opening one hangs in the margin)
 * read:   each sentence comes to full light as it is read, rising from a quarter lit
 * arrive: the whole voice comes up out of the page's dusk as you reach it, its name's line
 *         is drawn, and a warm light passes over it while it is read
 * The light follows the scroll where the browser can (quote.css); elsewhere it stands lit.
 */
export function Quote({ quote, name, size = 's', align = 'start', marks = false, sign = false, read = false, arrive = false, className, style }) {
  const paras = quote.split('\n');
  return (
    <figure className={cx('quote', `quote--${size}`, align === 'center' && 'quote--center', marks && 'quote--marks', read && 'quote--read', sign && 'quote--sign', arrive && 'quote--arrive', className)} style={style}>
      <blockquote>
        {paras.map((p, i) => {
          const text = marks ? `${i === 0 ? '“' : ''}${p}${i === paras.length - 1 ? '”' : ''}` : p;
          const sentences = read ? text.split(SENTENCE_END) : [text];
          return (
            <p key={i} className={`t-statement-${size}`}>
              {sentences.map((s, k) => (
                <Fragment key={k}>
                  {k > 0 && ' '}
                  {read ? (
                    <span className="quote__s" style={{ '--f': k / sentences.length }}>
                      {s}
                    </span>
                  ) : (
                    s
                  )}
                </Fragment>
              ))}
            </p>
          );
        })}
      </blockquote>
      <figcaption className={sign ? 't-signature' : 't-label'}>{name}</figcaption>
    </figure>
  );
}
