import { useLayoutEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { rupees } from '../../given/giving.js';
import { Written } from './Written.jsx';
import './amount-field.css';

const figuresIn = (text) => text.replace(/\D/g, '').length;

/**
 * The amount, written in the sentence itself, on the brush's line, which grows with the figures. It shows the one that was picked as well, and
 * whoever writes over that has an amount of their own. The commas come by themselves, and the caret stays behind the figure it was behind.
 *   gift       useGift's
 *   fieldRef   the <input>
 *   onWrite()  one has come to it
 *   isFirst    it is where the keyboard begins on a sheet
 * What is seen are the figures under the field, for they are written on as words are; the field's own are clear, with the caret in them.
 */
export function AmountField({ gift, label, fieldRef, onWrite, isFirst, controls, describedBy }) {
  const caret = useRef(null);
  const { value: own, onChange, ...field } = gift.ownField;
  const shown = own !== '' ? rupees(Number(own)).slice(1) : gift.picked === null ? '' : rupees(gift.picked).slice(1);

  useLayoutEffect(() => {
    if (caret.current === null) return;
    let at = 0;
    for (let seen = 0; seen < caret.current && at < shown.length; at++) if (/\d/.test(shown[at])) seen++;
    fieldRef.current.setSelectionRange(at, at);
    caret.current = null;
  });

  return (
    <span className="sankalp-amount">
      <span className="sankalp-amount__figures" aria-hidden="true">
        {gift.picked === null ? shown : <Written key={gift.picked} text={shown} />}
      </span>
      <input
        {...field}
        ref={fieldRef}
        className="sankalp-amount__field"
        type="text"
        value={shown}
        aria-label={label}
        aria-controls={controls}
        aria-describedby={describedBy}
        enterKeyHint="next"
        data-first={isFirst ? '' : undefined}
        onFocus={(e) => {
          onWrite?.();
          e.target.select();
        }}
        onChange={(e) => {
          caret.current = figuresIn(e.target.value.slice(0, e.target.selectionStart));
          onChange(e);
        }}
      />
      <BrushLine comes />
    </span>
  );
}
