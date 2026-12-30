import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useScrollLock } from '#lib/hooks.js';
import { ms, onceDone, token } from '#lib/motion.js';
import { grow } from './grow.js';
import './beside-thanks.css';

/**
 * The thanks. The photograph of what one has given to grows over the whole window, and once it is there the words come on it.
 * given: { photo, was, is, from, round, line, isMonthly }: grow.js's, what was offered in one line, and whether monthly
 * onGrown(): all of the page is under it;  onClose(again): closed, or one would like to offer once more
 */
export function BesideThanks({ given, words, closeLabel, onGrown, onClose }) {
  const dialog = useRef(null);
  const img = useRef(null);
  const title = useRef(null);
  const [isThere, setThere] = useState(false);
  const { photo, was, is, from, round, line, isMonthly } = given;
  useScrollLock(true);

  useEffect(() => {
    dialog.current.showModal();
    return onceDone(grow({ layer: dialog.current, img: img.current, from, round, photo, was, is }), () => {
      setThere(true);
      onGrown();
    });
  }, []);

  useEffect(() => {
    if (isThere) title.current.focus({ preventScroll: true, focusVisible: false });
  }, [isThere]);

  async function close(again) {
    await dialog.current.animate({ opacity: [1, 0] }, { duration: ms('--dur-slow'), easing: token('--ease-tone'), fill: 'forwards' }).finished;
    dialog.current.close();
    onClose(again);
  }

  return createPortal(
    <dialog
      className="beside-thanks"
      ref={dialog}
      data-there={isThere || undefined}
      data-nav="dark"
      aria-labelledby="beside-thanks-title"
      onCancel={(e) => {
        e.preventDefault();
        if (isThere) close(false);
      }}
    >
      <div className="beside-thanks__picture">
        <img ref={img} src={photo.src} alt={photo.alt} style={{ objectPosition: is }} />
      </div>
      {isThere && (
        <>
          <div className="beside-thanks__words">
            <h2 className="beside-thanks__title t-display" id="beside-thanks-title" ref={title} tabIndex={-1}>{words.title}</h2>
            <Ornament className="beside-thanks__stroke" name="rule-m" />
            <p className="beside-thanks__text t-body-l">{isMonthly ? words.monthly : words.text}</p>
            <p className="beside-thanks__line t-statement-s">{line}</p>
            <div className="beside-thanks__again">
              <Button onClick={() => close(true)}>{words.again}</Button>
            </div>
          </div>
          <button type="button" className="beside-thanks__close" aria-label={closeLabel} onClick={() => close(false)}>
            <PenIcon name="close" />
          </button>
        </>
      )}
    </dialog>,
    document.body,
  );
}
