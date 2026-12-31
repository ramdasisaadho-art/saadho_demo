import { useEffect, useId, useRef, useState } from 'react';
import { useKeysOrPointer } from '#studies/useKeysOrPointer.js';
import { link, write } from './address.js';
import { FullMenu } from './FullMenu.jsx';
import { nameOf } from './piece.js';
import { nameOfVersion } from './pieces.js';
import './full-bar.css';

/**
 * Low in the corner of a whole page (FullPage.jsx), as Studies is on the site's own: a button that opens the list of all its versions
 * (FullMenu.jsx), and beside it the one before and the next one, whose name comes for a moment.
 * states: its own, where there are several;  isAside: it goes while one scrolls;  leads: where a link of the page would lead
 */
export function FullBar({ ref, piece, versions, version, states, state, close, isComing, isAside, leads, isOpen, onOpen, onStep, onWheel }) {
  const id = useId();
  const button = useRef(null);
  const hasMenu = versions.length > 1;
  useKeysOrPointer(ref);

  // Closed by the keyboard: it is on the button again
  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (wasOpen.current && !isOpen && (document.activeElement === document.body || ref.current.contains(document.activeElement))) button.current?.focus({ preventScroll: true });
    wasOpen.current = isOpen;
  }, [isOpen, ref]);

  const others = (
    <>
      {states.length > 1 && (
        <span className="full-bar__pick">
          <select
            className="full-bar__list tool__press t-meta"
            aria-label="What it shows"
            value={state}
            onChange={(e) => {
              write({ state: e.target.value });
              // The arrow keys are the versions' again
              e.target.blur();
            }}
          >
            {states.map((one) => <option key={one} value={one}>{nameOf(one)}</option>)}
          </select>
          <span className="tool__chevron full-bar__down" aria-hidden="true" />
        </span>
      )}
      <a className="full-bar__close tool__press t-meta" {...link(close)}>{hasMenu ? 'To the playground' : 'Close'}</a>
    </>
  );
  return (
    <div className="full-bar tool" ref={ref} data-aside={isAside && !leads && !isOpen ? '' : undefined}>
      {leads && <p className="full-bar__says tool__glass t-meta" role="status">On the site this leads to <a href={leads}>{leads.length > 48 ? `${leads.slice(0, 46)}…` : leads}</a></p>}
      {hasMenu && isOpen && <FullMenu {...{ id, piece, version, isComing, onStep }}>{others}</FullMenu>}
      {hasMenu && !isOpen && !leads && <p key={version} className="full-bar__says full-bar__name tool__glass t-meta" aria-hidden="true">{nameOfVersion(piece, version)}</p>}
      <div className="full-bar__pill tool__glass" onWheel={onWheel}>
        {hasMenu ? (
          <>
            <Step name="The one before" sign="tool__chevron tool__chevron--back" onPress={() => onStep(-1)} />
            <button type="button" className="full-bar__open tool__press t-meta" ref={button} aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={() => onOpen(!isOpen)}>
              Designs
            </button>
            <Step name="The next one" sign="tool__chevron" onPress={() => onStep(1)} />
          </>
        ) : others}
      </div>
      <p className="visually-hidden" role="status">{nameOfVersion(piece, version)}</p>
    </div>
  );
}

/** A mouse's press leaves the keyboard on the page, where it scrolls. */
const Step = ({ name, sign, onPress }) => (
  <button type="button" className="full-bar__step tool__press" aria-label={name} onMouseDown={(e) => e.preventDefault()} onClick={onPress}>
    <span className={sign} aria-hidden="true" />
  </button>
);
