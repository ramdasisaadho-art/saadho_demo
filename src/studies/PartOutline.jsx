import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './part-outline.css';

/** Round the part, and within the window's edges (px). */
const ROUND = 6;
const EDGE = 4;
/** Narrower than this, its name stands over it (px). */
const SMALL = 240;

/**
 * A fine line round a part of the page, with its name: which part a line of the panel is about. It goes
 * along as the page moves, and takes no press.
 * at: () => the part's element, or null;  isOver: over what has opened over the page, too
 */
export function PartOutline({ at, name, isOver = false }) {
  const line = useRef(null);
  useLayoutEffect(() => {
    if (isOver) line.current.showPopover?.();
  }, [isOver]);
  useLayoutEffect(() => {
    let frame;
    const place = () => {
      const part = at()?.getBoundingClientRect();
      const top = part && Math.max(EDGE, part.top - ROUND);
      const bottom = part && Math.min(window.innerHeight - EDGE, part.bottom + ROUND);
      const { style } = line.current;
      style.visibility = part && bottom > top ? 'visible' : 'hidden';
      if (part) {
        const left = Math.max(EDGE, part.left - ROUND);
        style.translate = `${left}px ${top}px`;
        line.current.toggleAttribute('data-small', part.width < SMALL);
        style.width = `${Math.min(document.documentElement.clientWidth - EDGE, part.right + ROUND) - left}px`;
        style.height = `${bottom - top}px`;
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [at]);
  return createPortal(
    <div className="tool part-outline" ref={line} popover={isOver ? 'manual' : undefined} aria-hidden="true">
      <span className="part-outline__name t-meta">{name}</span>
    </div>,
    document.body,
  );
}
