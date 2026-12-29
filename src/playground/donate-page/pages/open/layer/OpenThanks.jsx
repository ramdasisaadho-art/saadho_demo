import { useEffect, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { Photo } from '#components/Photo.jsx';
import { THANKS } from '../photos.js';
import { giftLine } from './giftLine.js';
import './open-thanks.css';

/** The thanks: Gurudev with folded hands comes over all of the paper by light, as if it were he who receives, and the words in cream at his feet. */
export function OpenThanks({ gift, words }) {
  const { isDone } = gift;
  const title = useRef(null);
  // What was given is still said while the thanks go again
  const given = useRef(null);
  if (isDone) given.current = gift.summary;
  useEffect(() => {
    if (isDone) title.current.focus({ preventScroll: true, focusVisible: false });
  }, [isDone]);
  return (
    <div className="dana-open-thanks" data-on={isDone || undefined} inert={!isDone} style={{ '--at': THANKS.at, '--at-wide': THANKS.wide }}>
      <Photo photo={{ ...THANKS, position: 'var(--here)' }} sizes="100vw" />
      {given.current && (
        <div className="dana-open-thanks__words">
          <h2 className="t-title" ref={title} tabIndex={-1}>{words.done.title}</h2>
          <p className="t-body">{given.current.monthly ? words.done.monthly : words.done.text}</p>
          <p className="dana-open-thanks__given t-statement-s">{giftLine(given.current, words)}</p>
          <Button variant="text" onClick={gift.again}>{words.done.again}</Button>
        </div>
      )}
    </div>
  );
}
