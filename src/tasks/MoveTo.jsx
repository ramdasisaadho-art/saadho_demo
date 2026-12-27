import { useCallback, useId, useRef, useState } from 'react';
import { useDismiss } from '#lib/hooks.js';
import { ARCHIVE } from './changes.js';
import { TABS } from './places.js';
import './move-to.css';

/** Takes a task to another tab by hand. */
export function MoveTo({ tab, onMove }) {
  const [isOpen, setOpen] = useState(false);
  const id = useId();
  const root = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => {
    if (root.current.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useDismiss(root, isOpen, close);
  return (
    <div className="move-to" ref={root}>
      <button type="button" ref={button} className="foot__quiet move-to__press t-body-s" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={() => setOpen(!isOpen)}>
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
