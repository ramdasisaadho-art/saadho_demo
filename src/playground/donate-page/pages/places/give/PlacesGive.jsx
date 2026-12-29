import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useScrollLock } from '#lib/hooks.js';
import { ms, prefersReducedMotion } from '#lib/motion.js';
import { useGift } from '../../../given/useGift.js';
import { frameOf } from '../flight.js';
import { CAUSES, PHOTOS, slideOf, THANKS } from '../photos.js';
import { GiveAbout } from './GiveAbout.jsx';
import { GiveOffering } from './GiveOffering.jsx';
import { GiveThanks } from './GiveThanks.jsx';
import { StillPhoto } from './StillPhoto.jsx';
import { useAir } from './useAir.js';
import './places-give.css';

// How long the photographs are on their way, in ms: to the offering, to the thanks, back into the page, and from a small place to the large one
const PACE = { open: 900, thanks: 1000, close: 640, cause: 780 };
const FLYING = Object.values(PHOTOS).filter(({ size }) => size);

/** Without what isn't there */
const only = (entries) => Object.fromEntries(entries.filter(([, stand]) => stand?.frame));

/**
 * The giving. The page's words go, and its photographs move aside: the one of what one gives to becomes tall at the window's left edge, the others
 * line up on the paper as what else one can give to. At the thanks they all come together. Closed, they go back to where they were.
 * From further down the page it is the photograph beside the button that begins it; from the phone's bar it grows out of the button.
 *
 * It is a dialog as large as the window. At rest everything in it is plain layout; only while photographs move they are drawn in the air over it
 * (useAir), from the frames they stood in to the frames they will stand in: { [cause]: { photo, frame } }.
 *
 * words: words.form;  pause: words.prayer.pause;  hero: PlacesHero's ref;  onOpenChange(isOpen)
 * ref: { offer(button, event, picture?) }: picture: { photo, frame }: the photograph beside the button; 'hero': those of the first screen
 */
