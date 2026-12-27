import { useLayoutEffect, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './bead.css';

/**
 * A subject on a bead of dark glass, in a row of them (BeadRow). Lit, it is the one that is chosen, and a press on it
 * lets it go. It is as wide as before. How it is lit is the row's (its look's Light, drawn under the word).
 * name, link: the subject's (src/sections/Talks/find/README.md);  isLit: it is chosen
 * isPale:     no talk on it just now, with this language and length: it leads nowhere
 * onLetGo(e): the press on it while it is lit (a link's: it keeps the browser from going there);  takeOff: what that does, read aloud
 * opens:      it is no subject but a place, which unfolds under the row: a button, lit while it is open
 */
export function Bead({ name, link, isLit, isPale, opens, onLetGo, takeOff, Light }) {
  const Tag = opens ? 'button' : 'a';
  const press = opens ? { type: 'button', 'aria-expanded': isLit, ...link } : isLit ? { ...link, onClick: onLetGo } : isPale ? { 'aria-disabled': true } : link;
  return (
    <Tag className="bead bead--one t-body-s" data-lit={isLit || undefined} {...press}>
      <span className="bead__glass" aria-hidden="true" />
      <Light />
      <span className="bead__name" data-up={isLit && !opens ? 'subjects' : undefined}>{name}</span>
      {isLit && !opens && <span className="visually-hidden">: {takeOff}</span>}
    </Tag>
  );
}

/**
 * The row's last bead: "Every subject", which opens them all. A subject chosen there, that has no bead of its own,
 * stands on it, lit: a press on its name opens them again, the × lets it go. It is as wide as what it carries, and is
 * seen to go there.
 * inPlace: they open in the page itself, in place of the row, and not on a sheet
 * every: its word at rest;  name: the subject's, or null;  isLeaving: it is on its way out of the row, its light with it
 * onOpen(e), onLetGo(e), takeOff, Light: as above
 */
export function LastBead({ every, name, onOpen, onLetGo, takeOff, inPlace, isLeaving, Light }) {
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
    <span className="bead bead--last t-body-s" data-lit={name && !isLeaving ? '' : undefined} ref={bead}>
      <span className="bead__glass" aria-hidden="true" />
      <Light />
      <span className="bead__all" ref={all}>
        <button type="button" className="bead__open" {...(inPlace ? { 'aria-expanded': false } : { 'aria-haspopup': 'dialog' })} aria-current={name ? 'true' : undefined} onClick={onOpen}>
          <span className="bead__word" key={name} data-up={name ? 'subjects' : undefined}>
            {name ?? every}
            {name && <span className="visually-hidden">. {every}</span>}
          </span>
          <PenIcon name="down" />
        </button>
        {name && (
          <button type="button" className="bead__off" aria-label={`${name}: ${takeOff}`} onClick={onLetGo}>
            <PenIcon name="close" />
          </button>
        )}
      </span>
    </span>
  );
}

/** The × that closes a row that has opened, at its end: no bead, so it hangs on nothing. label: what it does, read aloud */
export const CloseSign = ({ label, onClick }) => (
  <button type="button" className="bead bead--close" aria-label={label} onClick={onClick}>
    <span className="bead__shade" aria-hidden="true" />
    <PenIcon name="close" />
  </button>
);
