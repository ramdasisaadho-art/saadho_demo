import { useEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { STACKED } from '#lib/breakpoints.js';
import { useEscape } from '#lib/hooks.js';
import { afterTransitions, drawn, onceDone, px } from '#lib/motion.js';
import { LineAbout } from './LineAbout.jsx';
import { LineBar } from './LineBar.jsx';
import { LineButton } from './LineButton.jsx';
import { LineThanks } from './LineThanks.jsx';
import './line-offer.css';

/** All of the panel, and the line under it, in sight. */
function bring(card, panel) {
  const over = panel.getBoundingClientRect().top - px('--nav-h') - 8;
  const under = card.getBoundingClientRect().bottom + 16 - window.innerHeight;
  const by = under > 0 ? under : Math.min(0, over);
  if (by) window.scrollBy({ top: by });
}

/**
 * The whole offering in one line on a photograph. Pressed, "About you" rises out of its upper edge, just as wide, and the line stays as its foot; given,
 * it goes back, and the line says the thanks. On a phone the line itself grows into the site's sheet (onSheet), and says the thanks once that is back.
 * gift: useGift;  words: words.form;  pause: words.prayer.pause
 * labels, label: the button's (LineButton);  isOpen, onOpenChange: the page's, for the photograph behind it changes with it
 * onSheet({ button, from, corner, asksOwn }): on a phone;  buttonRef: to the button
 */
export function LineOffer({ id, gift, words, pause, labels, label, isOpen, onOpenChange, onSheet, onCause, onTab, buttonRef }) {
  const card = useRef(null);
  const panel = useRef(null);
  const title = useRef(null);
  const { isDone } = gift;
  const isUp = isOpen && !isDone;
  // It is there from the press until it has gone back
  const [isThere, setThere] = useState(false);
  if (isUp && !isThere) setThere(true);
  // An amount of one's own is asked for, though one of the four may be chosen
  const [asksOwn, setAsksOwn] = useState(false);
  const opener = useRef(null);
  const given = useRef(null);
  if (isDone) given.current = gift.summary;

  useEffect(() => {
    if (isUp || !isThere) return undefined;
    return onceDone(afterTransitions(panel.current), () => {
      setThere(false);
      setAsksOwn(false);
    });
  }, [isUp, isThere]);

  useEffect(() => {
    if (!isUp) return;
    bring(card.current, panel.current);
    // (no keyboard comes up unasked on a screen for fingers)
    const first = matchMedia('(pointer: fine)').matches && [...panel.current.querySelectorAll('[data-first]')].find((el) => !el.closest('[inert]'));
    (first || panel.current).focus({ preventScroll: true, ...(!first && { focusVisible: false }) });
  }, [isUp]);

  useEffect(() => {
    if (!isDone) return undefined;
    onOpenChange(false);
    // (on a phone the sheet over the page is gone by then)
    const frame = requestAnimationFrame(() => title.current.focus({ preventScroll: true, focusVisible: false }));
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDone]);

  function close() {
    gift.close();
    onOpenChange(false);
    (opener.current ?? buttonRef.current).focus({ preventScroll: true });
  }
  useEscape(isUp, close);

  function open(pressed, own = false) {
    opener.current = pressed;
    if (matchMedia(STACKED).matches) {
      onSheet({ button: pressed, from: card.current, corner: 16, asksOwn: own });
      return;
    }
    setAsksOwn(own);
    onOpenChange(true);
  }

  function onOwn(pressed) {
    if (!isUp) {
      open(pressed, true);
      return;
    }
    setAsksOwn(true);
    drawn().then(() => panel.current?.querySelector('[data-own]')?.focus());
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || isDone) return;
    if (isUp) gift.submit();
    else open(buttonRef.current);
  }

  function again() {
    gift.again();
    requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true, focusVisible: false }));
  }

  return (
    <form className="line-offer" onSubmit={onSubmit} noValidate aria-label={words.heading} aria-busy={gift.isSending || undefined} data-up={isUp || undefined}>
      {isThere && (
        <div ref={panel} className="line-offer__panel" data-open={isUp || undefined} inert={!isUp || gift.isSending} tabIndex={-1} role="group" aria-label={words.steps.details}>
          <div className="line-offer__scroll no-bar">
            <LineAbout id={id} words={words} gift={gift} pause={pause} asksOwn={asksOwn} />
          </div>
          <button type="button" className="line-offer__close" aria-label={words.close} onClick={close}>
            <PenIcon name="close" />
          </button>
        </div>
      )}
      <div ref={card} className="line-offer__card">
        <div className="line-offer__line" data-gone={isDone || undefined} inert={isDone || gift.isSending}>
          <LineBar gift={gift} words={words} onCause={onCause} onTab={onTab} onOwn={onOwn}>
            <LineButton ref={buttonRef} all={[...labels, words.button]} label={isUp ? words.button : label} busy={gift.isSending} sending={words.sending} aria-expanded={isUp} />
          </LineBar>
        </div>
        <div className="line-offer__thanks" data-gone={!isDone || undefined} inert={!isDone}>
          {given.current && <LineThanks given={given.current} words={words} onAgain={again} titleRef={title} />}
        </div>
      </div>
    </form>
  );
}
