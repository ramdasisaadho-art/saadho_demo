import { useLayoutEffect, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './frame.css';

/**
 * What every way of lighting a bead has in common: the thing to press, a finger's room, the keyboard's ring, how far a
 * press sinks. What it is made of, and its light, are the design's own (Daybreak, Stroke, Thread, Afloat, Diya).
 * name, link, isLit, isPale:  the subject's, as in the row (Row.jsx);  onLetGo(e), takeOff: what a press on it does while lit
 * look:      the design's class
 * hasClose:  a lit one shows a small ×, in room that is there at rest too
 * children:  what lies under the word
 */
export function Frame({ name, link, isLit, isPale, onLetGo, takeOff, look, hasClose, children }) {
  const press = isLit ? { ...link, onClick: onLetGo } : isPale ? { 'aria-disabled': true } : link;
  return (
    <a className={cx('lit-bead', 'lit-bead--one', look, 't-body-s')} data-lit={isLit || undefined} {...press}>
      {children}
      <span className="lit-bead__word">{name}</span>
      {isLit && <span className="visually-hidden">: {takeOff}</span>}
      {hasClose && <PenIcon name="close" className="lit-bead__close" />}
    </a>
  );
}

/**
 * The row's last bead: "Every subject", which opens them all. A subject chosen there stands on it, lit: a press on its
 * name opens them again, the × lets it go. It is as wide as what it carries, and is seen to go there.
 * every: its word at rest;  name: the subject's, or null;  onOpen(e), onLetGo(e), takeOff, look, children: as above
 * isLeaving: it is on its way out of the row, its light with it
 */
export function LastFrame({ every, name, onOpen, onLetGo, takeOff, isLeaving, look, children }) {
  const bead = useRef(null);
  const all = useRef(null);
  useLayoutEffect(() => {
    const measure = () => bead.current.style.setProperty('--all', `${all.current.offsetWidth}px`);
    measure();
    // The site's own letters may come later. It is written in the next frame, as it changes what others watch
    const watch = new ResizeObserver(() => requestAnimationFrame(() => bead.current && measure()));
    watch.observe(all.current);
    return () => watch.disconnect();
  }, [name]);
  return (
    <span className={cx('lit-bead', 'lit-bead--last', look, 't-body-s')} data-wide="" data-lit={name && !isLeaving ? '' : undefined} ref={bead}>
      {children}
      <span className="lit-bead__all" ref={all}>
        <button type="button" className="lit-bead__open" aria-haspopup="dialog" aria-current={name ? 'true' : undefined} onClick={onOpen}>
          <span className="lit-bead__said" key={name}>
            {name ?? every}
            {name && <span className="visually-hidden">. {every}</span>}
          </span>
          <PenIcon name="down" />
        </button>
        {name && (
          <button type="button" className="lit-bead__off" aria-label={`${name}: ${takeOff}`} onClick={onLetGo}>
            <PenIcon name="close" />
          </button>
        )}
      </span>
    </span>
  );
}
