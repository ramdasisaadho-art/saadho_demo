import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { holdPage } from '#lib/holdPage.js';
import { isByKeys } from '#lib/links.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { fly } from './fly.js';
import { OpenGiving } from './OpenGiving.jsx';
import { OpenStory } from './OpenStory.jsx';
import { OpenThanks } from './OpenThanks.jsx';
import { useBackCloses } from './useBackCloses.js';
import './open-layer.css';

const TITLE = 'dana-open-layer-title';

/**
 * What opens: one sheet of paper from top to end. At its top the photograph one pressed and its words, under them the giving, whole, with no steps.
 * Out of a button that gives there is only the giving. It lies over the page, which stands still under it.
 *
 * gift: useGift;  words: words.form;  pause: words.prayer.pause;  hint: words.hero.hint
 * ref: { open({ pages?, at?, places?, from }) }
 *   pages   what one can turn between in it: [{ key, name, photo, gift, body }]; without them it is the giving alone
 *   at      which of them, by key;  places: a ref to their photographs on the page, by key: it goes back into that of the one in sight
 *   from    without places: the button pressed
 *   toGiving()  leads down to the giving, in the open layer
 * onActiveChange(pressed): what it grew out of, as long as it is open; then null
 */
export function OpenLayer({ gift, words, pause, hint, ref, onActiveChange }) {
  const dialog = useRef(null);
  const card = useRef(null);
  const air = useRef(null);
  const flight = useRef(null);
  const scroller = useRef(null);
  const giving = useRef(null);
  // { pages, places, from }, as long as it is open
  const [shown, setShown] = useState(null);
  const [at, setAt] = useState(0);
  // 'closed' | 'opening' | 'open' | 'closing'
  const state = useRef('closed');
  const going = useRef(null);
  const letGo = useRef(null);
  const byKeys = useRef(false);

  const page = shown?.pages[at];
  const placeNow = () => (page ? shown.places.current[page.key] : shown.from);
  const parts = () => [...card.current.querySelectorAll('[data-comes]')];
  const things = () => ({ card: card.current, air: air.current, flight: flight.current });
  const shot = () => card.current.querySelector('[data-shot] img');
  const title = () => card.current.querySelector(`#${TITLE}`);

  /** The place on the page is empty whose photograph is up here; null: none is. */
  function leaves(place) {
    document.querySelectorAll('[data-photo][data-away]').forEach((one) => one !== place && one.removeAttribute('data-away'));
    place?.setAttribute('data-away', '');
  }

  function closed() {
    const place = placeNow();
    state.current = 'closed';
    dialog.current.close();
    letGo.current?.();
    letGo.current = null;
    leaves(null);
    place?.focus({ preventScroll: true, focusVisible: byKeys.current });
    if (gift.isDone) gift.again();
    else gift.close();
    setShown(null);
    onActiveChange?.(null);
  }

  const { opened, leave } = useBackCloses(() => {
    if (state.current === 'opening') {
      state.current = 'closing';
      going.current.turn();
      return;
    }
    if (state.current !== 'open') return;
    state.current = 'closing';
    goes(false, closed);
  });

  /** It grows, or goes back; then what follows. */
  function goes(opens, then) {
    const place = placeNow();
    const way = fly(things(), { place, shot: shot(), title: title(), parts: parts(), opens });
    if (shot()) leaves(place);
    going.current = way;
    way.finished.then((over) => {
      if (going.current !== way) return;
      // Turned round in the midst of it, it is closed at its end
      if (state.current === 'closing') {
        closed();
        over();
      } else {
        over();
        then?.();
      }
    });
  }

  // It is drawn: now it grows
  useLayoutEffect(() => {
    if (!shown || state.current !== 'closed') return;
    state.current = 'opening';
    dialog.current.showModal();
    letGo.current = holdPage();
    // The row of photographs stands at the one that was pressed
    const frame = shot()?.parentElement;
    if (frame) frame.parentElement.scrollLeft = frame.offsetLeft;
    (title() ?? scroller.current).focus({ preventScroll: true, focusVisible: false });
    opened();
    goes(true, () => (state.current = 'open'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  const toGiving = () => {
    scroller.current.scrollTo({ top: giving.current.offsetTop, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    giving.current.focus({ preventScroll: true, focusVisible: false });
  };

  useImperativeHandle(ref, () => ({
    open({ pages = [], at: key, places, from }) {
      if (state.current !== 'closed') return;
      const index = Math.max(0, pages.findIndex((one) => one.key === key));
      if (pages.length) gift.start(pages[index].gift);
      flushSync(() => setAt(index));
      setShown({ pages, places, from });
      onActiveChange?.(from ?? places.current[key]);
    },
    toGiving,
  }));

  /** Another photograph is in front: the giving is for what it shows. */
  const turnTo = (index) => {
    if (index === at || !shown || !shown.pages[index]) return;
    setAt(index);
    leaves(shown.places.current[shown.pages[index].key]);
    gift.start(shown.pages[index].gift);
  };

  const go = (e) => {
    byKeys.current = e.type === 'keydown' || isByKeys(e);
    leave();
  };

  return (
    <dialog
      ref={dialog}
      className="dana-open-layer"
      aria-labelledby={TITLE}
      onCancel={(e) => {
        // (only its own: a list in the form has one too)
        if (e.target !== dialog.current) return;
        e.preventDefault();
        leave();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        go(e);
      }}
    >
      {shown && (
        <>
          <div ref={air} className="dana-open-layer__air" onClick={go} />
          <div ref={card} className="dana-open-layer__card">
            <div ref={flight} className="dana-open-layer__flight" aria-hidden="true" />
            <div ref={scroller} className="dana-open-layer__scroll no-bar" tabIndex={-1} inert={gift.isDone}>
              {shown.pages.length > 0 && <OpenStory pages={shown.pages} at={at} onTurn={turnTo} hint={hint} titleId={TITLE} />}
              <OpenGiving ref={giving} id="dana-open-giving" gift={gift} words={words} pause={pause} titleId={shown.pages.length ? undefined : TITLE} />
            </div>
            <OpenThanks gift={gift} words={words} />
            <button type="button" className="dana-open-layer__close" aria-label={words.close} onClick={go} data-comes="">
              <PenIcon name="close" />
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
