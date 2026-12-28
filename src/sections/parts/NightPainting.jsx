import { useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival, useHydrated } from '#lib/hooks.js';
import { focusVars } from './focusVars.js';
import './night-painting.css';

// How much of its room has come into view when it is lit
const SEEN_AT = 0.4;

/**
 * A painting (`backdrop`) set into the night, behind the words around it. Its box is the room
 * its subject keeps there, sized by the parent (`className`); the painting lies on it by its
 * subject (its `focus`, or its centre), spills past it on every side, and dissolves into the
 * night before its edges, so no edge of the picture is ever seen. Decorative.
 *
 * It comes up slowly, as a lamp is lit, as it comes into view: once, on the way down; passed
 * unseen, it is simply there (useArrival). `lit`: the parent says when instead. If its picture
 * is still on its way then, it comes up once that is there.
 *
 * Its picture is fetched as one comes near: as the browser does it, and at the latest as its
 * section's script begins (NEAR), for Safari waits until it is almost in sight. eager: with the page.
 * sizes: --painting-w, for the browser to choose the picture by.
 * children: a light over it. fetchPriority: the image's.
 * The parent sets its size and light in CSS (night-painting.css).
 */
export function NightPainting({ backdrop, sizes, className, lit, eager = false, fetchPriority, children }) {
  const ref = useRef(null);
  const isNear = useHydrated();
  const [isThere, setThere] = useState(false);
  const { arrived, mark } = useArrival(ref, SEEN_AT);
  return (
    <div
      ref={ref}
      className={cx('night-painting', (lit ?? arrived) && isThere && 'is-lit', className)}
      aria-hidden="true"
      data-arrived={lit === undefined ? mark : undefined}
      style={focusVars(backdrop)}
    >
      <img
        // It may have come before the script did
        ref={(image) => image?.complete && setThere(true)}
        className="night-painting__image"
        sizes={backdrop.srcSet && sizes}
        srcSet={backdrop.srcSet}
        src={backdrop.src}
        width={backdrop.width}
        height={backdrop.height}
        alt=""
        loading={eager || isNear ? 'eager' : 'lazy'}
        fetchPriority={fetchPriority}
        decoding="async"
        onLoad={() => setThere(true)}
      />
      {children}
    </div>
  );
}
