import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { LampFlame } from './LampFlame.jsx';
import './bead.css';

/**
 * A subject on a bead of dark glass. Lit, it is the one that is chosen: the light of the valley's dawn stands in
 * it, its word turns dark on it, and a small × says that a press lets it go. It is as wide as before.
 * name, link: the subject's (src/sections/Talks/find/README.md);  isLit: it is chosen
 * isPale:     no talk on it just now, with this language and length: it leads nowhere
 * onLetGo(e): the press on it while it is lit (a link's: it keeps the browser from going there);  takeOff: what that does, read aloud
 * opens:      it is no subject but a place, which unfolds under the row: a button, lit while it is open. The × is the row's own
 * light:      how it is lit: 'dawn', filled with light; or, set aside (the playground), 'ember', the glass stays dark and
 *             glows from its foot; 'lamp', a small flame stands in it
 */
export function Bead({ name, link, isLit, isPale, opens, onLetGo, takeOff, light = 'dawn' }) {
  const Tag = opens ? 'button' : 'a';
  const press = opens ? { type: 'button', 'aria-expanded': isLit, ...link } : isLit ? { ...link, onClick: onLetGo } : isPale ? { 'aria-disabled': true } : link;
  return (
    <Tag className={cx('bead', 'bead--one', 't-body-s')} data-light={light} data-lit={isLit || undefined} {...press}>
      <Glass />
      {light === 'lamp' && <LampFlame className="bead__flame" />}
      <span className="bead__name">{name}</span>
      {isLit && !opens && <span className="visually-hidden">: {takeOff}</span>}
      {light !== 'lamp' && !opens && <PenIcon name="close" className="bead__close" />}
    </Tag>
  );
}

/**
 * The row's last bead: "Every subject", which opens them all. A subject chosen there, that has no bead of its own,
 * stands on it, lit: a press on its name opens them again, the × lets it go.
 * inPlace: they open in the page itself, in place of the row, and not on a sheet
 * every: its word at rest;  name: the subject's, or null
 * onOpen(e), onLetGo(e), takeOff, light: as above
 */
export function LastBead({ every, name, onOpen, onLetGo, takeOff, inPlace, light = 'dawn', ref }) {
  return (
    <span className="bead bead--last t-body-s" data-bead="last" data-light={light} data-lit={name ? '' : undefined} ref={ref}>
      <Glass />
      <button type="button" className="bead__open" {...(inPlace ? { 'aria-expanded': false } : { 'aria-haspopup': 'dialog' })} aria-current={name ? 'true' : undefined} onClick={onOpen}>
        {light === 'lamp' && name && <LampFlame className="bead__flame" />}
        <span className="bead__word" key={name}>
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
  );
}

/** The end of a row that has opened: a small bead with the ×. label: what it does, read aloud */
export const CloseBead = ({ label, onClick }) => (
  <span className="bead bead--last">
    <Glass />
    <button type="button" className="bead__shut" aria-label={label} onClick={onClick}>
      <PenIcon name="close" />
    </button>
  </span>
);

/** What it is made of: the dark glass, the light around it, the glow it kindles from, and the light in it. */
const Glass = () => (
  <>
    <span className="bead__glass" aria-hidden="true" />
    <span className="bead__halo" aria-hidden="true" />
    <span className="bead__glow" aria-hidden="true" />
    <span className="bead__fill" aria-hidden="true" />
  </>
);
