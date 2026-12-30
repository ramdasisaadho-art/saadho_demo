import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { rupees } from '../../given/giving.js';
import { DRAFTS } from './drafts.js';
import './beside-amounts.css';

/**
 * How much: three amounts, and a way to one's own. Pressed, that takes the whole row: a line to write on, with the largest amount beside it as a first
 * suggestion, and the way back.
 */
export function BesideAmounts({ id, gift, form }) {
  const field = useRef(null);
  const other = useRef(null);
  const { label, own } = form.amount;
  const most = gift.amounts.at(-1);
  const turn = (on) => {
    flushSync(() => gift.writeOwn(on));
    (on ? field : other).current?.focus();
  };
  const fault = gift.errors.amount;
  return (
    <div className="beside-amounts" role="group" aria-label={label}>
      {gift.isOwn ? (
        <div className="beside-amounts__own" key="own">
          <span className="beside-amounts__sign t-heading" aria-hidden="true">₹</span>
          <span className="beside-amounts__field">
            <input ref={field} className="t-heading" {...gift.ownField} aria-label={own} aria-describedby={`${id}-fault`} />
            <InkLine className="ink-line--writing" />
          </span>
          {gift.own === '' && (
            <button type="button" className="beside-amounts__most t-statement-s" onClick={() => gift.onOwn(String(most))}>{rupees(most)}</button>
          )}
          <button type="button" className="beside-amounts__back" aria-label={form.back} onClick={() => turn(false)}>
            <PenIcon name="close" />
          </button>
        </div>
      ) : (
        <div className="beside-amounts__row" key="row">
          {gift.amounts.slice(0, -1).map((n) => (
            <button key={n} type="button" className="beside-amounts__one t-statement-s" aria-pressed={gift.picked === n} onClick={() => gift.pick(n)}>{rupees(n)}</button>
          ))}
          <button ref={other} type="button" className="beside-amounts__one beside-amounts__one--other t-body-s" onClick={() => turn(true)}>{DRAFTS.other}</button>
        </div>
      )}
      <p className="beside-amounts__fault t-body-s" id={`${id}-fault`} aria-live="polite">{fault && form.errors.amount[fault]}</p>
    </div>
  );
}
