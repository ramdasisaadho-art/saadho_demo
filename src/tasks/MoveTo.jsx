import { useId } from 'react';
import { useOpens } from '#lib/hooks.js';
import { ARCHIVE } from './changes.js';
import { TABS } from './places.js';
import './move-to.css';

/** Takes a task to another tab by hand. */
export function MoveTo({ tab, onMove }) {
  const id = useId();
  const { whole, button, isOpen, turn } = useOpens();
  return (
    <div className="move-to" ref={whole}>
      <button type="button" ref={button} className="foot__quiet move-to__press t-body-s" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={turn}>
        Move <span className="chevron" aria-hidden="true" />
      </button>
      {isOpen && (
        <ul id={id} className="move-to__places">
          {Object.entries(TABS).filter(([key]) => key !== tab).map(([key, name]) => (
            <li key={key}><button type="button" className="move-to__place t-body-s" onClick={() => onMove(key)}>{key === ARCHIVE ? 'To the archive' : `To “${name}”`}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
