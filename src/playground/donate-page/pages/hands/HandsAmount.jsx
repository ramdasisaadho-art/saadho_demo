import { useRef } from 'react';
import { cx } from '#lib/cx.js';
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
  const label = gift.tab === 'monthly' ? `${words.amount.label}, ${words.amount.monthly}` : words.amount.label;
  const isPicked = gift.picked !== null;

  /** Whoever goes to the line has the amount on it to change. */
  function onFocus() {
    if (!isPicked) return;
    gift.onOwn(String(gift.picked));
    requestAnimationFrame(() => line.current?.select());
  }

  return (
    <div className="hands-amount">
      {/* What is missing is said in the label's own line: nothing moves for it */}
      <div className={cx('hands-amount__label t-meta t-strong', fault && 'is-wrong')}>
        {!fault && <p aria-hidden="true">{label}</p>}
        <p id={says} role="alert">{fault && words.errors.amount[fault]}</p>
      </div>
      <WarmPick
        label={label}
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
      </div>
    </div>
  );
}
