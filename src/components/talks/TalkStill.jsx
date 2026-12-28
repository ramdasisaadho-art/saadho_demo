import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { cx } from '#lib/cx.js';
import './talk-still.css';

/** Where a talk's picture is, whole. */
export const stillOf = ({ id }) => `/talks/stills/${id}.avif`;

/**
 * A talk's picture, a still of its film (pages/talks/stills). Its place has the picture's own colour, out of which it comes up by its
 * light once it is loaded, or as one scrolls down to its card (components/arrive). The bottom bar turns dark over one
 * half the screen wide or more, and over the film that plays in its place (data-nav="picture", lib/marksUnder.js).
 * square: on a narrow screen, the one cut square round the face, for a row; wide, it is whole
 * done:   how much of the film has been watched, in %, as a line along its foot
 * soon:   it is on screen as the page opens, so it doesn't wait to be near; 'first': it is what the page is seen by, and is fetched before all else
 * children: what lies on it
 */
export function TalkStill({ talk, square = false, done, soon = false, className, children }) {
  const wide = stillOf(talk);
  return (
    <span
      data-nav="picture"
      data-lights
      className={cx('talk-still', square && 'talk-still--square', className)}
      style={{ '--tint': talk.tint, '--done': done ? `${done}%` : undefined }}
    >
      <picture>
        {square && <source media="(min-width: 1024px)" srcSet={wide} />}
        <img
          ref={soon ? undefined : litWhenLoaded}
          src={square ? `/talks/stills/${talk.id}-square.avif` : wide}
          alt=""
          loading={soon ? undefined : 'lazy'}
          fetchPriority={soon === 'first' ? 'high' : undefined}
          decoding="async"
        />
      </picture>
      {children}
    </span>
  );
}
