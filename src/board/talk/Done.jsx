import './done.css';

/** What was done last, and the way back. It stays until something else is done. */
export const Done = ({ done: { says, back } }) => (
  <span className="done t-meta">{says} <button type="button" className="playground__link" onClick={back}>Undo</button></span>
);
