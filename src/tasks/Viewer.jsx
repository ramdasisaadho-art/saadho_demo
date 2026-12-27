import { useEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { pictureAt } from './Pictures.jsx';
import './viewer.css';

/** The pictures of a task, one large at a time. from: the button it was opened from, which it grows out of and gives the keyboard back to */
export function Viewer({ pictures, first, from, onClose }) {
  const [at, setAt] = useState(first);
  // The first grows out of its small one; those after it come by light
  const [isStepped, setStepped] = useState(false);
  const sheet = useRef(null);
  const picture = useRef(null);
  const { says, width, height } = pictures[at];

  useEffect(() => {
    const dialog = sheet.current;
    dialog.showModal();
    // Not on the first button: a ring there would say that something is chosen
    dialog.focus();
    if (!prefersReducedMotion()) {
      const small = from.getBoundingClientRect();
      const large = picture.current.getBoundingClientRect();
      const by = `translate(${small.left - large.left}px, ${small.top - large.top}px) scale(${small.width / large.width})`;
      picture.current.animate({ transform: [by, 'none'] }, { duration: ms('--dur-slow'), easing: token('--ease') });
    }
    return () => from.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const step = (by) => {
    setStepped(true);
    setAt((was) => Math.min(pictures.length - 1, Math.max(0, was + by)));
  };
  const press = (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) step(by);
  };
  return (
    <dialog className="viewer" ref={sheet} tabIndex={-1} aria-label="Pictures" data-nav="dark" onKeyDown={press} onClose={onClose} onClick={(e) => e.target.closest('button') || sheet.current.close()}>
      <div className="viewer__place">
        <img key={pictures[at].file} ref={picture} className="viewer__picture" data-stepped={isStepped || undefined} src={pictureAt(pictures[at])} width={width} height={height} style={{ '--shape': width / height, '--own': `${width}px` }} alt={says || `Picture ${at + 1}`} />
      </div>
      <div className="viewer__foot t-body-s">
        {pictures.length > 1 && <StepButton dir={-1} label="The picture before" disabled={at === 0} onClick={() => step(-1)} />}
        <p className="viewer__says" aria-live="polite">{says}{pictures.length > 1 && <span className="viewer__count t-meta">{at + 1} of {pictures.length}</span>}</p>
        {pictures.length > 1 && <StepButton dir={1} label="The next picture" disabled={at === pictures.length - 1} onClick={() => step(1)} />}
      </div>
      <button type="button" className="viewer__close" aria-label="Close" onClick={() => sheet.current.close()}><PenIcon name="close" /></button>
    </dialog>
  );
}
