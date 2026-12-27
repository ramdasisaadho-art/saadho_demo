import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ARCHIVE, LOOKS_GOOD } from './changes.js';
import { useDrafts, writeDraft } from './drafts.js';
import { Grows } from './Grows.jsx';
import { MoveTo } from './MoveTo.jsx';
import './foot.css';

/** What one can do with a task, always in the same place low in the window; and there the words are written, so what they are about stays in sight. */
export function Foot({ task, tab, isHeld, onWriting, onShowChanged, onPut }) {
  const { name, ask, answers } = task;
  const words = useDrafts()[name] ?? '';
  const [isOpen, setOpen] = useState(Boolean(words));
  // The keyboard goes into the field that was opened by a press, not into one that is there from before
  const isPressed = useRef(false);
  const field = useRef(null);
  const opener = useRef(null);
  const isAsked = tab === 'review' && ask;
  const inWords = isAsked && !answers.length;

  const hasWords = words !== '';
  const isWriting = isOpen && hasWords;
  useEffect(() => {
    if (!isWriting) return undefined;
    onWriting(task, true);
    return () => onWriting(task, false);
  }, [isWriting]); // eslint-disable-line react-hooks/exhaustive-deps
  // Words given back (Undo, or what couldn't be sent) are there to be seen
  useEffect(() => {
    if (hasWords) setOpen(true);
  }, [hasWords]);

  const open = () => {
    isPressed.current = true;
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => opener.current?.querySelector('[data-writes]')?.focus({ preventScroll: true }));
  };
  const send = () => {
    if (!words.trim()) {
      field.current.focus();
      return;
    }
    writeDraft(name, '');
    setOpen(false);
    onPut('progress', words.trim(), { isWritten: true });
  };

  // Fixed, not sticky: a browser scrolls the page to where a sticky field would be without it, at each letter
  const writes = useRef(null);
  const [room, setRoom] = useState(0);
  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    const measure = new ResizeObserver(([{ target }]) => setRoom(target.offsetHeight));
    measure.observe(writes.current);
    return () => measure.disconnect();
  }, [isOpen]);

  if (isOpen) {
    return (
      <div className="foot__room" style={{ height: room }}>
        <div className="foot foot--writes" ref={writes} onKeyDown={(e) => e.key === 'Escape' && close()}>
          {isHeld && <p className="foot__held t-meta">Something changed in this task while you were writing. <button type="button" className="playground__link" onClick={onShowChanged}>Show it</button></p>}
          <Grows ref={field} autoFocus={isPressed.current} className="foot__field t-body" aria-label={inWords ? 'Your answer' : 'Your feedback'} placeholder={inWords ? 'Your answer' : 'What you think, in your own words'} value={words} onChange={(e) => writeDraft(name, e.target.value)} onSend={send} />
          <div className="foot__row">
            <Button size="sm" plain className="foot__way" onClick={send}>Send</Button>
            <button type="button" className="foot__quiet t-body-s" onClick={close}>Not now</button>
            {words && <span className="foot__kept playground__quiet t-meta">Kept here until you send it</span>}
          </div>
        </div>
      </div>
    );
  }
  const feedback = <Button key="says" data-writes="" size="sm" plain className="foot__way" variant={inWords ? 'primary' : 'tint'} onClick={open}>{words ? 'Go on writing' : inWords ? 'Answer' : 'Give feedback'}</Button>;
  const isGood = <Button key="good" size="sm" plain className="foot__way" variant={isAsked ? 'tint' : 'primary'} onClick={() => onPut('done', LOOKS_GOOD)}>Looks good</Button>;
  return (
    <div className="foot foot__row" ref={opener}>
      {tab === ARCHIVE && <Button size="sm" plain className="foot__way" variant="tint" onClick={() => onPut(task.state)}>Put back</Button>}
      {tab === 'review' && (inWords ? [feedback, isGood] : [isGood, feedback])}
      {(tab === 'progress' || tab === 'done') && feedback}
      <MoveTo tab={tab} onMove={onPut} />
    </div>
  );
}
