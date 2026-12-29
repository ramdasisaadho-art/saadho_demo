import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { STACKED } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { GiveDetails } from './GiveDetails.jsx';
import { GiveGift } from './GiveGift.jsx';
import { GivePhoto } from './GivePhoto.jsx';
import { GiveThanks } from './GiveThanks.jsx';
import './doors-give.css';

const ID = 'doors-form';
// Room for the person's details in two rows (give-details.css), and too little for a high foot
const ROWS = '(min-width: 1100px)';
const LOW = '(max-height: 620px)';
// The foot's corners of a door, which the paper begins with (door-row.css)
const CORNER = 14;

/**
 * The giving: the site's sheet of paper, and on it, from edge to edge, the photograph of what one gives to. Opened from the first screen the sheet comes
 * out of the open door itself, whose photograph goes along; on a laptop it stands beside the form, on a phone across its top, in two steps. When one has given
 * the paper goes, the photograph opens over all of the sheet, and the thanks stand on it.
 *
 * gift:  useGift's;  form: words.form;  sanskrit: the line beside the title;  pause: over the last button
 * ref:   { give(button, element, isTouch, door) }: what a button of the page says, the button itself, and the door it comes out of, if it is one of a door
 */
export function DoorsGive({ ref, gift, form, sanskrit, pause, onOpen }) {
  const isStacked = useMediaQuery(STACKED);
  const isInRows = useMediaQuery(ROWS);
  const isLow = useMediaQuery(LOW);
  const sheet = useRef(null);
  const photo = useRef(null);
  const title = useRef(null);
  const giftPart = useRef(null);
  const door = useRef(null);
  const [state, setState] = useState('closed');
  // The thanks stand there: a moment after it is given, once the form has gone
  const [isThanked, setThanked] = useState(false);
  const isLast = !isStacked || gift.step === 'details';
  const isBusy = gift.isSending || (gift.isDone && !isThanked);

  useImperativeHandle(ref, () => ({
    give(button, element, isTouch, from) {
      door.current = from ?? null;
      flushSync(() => gift.start(button.gift));
      sheet.current.open({ button: element, touch: isTouch, ...(from && { from, corner: CORNER }) });
    },
  }));

  /** Something on the sheet gives way to something else */
  const turn = (edit) => sheet.current.change(() => {
    flushSync(edit);
    sheet.current.scroll.scrollTop = 0;
  }, { leaving: sheet.current.lines.filter((el) => !el.matches('[data-stay]')) });

  useEffect(() => {
    if (!gift.isDone || isThanked) return;
    turn(() => setThanked(true)).then((changed) => changed && title.current?.focus({ preventScroll: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.isDone]);

  function onSubmit(e) {
    e.preventDefault();
    if (isBusy || isThanked) return;
    if (isLast) return gift.submit();
    // (next() says what is missing, and stays)
    if (gift.amount && gift.amount > 0) turn(gift.next).then(() => sheet.current?.scroll.querySelector('[data-step]')?.focus({ preventScroll: true }));
    else if (!gift.next()) giftPart.current.querySelector('[data-first]').focus({ preventScroll: true });
  }

  function onClosed() {
    setThanked(false);
    if (isThanked) gift.again();
    else gift.close();
  }

  /** The photograph goes along from the door to the sheet, and back: its frame, and the picture in it */
  function travel() {
    const from = door.current?.querySelector('.doors-row__frame');
    const { frame, picture } = photo.current;
    if (!from) return [];
    return [
      { el: () => frame, from: () => rectOf(door.current), as: 'widen' },
      {
        el: () => picture(),
        // (inside the frame, which moves by itself)
        from: () => {
          const [a, b, rest] = [rectOf(from.querySelector('.doors-photo')), rectOf(door.current), rectOf(frame)];
          return { ...a, x: a.x - b.x + rest.x, y: a.y - b.y + rest.y };
        },
        as: 'widen',
      },
    ];
  }

  function onStateChange(next) {
    setState(next);
    onOpen?.(next === 'opening' || next === 'open');
  }

  return createPortal(
    <UnfoldSheet
      id={ID}
      labelledBy={isThanked ? `${ID}-thanks` : `${ID}-title`}
      heading={{
        id: `${ID}-title`,
        hidden: isThanked,
        text: isStacked && isLast ? form.steps.details : (
          <span className="doors-give__title">
            {form.heading} <span className="doors-give__sanskrit" lang="sa" aria-hidden="true">{sanskrit}</span>
          </span>
        ),
      }}
      closeLabel={form.close}
      formId={`${ID}-fields`}
      wide
      ground={
        <GivePhoto
          ref={photo}
          gift={gift}
          form={form}
          step={isStacked ? gift.step : 'all'}
          isShut={state === 'closed' || state === 'closing'}
          door={door.current?.querySelector('.doors-row__name--wide').textContent}
          isWhole={isThanked}
          onBack={() => turn(gift.back)}
          onChange={(edit) => sheet.current.change(() => flushSync(edit), { pace: 'nudge' })}
        />
      }
      travel={travel}
      controllerRef={sheet}
      busy={isBusy}
      error={gift.isFailed ? form.failure : undefined}
      onStateChange={onStateChange}
      onClosed={onClosed}
      onSubmit={onSubmit}
      footer={isThanked ? null : (
        <div className={cx('doors-give__foot', isLast && 'doors-give__foot--last')} data-rise>
          {isLast && <p className="doors-give__pause t-highlight">{pause}</p>}
          {!isStacked && !isLow && <p className="doors-give__note t-body-s">{form.note}</p>}
          <PanelAction
            type="submit"
            form={`${ID}-fields`}
            faces={{ next: { label: form.continue }, send: { label: form.button } }}
            face={isLast ? 'send' : 'next'}
            busy={isBusy}
            sending={form.sending}
          />
        </div>
      )}
    >
      {isThanked ? (
        <GiveThanks id={`${ID}-thanks`} gift={gift} form={form} titleRef={title} isStacked={isStacked} sheet={sheet} onAgain={() => turn(() => { setThanked(false); gift.again(); }).then(() => sheet.current?.focusFirst(false))} />
      ) : (
        <>
          {(!isStacked || gift.step === 'gift') && <GiveGift ref={giftPart} gift={gift} form={form} />}
          {isLast && <GiveDetails id={ID} gift={gift} form={form} isWide={isInRows} bring={(el) => sheet.current?.bring(el)} />}
          {(isStacked || isLow) && isLast && <p className="doors-give__note doors-give__note--end t-body-s" data-rise>{form.note}</p>}
        </>
      )}
    </UnfoldSheet>,
    document.body,
  );
}
