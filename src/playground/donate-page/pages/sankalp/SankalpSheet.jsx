import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { STACKED } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';
import { MIN_AMOUNT } from '../../given/giving.js';
import { SankalpLetter } from './SankalpLetter.jsx';
import { SankalpOffer } from './SankalpOffer.jsx';
import { SankalpReceipt } from './SankalpReceipt.jsx';
import { Sentence } from './Sentence.jsx';
import { SankalpThanks } from './SankalpThanks.jsx';
import './sankalp-sheet.css';

/**
 * The letter that follows the sentence, on the site's sheet (forms/sheet). It unfolds out of what was pressed, whose clay becomes its own button.
 * On a laptop all of it is in sight at once. On a phone the sentence comes first, by itself, and Continue leads on to the letter; whoever has chosen
 * an amount already begins there. Over the letter the sentence stands alone then, and a press on a word of it leads back to its choices.
 *   open:  given the way to open it: open.current(event or element, { gift, asking, label })
 *            gift: what it begins with (left out, what is chosen is kept);  asking: the word of the sentence that is open;  label: the pressed button's words
 *   onOpenChange(isOpen)
 */
export function SankalpSheet({ id, words, giving, gift, open, onOpenChange }) {
  const { form, prayer } = words;
  const sheet = useRef(null);
  const pill = useRef(null);
  const field = useRef(null);
  const thanks = useRef(null);
  const isStacked = useMediaQuery(STACKED);
  const [asking, setAsking] = useState('amount');
  // The pressed button's words, which turn into this one's as the sheet opens
  const [from, setFrom] = useState(form.button);
  const [state, setState] = useState('closed');
  const [isThanked, setThanked] = useState(false);
  const isActive = state === 'opening' || state === 'open';
  const isFirst = isStacked && gift.step === 'gift';

  const change = (edit, how) => sheet.current.change(() => flushSync(edit), { steady: !isStacked, ...how });

  open.current = (pressed, { gift: to, asking: word, label = form.button } = {}) => {
    const button = pressed.currentTarget ?? pressed;
    flushSync(() => {
      if (to) gift.start(to);
      setAsking(word ?? 'amount');
      setFrom(label);
      // The amount is there: straight to the letter. (A press on a word is about that word)
      if (!word && gift.amountOn(to ? to.monthly : gift.tab === 'monthly') !== null) gift.next();
      else if (!to) gift.back();
    });
    sheet.current.open({ button, touch: pressed.nativeEvent?.pointerType === 'touch' });
  };

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || isThanked) return;
    // Without an amount it goes no further, wherever one is
    if (gift.amount === null || gift.amount < MIN_AMOUNT) {
      gift.next();
      setAsking('amount');
      field.current.focus();
    } else if (isFirst) change(() => gift.next());
    else gift.submit();
  }

  useEffect(() => {
    if (!gift.isDone || isThanked) return;
    change(() => setThanked(true), { leaving: sheet.current.lines, steady: false }).then((changed) => {
      if (changed && sheet.current?.state === 'open') thanks.current.focus({ preventScroll: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.isDone]);

  // By the button; on a phone at the letter's end, so that the foot stays low
  const note = <p className="sankalp-sheet__note t-meta" data-stay data-rise>{form.note}</p>;

  return createPortal(
    <UnfoldSheet
      id={id}
      labelledBy={`${id}-title`}
      heading={{ id: `${id}-title`, text: form.heading, hidden: true }}
      closeLabel={form.close}
      formId={`${id}-form`}
      wide
      controllerRef={sheet}
      travel={({ button }) => (button.matches('.btn') && pill.current ? [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }] : [])}
      busy={gift.isSending}
      error={gift.isFailed ? form.failure : undefined}
      onSubmit={onSubmit}
      onStateChange={(next) => {
        setState(next);
        onOpenChange(next === 'opening' || next === 'open');
      }}
      onClosed={() => {
        if (gift.isDone) gift.again();
        else gift.close();
        setThanked(false);
      }}
      footer={!isThanked && (
        <div className="sankalp-sheet__foot">
          <div className="sankalp-sheet__button">
            <PanelAction
              ref={pill}
              type="submit"
              form={`${id}-form`}
              busy={gift.isSending}
              sending={form.sending}
              faces={{ from: { label: from }, on: { label: form.continue }, send: { label: form.button } }}
              face={!isActive ? 'from' : isFirst ? 'on' : 'send'}
            />
          </div>
          {!isFirst && <p className="sankalp-sheet__pause t-statement-s" data-stay data-rise>{prayer.pause}</p>}
          {!isStacked && note}
        </div>
      )}
    >
      {isThanked ? (
        <SankalpThanks form={form} gift={gift} titleRef={thanks} onAgain={() => change(() => { gift.again(); setAsking('amount'); setThanked(false); }, { leaving: sheet.current.lines })} />
      ) : (
        <>
          {isStacked && !isFirst ? (
            <div className="sankalp-sheet__said" data-stay data-rise>
              <Sentence
                className="sankalp-sheet__sentence"
                form={form}
                monthly={gift.tab === 'monthly'}
                cause={gift.summary.cause}
                amount={gift.amount}
                months={gift.months}
                onAsk={(what) => change(() => { gift.back(); setAsking(what); })}
              />
            </div>
          ) : <SankalpOffer
            id={`${id}-offer`}
            className="sankalp-sheet__offer"
            form={form}
            giving={giving}
            gift={{ ...gift, changeTab: (tab) => { gift.changeTab(tab); gift.back(); } }}
            asking={asking}
            setAsking={setAsking}
            change={change}
            fieldRef={field}
            isFirst={gift.amount === null || asking !== 'amount'}
          />}
          {!isFirst && (
            <>
              <SankalpLetter id={id} form={form} gift={gift} isNarrow={isStacked} />
              {gift.receipt.isAsked && <SankalpReceipt id={`${id}-receipt`} form={form} gift={gift} isNarrow={isStacked} change={change} bring={(el) => sheet.current?.bring(el)} />}
              {isStacked && note}
            </>
          )}
        </>
      )}
    </UnfoldSheet>,
    document.body,
  );
}
