import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { WarmAbout } from '../warm/WarmAbout.jsx';
import { GROUPS } from './cuts.js';
import { giveMoves } from './giveMoves.js';
import { NearFigures } from './NearFigures.jsx';
import { NearGroup } from './NearGroup.jsx';
import { NearOffering } from './NearOffering.jsx';
import { WORLDS } from './photos.js';
import './near-give.css';

const ID = 'near-give';

/**
 * The giving: a sheet of paper over the page, all of it on one sheet, and behind its upper edge (on a laptop beside it) the people one gives to, who came along from the page.
 * How it moves is giveMoves.js. The amount stands at the foot with the button, always in sight.
 * people: a ref to the page's pictures of them, by cause
 * ref: { offer(button, event) }: opens it with what the button of the page's words says (`gift`)
 */
export function NearGive({ words, giving, people, ref, onOpenChange }) {
  const gift = useGift(giving);
  const dialog = useRef(null);
  const amounts = useRef(null);
  const opener = useRef(null);
  const heading = useRef(null);
  const thanks = useRef(null);
  const moves = useRef(null);
  // What is on show now: the cause, and whether it is given. It follows useGift as long as the dialog is open
  const shown = useRef({ cause: null, isDone: false });
  const [isOpen, setOpen] = useState(false);
  const isClosing = useRef(false);
  const { cause, isDone } = gift;
  const { summary } = gift;

  useEffect(() => {
    moves.current = giveMoves(dialog.current, GROUPS, (key) => people.current[key]);
    return () => moves.current.end();
  }, [people]);

  useImperativeHandle(ref, () => ({
    offer(button, e) {
      if (dialog.current.open) return;
      opener.current = e?.currentTarget ?? document.activeElement;
      shown.current = { cause: button.gift.cause, isDone: false };
      flushSync(() => {
        gift.start(button.gift);
        setOpen(true);
      });
      onOpenChange?.(true);
      moves.current.open(button.gift.cause);
      heading.current.focus({ preventScroll: true, focusVisible: false });
    },
  }));

  useLayoutEffect(() => {
    if (!isOpen || isClosing.current) return;
    const was = shown.current;
    shown.current = { cause, isDone };
    if (isDone && !was.isDone) {
      moves.current.thank(cause);
      thanks.current.focus({ preventScroll: true, focusVisible: false });
    } else if (!isDone && was.isDone) {
      moves.current.again(cause);
      heading.current.focus({ preventScroll: true, focusVisible: false });
    } else if (cause !== was.cause) moves.current.turn(was.cause, cause);
  }, [isOpen, cause, isDone]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const fit = () => moves.current.fit(shown.current.cause, shown.current.isDone);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [isOpen]);

  async function close() {
    if (isClosing.current || !dialog.current.open) return;
    isClosing.current = true;
    onOpenChange?.(false);
    await moves.current.close(cause, isDone);
    opener.current?.focus?.({ preventScroll: true, focusVisible: false });
    flushSync(() => {
      setOpen(false);
      if (isDone) gift.again();
      else gift.close();
    });
    isClosing.current = false;
  }

  async function onSubmit(e) {
    e.preventDefault();
    // useGift takes one to what is missing, but for the amount: that is up here
    const isAmount = !gift.amount;
    if (!(await gift.submit()) && isAmount) amounts.current.querySelector('button').focus();
  }

  const line = [summary.cause.name, summary.monthly && words.amount.monthly].filter(Boolean).join(', ');
  return (
    <dialog
      ref={dialog}
      id={ID}
      className="near-give"
      aria-labelledby={isDone ? `${ID}-done` : `${ID}-title`}
      data-view={isDone ? 'done' : 'form'}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="near-give__ground" />
      <div className="near-give__scroll no-bar">
        <div className="near-give__stage">
          <div className="near-give__people">
            {giving.causes.map(({ key }) => (
              <div key={key} className="near-give__place" data-key={key} style={{ aspectRatio: (((GROUPS[key].box[2] - GROUPS[key].box[0]) * GROUPS[key].ratio) / (GROUPS[key].box[3] - GROUPS[key].box[1])).toFixed(4) }} />
            ))}
            {giving.causes.map(({ key }) => <NearGroup key={key} cause={key} cut={GROUPS[key]} world={WORLDS[key]} />)}
          </div>
          <div className="near-give__sheet" inert={isDone}>
            <div className="near-give__head">
              <h2 className="near-give__title t-heading" id={`${ID}-title`} ref={heading} tabIndex={-1}>{words.heading}</h2>
              <button type="button" className="near-give__close" aria-label={words.close} onClick={close}><PenIcon name="close" /></button>
            </div>
            <form id={`${ID}-form`} className="near-give__form" onSubmit={onSubmit} noValidate aria-busy={gift.isSending || undefined} inert={gift.isSending}>
              <NearOffering id={ID} words={words} gift={gift} amounts={amounts} />
              <WarmAbout id={ID} words={words} gift={gift} turn={async (edit) => flushSync(edit)} />
              <p className="near-give__note t-meta">{words.note}</p>
            </form>
            <div className="near-give__foot">
              {gift.isFailed && <p className="near-give__failure t-meta" role="alert">{words.failure}</p>}
              <p className="near-give__sum" aria-live="polite">
                <NearFigures className="near-give__figures t-title-s" text={gift.amount ? rupees(gift.amount) : ''} />
                <span className="near-give__for t-meta">{summary.monthly && gift.amount ? words.amount.monthly : summary.cause.name}</span>
              </p>
              <Button type="submit" form={`${ID}-form`} iconAfter={<ArrowIcon />} aria-disabled={gift.isSending || undefined}>{gift.isSending ? words.sending : words.button}</Button>
            </div>
          </div>
        </div>
      </div>
      <div className="near-give__thanks" data-key={cause} inert={!isDone}>
        <h2 className="near-give__received t-title-s" id={`${ID}-done`} ref={thanks} tabIndex={-1} data-comes>{words.done.title}</h2>
        <p className="near-give__may t-body" data-comes>{summary.monthly ? words.done.monthly : words.done.text}</p>
        <p className="near-give__given t-statement-s" data-comes>{[gift.amount && rupees(gift.amount), line].filter(Boolean).join(' · ')}</p>
        <Button className="near-give__again" variant="text" data-comes onClick={gift.again}>{words.done.again}</Button>
      </div>
      <button type="button" className="near-give__close near-give__close--done" data-comes aria-label={words.close} onClick={close} inert={!isDone}><PenIcon name="close" /></button>
    </dialog>
  );
}
