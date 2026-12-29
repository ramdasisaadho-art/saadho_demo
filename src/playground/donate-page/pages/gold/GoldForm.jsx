import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { cx } from '#lib/cx.js';
import { useGift } from '../../given/useGift.js';
import { giftLine } from './giftLine.js';
import { GoldAbout } from './GoldAbout.jsx';
import { GoldOffering } from './GoldOffering.jsx';
import { GoldStage } from './GoldStage.jsx';
import './gold-form.css';

const ID = 'dana-gold-form';
const FORM = `${ID}-fields`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;

/** Whether what the sheet will lie over is dark: the first part of the page, or the fires. */
const isNight = () => Boolean(document.elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.4)?.closest('[data-nav="dark"]'));

/**
 * The giving, on the site's sheet of paper (forms/sheet), which opens out of the pressed button. The hand lies beside it, or over it on a phone,
 * and is still. Once it is given, the paper becomes the photograph's foot: the light, the flowers, and the thanks in cream.
 *
 * pause: "Before you give, pause for a moment.", over the last button
 * ref: { offer(button, event) }: opens it with what the button of the page's words says (`gift`)
 * onActiveChange(pressed): the button it was opened from, as long as it is open; then null
 */
export function GoldForm({ words, pause, giving, ref, onActiveChange }) {
  const gift = useGift(giving);
  const sheet = useRef(null);
  const body = useRef(null);
  const pill = useRef(null);
  const doneTitle = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null) };
  // What it was opened from: { label, hasArrow, pressed, isDark }
  const [from, setFrom] = useState({});
  // What is on the sheet: 'gift', 'details' (useGift's steps) or 'done'. It follows the giving, once what was there has gone
  const [view, setView] = useState('gift');
  const next = gift.isDone ? 'done' : gift.step;
  const isDone = view === 'done';
  // What was given, for as long as the thanks are seen
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  useImperativeHandle(ref, () => ({
    offer(button, e) {
      const pressed = e.currentTarget;
      flushSync(() => {
        setFrom({ label: button.label, hasArrow: Boolean(pressed.querySelector('svg')), pressed, isDark: isNight() });
        gift.start(button.gift);
      });
      sheet.current.open({ button: pressed, touch: e.nativeEvent.pointerType === 'touch' });
    },
  }));

  /** Changes what is on the sheet, which glides to fit. leaving: what goes first, by light. */
  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

  useLayoutEffect(() => {
    if (view === next) return;
    const { current: paper } = sheet;
    if (paper.state !== 'open') {
      setView(next);
      return;
    }
    // From step to step the title, the button and the photograph stay; to the thanks and back only what is the sheet's own
    const keepsAll = next !== 'done' && view !== 'done';
    const leaving = paper.lines.filter((el) => (keepsAll ? body.current.contains(el) || el.matches('.dana-gold-form__small') : !el.matches('.hp__close')));
    turn(() => {
      setView(next);
      paper.scroll.scrollTop = 0;
    }, leaving).then((hasTurned) => {
      if (!hasTurned || paper.state !== 'open') return;
      // A finger's keyboard doesn't come up unasked
      const name = next === 'details' && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
      (name || (next === 'done' ? doneTitle.current : body.current)).focus({ preventScroll: true, ...(!name && { focusVisible: false }) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || view !== next) return;
    if (view === 'details') gift.submit();
    else if (!gift.next()) body.current.querySelector(gift.amount === null ? '[data-amount]' : '[data-own]').focus();
  }

  return (
    <div className={cx(from.isDark && 'dana-gold-form-at-night')}>
      <UnfoldSheet
        id={ID}
        labelledBy={isDone ? DONE : TITLE}
        heading={{ id: TITLE, text: view === 'details' ? words.steps.details : words.heading, hidden: isDone }}
        closeLabel={words.close}
        formId={FORM}
        wide
        // The thanks are all photograph: folding back, no paper shows at its edges
        paper={!isDone}
        ground={<GoldStage isDone={isDone} />}
        controllerRef={sheet}
        travel={({ button }) => [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }]}
        swapWords={() => ({ from: faces.opener.current, to: faces[view === 'details' ? 'send' : 'next'].current })}
        onStateChange={(to) => onActiveChange(to === 'opening' || to === 'open' ? from.pressed : null)}
        onClosed={() => (gift.isDone ? gift.again() : gift.close())}
        busy={gift.isSending}
        onSubmit={onSubmit}
        footer={
          !isDone && (
            <div className="dana-gold-form__foot">
              {view === 'details' && <p className="dana-gold-form__pause dana-gold-form__small t-statement-s" data-rise>{pause}</p>}
              {gift.isFailed && <p className="dana-gold-form__failure t-meta" role="alert">{words.failure}</p>}
              <PanelAction
                ref={pill}
                type="submit"
                form={FORM}
                face={view === 'details' ? 'send' : 'next'}
                busy={gift.isSending}
                sending={words.sending}
                faces={{
                  opener: { label: from.label, icon: from.hasArrow && <ArrowIcon />, ref: faces.opener },
                  next: { label: words.continue, icon: <ArrowIcon />, ref: faces.next },
                  send: { label: words.button, icon: <ArrowIcon />, ref: faces.send },
                }}
                data-rise
              />
              {view === 'gift' && <p className="dana-gold-form__note dana-gold-form__small t-meta" data-rise>{words.note}</p>}
            </div>
          )
        }
      >
        <div ref={body} className={cx('dana-gold-form__body', isDone && 'dana-gold-form__body--done')} tabIndex={-1} role="group" aria-label={isDone ? undefined : words.steps[view]}>
          {view === 'gift' && <GoldOffering id={ID} words={words} gift={gift} turn={turn} />}
          {view === 'details' && <GoldAbout id={ID} words={words} gift={gift} turn={turn} sheet={sheet} />}
          {isDone && given.current && (
            <div className="dana-gold-thanks">
              <h2 className="dana-gold-thanks__title t-title-s" id={DONE} ref={doneTitle} tabIndex={-1} data-rise>{words.done.title}</h2>
              <p className="dana-gold-thanks__text t-body" data-rise>{given.current.monthly ? words.done.monthly : words.done.text}</p>
              <p className="dana-gold-thanks__given t-statement-s" data-rise>{giftLine(given.current, words)}</p>
              <Button variant="text" onClick={gift.again} data-rise>{words.done.again}</Button>
            </div>
          )}
        </div>
      </UnfoldSheet>
    </div>
  );
}
