import { useLayoutEffect, useRef } from 'react';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { rupees } from '../../given/giving.js';
import { BothPick } from './BothPick.jsx';
import './both-figure.css';

const written = (amount) => (amount === null ? '' : rupees(amount).slice(1));
/** From so many figures on it stands a step smaller. */
const LONG = 6;

/**
 * How much: one large figure, which is the field itself, with the brush's line under it. A press on it brings the number keys; a press on one of the four
 * amounts writes that one, and "an amount of your own" makes the line free to write on. Nothing stands there at first.
 */
export function BothFigure({ id, words, gift }) {
  const field = useRef(null);
  // How many figures stood after the caret as one wrote: the commas come and go, and it stays where it was
  const after = useRef(null);
  const { amount: fault } = gift.errors;
  const shown = written(gift.amount);
  const isMonthly = gift.tab === 'monthly';

  useLayoutEffect(() => {
    if (after.current === null) return;
    let at = shown.length;
    for (let left = after.current; at > 0 && left > 0; at -= 1) if (shown[at - 1] !== ',') left -= 1;
    after.current = null;
    field.current.setSelectionRange(at, at);
  }, [shown]);

  function onChange(e) {
    const { value, selectionStart } = e.target;
    after.current = value.slice(selectionStart).replace(/\D/g, '').length;
    gift.onOwn(value);
  }

  /** What was picked gives way to the first figure one writes. */
  const onFocus = (e) => gift.picked !== null && e.target.select();

  function onOwnWanted() {
    // (in the same press, or a phone's keys don't come)
    field.current.focus();
    field.current.select();
  }

  return (
    <div className="both-figure" data-rise>
      <label className="both-figure__label t-meta t-strong" htmlFor={`${id}-amount`}>{words.amount.label}</label>
      <div className="both-figure__line" data-long={shown.replace(/,/g, '').length >= LONG || undefined} data-empty={!shown || undefined} data-wrong={fault || undefined}>
        <span className="both-figure__rupee" aria-hidden="true">₹</span>
        <span className="both-figure__field">
          <span className="both-figure__size t-display" aria-hidden="true">{shown || '0'}</span>
          <input
            {...gift.ownField}
            ref={field}
            id={`${id}-amount`}
            data-first=""
            className="t-display"
            value={shown}
            placeholder="0"
            onChange={onChange}
            onFocus={onFocus}
            enterKeyHint="next"
            aria-describedby={`${id}-amount-says`}
          />
        </span>
        <InkLine className="ink-line--writing both-figure__ink" />
      </div>
      <p className="both-figure__says t-meta" id={`${id}-amount-says`} role={fault && 'alert'} data-wrong={fault || undefined}>
        {fault ? words.errors.amount[fault] : isMonthly && words.amount.monthly}
      </p>
      <BothPick label={words.amount.label} items={gift.amounts.map((n) => ({ key: n, name: rupees(n) }))} chosen={gift.picked} onChoose={gift.pick} />
      <button type="button" className="both-figure__own t-meta t-strong" onClick={onOwnWanted}>{words.amount.own}</button>
    </div>
  );
}
