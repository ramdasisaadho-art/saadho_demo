import { useEffect, useRef, useState } from 'react';
import { forgetRefused } from './store.js';
import './notice.css';

/** How long something can be undone from here (ms). A hand or the keyboard on it stops the clock. */
const A_WHILE = 9000;

/**
 * A few words low on the page: what was just done, with its Undo; that the server isn't there; or that something couldn't be done.
 * done: { id, says, back }; onGone(): it has been long enough
 */
export function Notice({ store: { isAway, refused }, done, onGone }) {
  const [isRead, setRead] = useState(false);
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  });
  useEffect(() => {
    if (!done || isRead) return undefined;
    const later = setTimeout(() => gone.current(), A_WHILE);
    return () => clearTimeout(later);
  }, [done, isRead]);

  const undo = () => {
    setRead(false);
    onGone();
    done.back();
  };
  const reads = {
    onPointerEnter: () => setRead(true),
    onPointerLeave: () => setRead(false),
    onFocus: () => setRead(true),
    onBlur: () => setRead(false),
  };
  return (
    <div className="notice tool" role="status">
      {isAway && <p className="notice__one tool__glass t-body-s">The site isn’t answering just now. What you write and press is kept, and goes as soon as it’s back.</p>}
      {refused && <p className="notice__one tool__glass t-body-s">{refused.why}<button type="button" className="tool__press notice__press" onClick={forgetRefused}>All right</button></p>}
      {done && !refused && <p key={done.id} className="notice__one tool__glass t-body-s" {...reads}>{done.says}<button type="button" className="tool__press notice__press" onClick={undo}>Undo</button></p>}
    </div>
  );
}
