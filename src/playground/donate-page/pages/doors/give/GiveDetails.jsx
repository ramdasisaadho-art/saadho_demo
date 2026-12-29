import { useEffect, useRef } from 'react';
import { TwoWords } from '#forms/TwoWords.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonControl } from '#forms/fields/PersonControl.jsx';
import { drawn, onceDone } from '#lib/motion.js';
import './give-details.css';

const ASKS = ['name', 'email', 'phone', 'city', 'country'];
// In two rows beside the photograph: each has the room there that its name and what is missing need in one line
const ASKS_WIDE = ['name', 'email', 'city', 'phone', 'country'];

/**
 * Who gives, and in India the receipt: only after a yes the number and the address, each with its reason. Both live in useGift alone.
 * isWide:         in two rows, beside the photograph
 * bring(element): scrolls the sheet to what has come
 */
export function GiveDetails({ id, gift, form, isWide, bring }) {
  const { receipt, errors, isDone } = gift;
  // Given, both are forgotten at once: their place stays until the form has gone, empty
  const was = useRef(receipt);
  if (!isDone) was.current = receipt;
  const { isAsked, wants, needsDetails } = was.current;
  const { taxId, address, missing, ...question } = form.receipt;
  const number = useRef(null);
  // They may come under the foot, where nobody would look for them
  useEffect(() => (receipt.needsDetails ? onceDone(drawn(), () => bring(number.current)) : undefined), [receipt.needsDetails]); // eslint-disable-line react-hooks/exhaustive-deps
  const control = { id, content: form.person, ...gift.details };
  return (
    <div className="doors-person" data-step tabIndex={-1} role="group" aria-label={form.steps.details}>
      <div className="doors-person__fields">
        {(isWide ? ASKS_WIDE : ASKS).map((key) => <div key={key} className={`doors-person__${key}`}><PersonControl field={key} {...control} /></div>)}
        {isAsked && (
          <div className="doors-person__receipt" ref={receipt.refs.receipt} tabIndex={-1} role="group" aria-describedby={errors.receipt ? `${id}-receipt-fault` : undefined}>
            <TwoWords id={`${id}-receipt`} words={question} value={wants} onChange={(says) => says !== null && receipt.choose(says)} />
            {errors.receipt && <p className="doors-person__fault t-meta" id={`${id}-receipt-fault`} role="alert">{missing}</p>}
          </div>
        )}
      </div>
      {isAsked && needsDetails && (
        <div className="doors-person__number" ref={number}>
          <Reasoned id={`${id}-tax`} name="tax" words={taxId} fault={errors.taxId}>
            {(described) => <input id={`${id}-tax`} {...receipt.taxIdField} {...described} enterKeyHint="next" />}
          </Reasoned>
          <Reasoned id={`${id}-address`} name="address" words={address} fault={errors.address}>
            {(described) => <input id={`${id}-address`} {...receipt.addressField} {...described} />}
          </Reasoned>
        </div>
      )}
    </div>
  );
}

/** A field and under it why it is asked; what is wrong with it stands in the place of the reason. */
const Reasoned = ({ id, name, words, fault, children }) => (
  <div>
    <InkField id={id} name={name} label={words.label} messages={{}} error={undefined}>
      {children({ 'aria-describedby': `${id}-why` })}
    </InkField>
    <p className="doors-person__why t-body-s" id={`${id}-why`} data-fault={fault || undefined} aria-live="polite" data-rise>{fault ? words[fault] : words.reason}</p>
  </div>
);
