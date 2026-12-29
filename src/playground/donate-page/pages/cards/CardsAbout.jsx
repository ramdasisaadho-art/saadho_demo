import { useLayoutEffect, useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import './cards-about.css';

/** An answer that never breaks inside. */
const whole = (text) => text.replaceAll(' ', '\u00a0');

/**
 * The second card of the giving: who one is and, in India, whether one would like the receipt; only after a yes its number and the address, each with its
 * reason. Both live in useGift alone. gift: useGift;  words: words.form;  turn(edit): changes what is on the sheet, which glides to fit it
 */
export function CardsAbout({ id, words, gift, turn }) {
  const { receipt, errors } = gift;
  const box = useRef(null);
  // useGift brings one here when the question was left out
  useLayoutEffect(() => {
    receipt.refs.receipt.current = box.current?.querySelector('button') ?? null;
  });
  const field = (key, control) => (
    <div>
      <InkField id={`${id}-${key}`} name={key} label={words.receipt[key].label} messages={{}} error={Boolean(errors[key])}>
        {control({ id: `${id}-${key}`, 'aria-describedby': `${id}-${key}-says` })}
      </InkField>
      <p className="dana-cards-about__says t-meta" id={`${id}-${key}-says`} data-rise>
        {errors[key] && <span className="dana-cards-about__fault" role="alert">{words.receipt[key][errors[key]]}</span>}
        {words.receipt[key].reason}
      </p>
    </div>
  );

  return (
    <div className="dana-cards-about">
      <PersonFields id={id} content={words.person} {...gift.details} onChange={(key, value) => (key === 'country' ? turn(() => gift.details.onChange(key, value)) : gift.details.onChange(key, value))} />
      {receipt.isAsked && (
        <div ref={box} className="dana-cards-about__question">
          {/* (TwoWords takes an answer out if it is pressed again: here one of the two stays) */}
          <TwoWords id={`${id}-receipt`} words={{ ...words.receipt, yes: whole(words.receipt.yes), no: whole(words.receipt.no) }} value={receipt.wants} onChange={(wants) => wants !== null && turn(() => receipt.choose(wants))} />
          {errors.receipt && <p className="dana-cards-about__fault t-meta" role="alert">{words.receipt.missing}</p>}
        </div>
      )}
      {receipt.needsDetails && (
        <div className="dana-cards-about__receipt">
          {field('taxId', (own) => <input {...receipt.taxIdField} {...own} />)}
          {field('address', (own) => <textarea {...receipt.addressField} {...own} className="dana-cards-about__address" rows={1} />)}
        </div>
      )}
    </div>
  );
}
