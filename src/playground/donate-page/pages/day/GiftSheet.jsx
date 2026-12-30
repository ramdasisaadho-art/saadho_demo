import { memo, useId, useRef } from 'react';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { rupees } from '../../given/giving.js';
import { GiftChoice } from './GiftChoice.jsx';
import { ReceiptFields } from './ReceiptFields.jsx';
import { useGrows } from './useGrows.js';
import './gift-sheet.css';

/**
 * The sheet one gives on, in two steps that stand in one place: what for and how much; then who gives, with the gift folded to a line over it.
 * Once it is given nothing changes on it any more, though the gift forgets what is private: it goes as it was sent.
 * gift: useGift's;  ref: the sheet's title, which has the focus when one is brought here;  toHead(): brings the sheet's head into sight
 */
export const GiftSheet = memo(function GiftSheet({ ref, gift, words, note, toHead }) {
  const id = useId();
  const person = useRef(null);
  const isFirst = gift.step === 'gift';
  const { receipt } = gift;
  const sheet = useGrows(`${gift.step} ${gift.tab} ${receipt.isAsked} ${receipt.needsDetails}`);
  // The new step is there before it is gone to
  const goTo = (act, head) => {
    if (act() === false) return;
    requestAnimationFrame(() => {
      head.current?.focus({ preventScroll: true });
      toHead();
    });
  };
  const send = (e) => {
    e.preventDefault();
    if (isFirst) goTo(gift.next, person);
    else gift.submit();
  };
  return (
    <form className="day-sheet" noValidate onSubmit={send} ref={sheet} aria-labelledby={`${id}-title`}>
      {isFirst ? (
        <div className="day-sheet__step arrive" key="gift">
          <h3 className="day-sheet__title t-title-s" id={`${id}-title`} ref={ref} tabIndex={-1}>{words.heading}</h3>
          <GiftChoice id={id} gift={gift} words={words} />
          <div className="day-sheet__on">
            <PanelAction type="submit" face="go" faces={{ go: { label: words.continue, icon: <ArrowIcon /> } }} />
            <p className="t-body-s">{note}</p>
          </div>
        </div>
      ) : (
        <div className="day-sheet__step arrive" key="details">
          <AnsweredLine edit={words.edit} onClick={() => goTo(gift.back, ref)} disabled={gift.isSending}>
            <span className="day-sheet__gift t-highlight">{sentenceOf(gift.summary, words)}</span>
          </AnsweredLine>
          <h3 className="day-sheet__title t-title-s" id={`${id}-title`} ref={person} tabIndex={-1}>{words.steps.details}</h3>
          <PersonFields id={id} content={words.person} {...gift.details} />
          {receipt.isAsked && <ReceiptFields id={id} receipt={receipt} errors={gift.errors} words={words.receipt} />}
          <div className="day-sheet__on">
            <PanelAction type="submit" busy={gift.isSending} sending={words.sending} face="give" faces={{ give: { label: words.button, icon: <ArrowIcon /> } }} />
            {gift.isFailed && <p className="day-sheet__fault t-body-s" role="alert">{words.failure}</p>}
            <p className="t-body-s">{words.note}</p>
          </div>
        </div>
      )}
    </form>
  );
}, (was, { gift }) => gift.isDone);

/** "I offer ₹2,500 for Annadanam." */
function sentenceOf({ cause, amount, monthly, months }, { sentence, duration }) {
  return sentence[monthly ? 'monthly' : 'once']
    .replace('{amount}', rupees(amount))
    .replace('{cause}', cause.within)
    .replace('{duration}', duration.options[months]);
}
