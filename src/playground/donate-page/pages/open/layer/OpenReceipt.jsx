import { useLayoutEffect, useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { OpenFold } from './OpenFold.jsx';
import './open-receipt.css';

/**
 * Whether one would like the 80G receipt, asked in India only. Its number and address live in useGift alone, and are asked only after a yes, each with
 * its reason. (TwoWords takes an answer out if it is pressed again: here one of the two stays)
 */
export function OpenReceipt({ id, words, gift }) {
  const { receipt, errors } = gift;
  const box = useRef(null);
  // useGift brings one here when the question was left out
  useLayoutEffect(() => {
    receipt.refs.receipt.current = box.current.querySelector('button');
  }, [receipt.refs]);
  const field = (key, control) => (
    <div>
      <InkField id={`${id}-${key}`} name={key} label={words[key].label} messages={{}} error={Boolean(errors[key])}>
        {control({ id: `${id}-${key}`, 'aria-describedby': `${id}-${key}-says` })}
      </InkField>
      <p className="dana-open-receipt__says t-meta" id={`${id}-${key}-says`}>
        {errors[key] && <span data-wrong="" role="alert">{words[key][errors[key]]} </span>}
        {words[key].reason}
      </p>
    </div>
  );
  return (
    <div ref={box} className="dana-open-receipt">
      <TwoWords id={`${id}-asked`} words={words} value={receipt.wants} onChange={(wants) => wants !== null && receipt.choose(wants)} />
      {errors.receipt && <p className="dana-open-receipt__says t-meta" data-wrong="" role="alert">{words.missing}</p>}
      <OpenFold isOpen={receipt.needsDetails}>
        {receipt.needsDetails && (
          <div className="dana-open-receipt__fields">
            {field('taxId', (own) => <input {...receipt.taxIdField} {...own} />)}
            {field('address', (own) => <textarea {...receipt.addressField} {...own} className="dana-open-receipt__address" rows={1} />)}
          </div>
        )}
      </OpenFold>
    </div>
  );
}
