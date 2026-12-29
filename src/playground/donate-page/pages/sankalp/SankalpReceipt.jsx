import { useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { cx } from '#lib/cx.js';
import { LetterField, letterRole } from './SankalpLetter.jsx';
import './sankalp-receipt.css';

/** The receipt, asked last and only of someone in India. Only a yes brings the number and the address, each with its reason under its line; a no takes them away, and what was in them. */
export function SankalpReceipt({ id, form, gift, isNarrow, change, bring }) {
  const details = useRef(null);
  const { receipt, errors } = gift;
  const { question, yes, no, missing, taxId, address } = form.receipt;
  const fields = [
    { key: 'taxId', words: taxId, control: <input id={`${id}-taxId`} aria-describedby={`${id}-taxId-error`} {...receipt.taxIdField} /> },
    { key: 'address', words: address, control: <input id={`${id}-address`} aria-describedby={`${id}-address-error`} {...receipt.addressField} /> },
  ];
  const answer = async (wants) => {
    // (pressed again, the answer stays: a no would be put in its place)
    if (wants === null) return;
    await change(() => receipt.choose(wants));
    if (wants && details.current) bring(details.current);
  };
  return (
    <div className="sankalp-receipt" data-stay>
      <div
        className="sankalp-receipt__question"
        ref={(el) => {
          receipt.refs.receipt.current = el?.querySelector('button') ?? null;
        }}
      >
        <TwoWords id={`${id}-question`} words={{ question, yes, no }} value={receipt.wants} onChange={answer} />
        <p className="sankalp-receipt__error t-meta" aria-live="polite">{errors.receipt && missing}</p>
      </div>
      {receipt.needsDetails && (
        <div className={cx('sankalp-letter', letterRole(isNarrow))} ref={details}>
          {fields.map(({ key, words, control }, i) => {
            const [, before, stop] = form.sentence.receipt[i].match(/^(.*?)\s*\{\w+\}([.,]*)$/);
            return (
              <div key={key} className="sankalp-letter__phrase" data-rise>
                <LetterField words={before} stop={stop}>
                  <InkField
                    id={`${id}-${key}`}
                    name={key}
                    label={<><span className="visually-hidden">{words.label}. </span>{words.reason}</>}
                    messages={{ missing: words.missing, ...(words.invalid && { invalid: words.invalid }) }}
                    error={words[errors[key]]}
                  >
                    {control}
                  </InkField>
                </LetterField>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
