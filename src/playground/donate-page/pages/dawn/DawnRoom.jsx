import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useScrollLock } from '#lib/hooks.js';
import { afterTransitions, ms, onceDone } from '#lib/motion.js';
import { originOf, rippleGeometry } from '#nav/menu/ripple.js';
import { DawnDetails } from './DawnDetails.jsx';
import { DawnGift } from './DawnGift.jsx';
import { DawnThanks } from './DawnThanks.jsx';
import { useSeenRoom } from './useSeenRoom.js';
import './dawn-room.css';

const VIEWS = { gift: DawnGift, details: DawnDetails, done: DawnThanks };

/**
 * The room of light in which one gives. From the button that was pressed a round light widens over the whole screen, as the phone's menu does, and what is asked
 * comes up in it; closed, the light drains back into the button. Its two steps and the thanks (VIEWS) change by light.
 *
 * words: words.form;  verse: over all of it;  gift: useGift(…)
 * opener: the button it came out of, which has the focus again at the end
 * isLeaving, onLeave, onGone: the page says that it closes (Esc, the cross, a press beside it all ask for that), and is told once the light is back
 * It moves only a small round of light, scaled, and opacities: nothing of the size of the screen is painted again on the way.
 * Reduced motion: the whole of it comes and goes by its light.
 */
export function DawnRoom({ words, verse, gift, opener, isLeaving, onLeave, onGone }) {
  const dialog = useRef(null);
  const place = useRef(null);
  const titleId = useId();
  useScrollLock(true);
  useSeenRoom(dialog);

  useLayoutEffect(() => {
    const el = dialog.current;
    const { o, R } = rippleGeometry(originOf(opener));
    el.style.setProperty('--dawn-x', `${o.x}px`);
    el.style.setProperty('--dawn-y', `${o.y}px`);
    el.style.setProperty('--dawn-reach', R);
    el.showModal();
    place.current.focus({ preventScroll: true });
    // Drawn once as it is before the light, which then has somewhere to come from
    el.getBoundingClientRect();
    el.dataset.lit = '';
    return () => {
      el.close();
      opener?.focus({ preventScroll: true });
    };
  }, [opener]);

  useEffect(() => {
    if (!isLeaving) return undefined;
    delete dialog.current.dataset.lit;
    return onceDone(afterTransitions(dialog.current), onGone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLeaving]);

  // What is on show goes before the next comes. Until it has gone it is drawn as it was
  const view = gift.isDone ? 'done' : gift.step;
  const [shown, setShown] = useState(view);
  const drawn = useRef(null);
  const View = VIEWS[shown];
  if (view === shown) drawn.current = <View words={words} verse={verse} gift={gift} titleId={titleId} />;
  const isFirst = useRef(true);
  useEffect(() => {
    if (view === shown) return undefined;
    isFirst.current = false;
    return onceDone(place.current.animate({ opacity: [1, 0] }, { duration: ms('--dur-go'), fill: 'forwards' }).finished, () => setShown(view));
  }, [view, shown]);
  useLayoutEffect(() => {
    if (isFirst.current) return;
    place.current.getAnimations().forEach((animation) => animation.cancel());
    place.current.focus({ preventScroll: true });
  }, [shown]);

  // A press beside what is asked; not one that began in it (words being marked)
  const downOn = useRef(null);
  const isBeside = (el) => el === place.current || el.hasAttribute('data-beside');

  return (
    <dialog
      ref={dialog}
      className="dawn-room"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onLeave();
      }}
      onPointerDown={(e) => (downOn.current = e.target)}
      onClick={(e) => e.target === downOn.current && isBeside(e.target) && onLeave()}
    >
      <span className="dawn-room__sun" />
      <span className="dawn-room__ground" />
      <div ref={place} className="dawn-room__place" tabIndex={-1} data-first={isFirst.current || undefined}>
        <div key={shown} className="dawn-room__view" data-beside>{drawn.current}</div>
      </div>
      <button type="button" className="dawn-room__close" aria-label={words.close} onClick={onLeave}><PenIcon name="close" /></button>
    </dialog>
  );
}
