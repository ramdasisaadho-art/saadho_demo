import { useId } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import './glow-person.css';

/** Who gives, on the dark, on brush lines; and for someone in India the receipt, whose number and address are asked only after a yes. */
export function GlowPerson({ form, gift }) {
  const id = useId();
  const { receipt, errors } = gift;
  const words = form.receipt;
  const messagesOf = ({ missing, invalid }) => ({ missing, ...(invalid && { invalid }) });
  const fault = (key) => messagesOf(words[key])[errors[key]];
  return (
    <div className="glow-person">
      <PersonFields id={id} content={form.person} {...gift.details} />
      {receipt.isAsked && (
        <div ref={receipt.refs.receipt} tabIndex={-1} className="glow-person__receipt arrive">
          {/* (TwoWords takes an answer out where it is pressed again: here one of the two stays) */}
          <TwoWords id={`${id}-receipt`} words={words} value={receipt.wants} onChange={(wants) => wants !== null && receipt.choose(wants)} />
          <p className="glow-person__fault t-meta" aria-live="polite">{errors.receipt && words.missing}</p>
        </div>
      )}
      {receipt.needsDetails && (
        <div className="glow-person__details arrive">
          <InkField id={`${id}-tax`} name="tax" label={words.taxId.label} messages={messagesOf(words.taxId)} error={fault('taxId')}>
            <input id={`${id}-tax`} aria-describedby={`${id}-tax-error ${id}-tax-why`} {...receipt.taxIdField} />
          </InkField>
          <p className="glow-person__why t-meta" id={`${id}-tax-why`}>{words.taxId.reason}</p>
          <InkField id={`${id}-address`} name="address" label={words.address.label} messages={messagesOf(words.address)} error={fault('address')}>
            <textarea id={`${id}-address`} rows={2} className="no-bar" aria-describedby={`${id}-address-error ${id}-address-why`} {...receipt.addressField} />
          </InkField>
          <p className="glow-person__why t-meta" id={`${id}-address-why`}>{words.address.reason}</p>
        </div>
      )}
    </div>
  );
}
