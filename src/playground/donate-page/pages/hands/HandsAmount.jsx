import { useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import { WarmPick } from '../warm/WarmPick.jsx';
import { HandsFigure } from './HandsFigure.jsx';
import './hands-amount.css';

/**
 * How much: a few amounts to press, and under them the amount itself, large, on a line one can write on. What is pressed is written there, and may be changed.
 * gift: useGift's;  words: words.form
 */
export function HandsAmount({ id, words, gift }) {
  const line = useRef(null);
  const { amount: fault } = gift.errors;
  const says = `${id}-amount-says`;
  const isPicked = gift.picked !== null;

  /** Whoever goes to the line has the amount on it to change. */
  function onFocus() {
    if (!isPicked) return;
    gift.onOwn(String(gift.picked));
    requestAnimationFrame(() => line.current?.select());
  }

  return (
    <div className="hands-amount">
      <p className="hands-amount__label t-meta t-strong" aria-hidden="true">
        {words.amount.label}{gift.tab === 'monthly' && `, ${words.amount.monthly}`}
      </p>
      <WarmPick
        label={`${words.amount.label}${gift.tab === 'monthly' ? `, ${words.amount.monthly}` : ''}`}
        items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))}
        chosen={gift.amount}
        onChoose={gift.pick}
        describedBy={fault && says}
      />
      <div className="hands-amount__own">
        <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={Boolean(fault)}>
          <span className="hands-amount__line t-title-s">
            <span className="hands-amount__rupee" aria-hidden="true">₹</span>
            <input {...gift.ownField} ref={line} id={`${id}-own`} onFocus={onFocus} enterKeyHint="next" aria-describedby={fault && says} />
            {isPicked && <span className="hands-amount__figure"><HandsFigure amount={gift.picked} /></span>}
          </span>
        </InkField>
        <p className="hands-amount__says t-meta" id={says} role="alert">{fault && words.errors.amount[fault]}</p>
      </div>
    </div>
  );
}