export function PlacesGive({ words, pause, giving, hero, ref, onOpenChange }) {
  const id = useId();
  const gift = useGift(giving);
  const dialog = useRef(null);
  const panel = useRef(null);
  const scroller = useRef(null);
  const title = useRef(null);
  const large = useRef(null);
  const small = useRef({});
  const thanks = useRef({});
  const opener = useRef(null);
  const air = useAir(FLYING);
  const [isOpen, setOpen] = useState(false);
  // What is on the paper: 'gift', 'details' (useGift's steps) or 'done'. It follows the giving, once what was there has gone
  const [view, setView] = useState('gift');
  // The cause whose photograph stands in the large place
  const [stands, setStands] = useState(gift.cause);
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;
  const next = gift.isDone ? 'done' : gift.step;
  const isLeaving = useRef(false);

  useScrollLock(isOpen);

  /** Where the photographs stand now, by cause. */
  function standing() {
    if (view === 'done') return only(gift.causes.map(({ key }) => [key, { photo: THANKS[key], frame: thanks.current[key] && frameOf(thanks.current[key]) }]));
    const is = (key) => (key === gift.cause ? large.current : view === 'gift' && small.current[key]);
    return only(giving.causes.map(({ key }) => [key, { photo: CAUSES[key], frame: is(key) && is(key).isConnected && frameOf(is(key)) }]));
  }

  /** …and where they stand in the page, for as long as this is open. */
  function inPage() {
    const { kind, picture, button } = opener.current;
    if (kind === 'hero') {
      const photographs = hero.current.photographs();
      return only(giving.causes.map(({ key }) => {
        const is = photographs[slideOf(key)];
        return [key, is && { photo: is.photo, frame: frameOf(is.frame) }];
      }));
    }
    if (picture) return { [gift.cause]: { photo: picture.photo, frame: frameOf(picture.frame) } };
    const pill = frameOf(button);
    return { [gift.cause]: { photo: CAUSES[gift.cause], frame: { ...pill, r: pill.h / 2 }, isButton: true } };
  }

  const putAway = (isAway) => {
    const { kind, picture } = opener.current;
    if (kind === 'hero') hero.current.put(isAway);
    else if (picture) picture.frame.style.visibility = isAway ? 'hidden' : '';
  };

  useImperativeHandle(ref, () => ({
    offer(button, e, picture) {
      if (dialog.current.open) return;
      const isHero = picture === 'hero';
      opener.current = { kind: isHero ? 'hero' : 'page', picture: isHero ? undefined : picture, button: e.currentTarget };
      isLeaving.current = false;
      // (shown first, or nothing in it could be measured)
      dialog.current.showModal();
      flushSync(() => {
        gift.start(button.gift);
        setView('gift');
        setOpen(true);
        setComing({ to: 'open' });
      });
      onOpenChange?.(true);
    },
  }));

  // What the photographs are to do once the layout they go to is there
  const [coming, setComing] = useState(null);
  useLayoutEffect(() => {
    if (!coming) return;
    const { to, from } = coming;
    if (to === 'open') {
      setStands(gift.cause);
      const starts = inPage();
      putAway(true);
      scroller.current.scrollTop = 0;
      title.current.focus({ preventScroll: true, focusVisible: false });
      air.cross(starts, standing(), { top: gift.cause, duration: PACE.open });
    } else {
      scroller.current.scrollTop = 0;
      (to === 'done' ? thanks.current.title : title.current)?.focus({ preventScroll: true, focusVisible: false });
      const outOf = Object.values(from).find(({ photo }) => photo === CAUSES[stands]) ?? Object.values(from)[0];
      if (to !== 'details') setStands(gift.cause);
      if (to === 'done' || from.wasDone) air.cross(from, standing(), { top: gift.cause, duration: PACE.thanks, outOf: outOf?.frame });
    }
    setComing(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming]);

  // From step to step, and to the thanks: the words go, then the next come
  useLayoutEffect(() => {
    if (!isOpen || view === next) return undefined;
    let isHere = true;
    const from = standing();
    if (view === 'done') Object.defineProperty(from, 'wasDone', { value: true });
    panel.current.animate({ opacity: [1, 0] }, { duration: ms('--dur-quick'), fill: 'forwards' }).finished.then((gone) => {
      if (!isHere) return;
      flushSync(() => {
        setView(next);
        setComing({ to: next, from });
      });
      gone.cancel();
    }, () => {});
    return () => {
      isHere = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, view, isOpen]);

  // Another cause: its photograph grows out of its small one into the large place, over the one that was there
  useLayoutEffect(() => {
    if (!isOpen || coming || view !== 'gift' || gift.cause === stands) return;
    const { cause } = gift;
    air.over({ photo: CAUSES[cause], from: frameOf(small.current[cause]), to: frameOf(large.current), duration: PACE.cause, then: () => setStands(cause) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.cause, isOpen]);

  async function close() {
    if (isLeaving.current) return;
    isLeaving.current = true;
    if (opener.current.kind === 'hero' && view !== 'done') hero.current.choose(slideOf(gift.cause));
    dialog.current.dataset.leaving = '';
    const from = standing();
    // At the thanks they are at home only if they came from the first screen
    const to = view === 'done' && opener.current.kind !== 'hero' ? {} : inPage();
    await air.cross(from, to, { top: gift.cause, duration: prefersReducedMotion() ? ms('--dur-slow') : PACE.close, curve: '--ease', stays: true });
    putAway(false);
    delete dialog.current.dataset.leaving;
    dialog.current.close();
    air.clear();
    const { button } = opener.current;
    setOpen(false);
    onOpenChange?.(false);
    if (gift.isDone) gift.again();
    else gift.close();
    // (the phone's bar is away while this is open: its button can take the focus only once it is back)
    requestAnimationFrame(() => requestAnimationFrame(() => document.activeElement === document.body && button.focus({ preventScroll: true })));
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || view !== next) return;
    if (view === 'details') gift.submit();
    else if (!gift.next()) panel.current.querySelector(gift.amount === null ? '[data-amount]' : '[data-own]').focus();
  }

  const isDone = view === 'done';
  return (
    <dialog
      ref={dialog}
      className="places-give"
      data-view={view}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="places-give__paper" />
      <div ref={scroller} className="places-give__all no-bar">
        {!isDone && (
          <div ref={large} className="places-give__large" aria-hidden="true">
            {giving.causes.map(({ key }) => (
              <StillPhoto key={key} photo={CAUSES[key]} className={cx('places-give__one', key === stands && 'is-shown')} />
            ))}
          </div>
        )}
        <div ref={panel} className="places-give__panel">
          {isDone && given.current ? (
            <GiveThanks id={`${id}-title`} words={words} given={given.current} causes={giving.causes} places={thanks} onAgain={gift.again} />
          ) : (
            <form key={view} className="places-give__form" onSubmit={onSubmit} noValidate aria-busy={gift.isSending || undefined}>
              <h2 ref={title} className="places-give__title t-title-s" id={`${id}-title`} tabIndex={-1}>{view === 'details' ? words.steps.details : words.heading}</h2>
              {view === 'details' ? <GiveAbout id={id} words={words} pause={pause} gift={gift} /> : <GiveOffering id={id} words={words} gift={gift} smallRef={small} />}
            </form>
          )}
        </div>
      </div>
      <div ref={air.ref} className="places-give__air" aria-hidden="true">
        {FLYING.map((photo) => (
          <figure key={photo.name} ref={air.picture(photo.name)} className="places-give__flies">
            <Photo photo={{ ...photo, alt: '' }} eager={isOpen} />
          </figure>
        ))}
      </div>
      <button type="button" className="places-give__close" aria-label={words.close} onClick={close}>
        <PenIcon name="close" />
      </button>
    </dialog>
  );
}
