import { useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import './beside-about.css';

/**
 * About the person, and the 80G receipt: asked only of someone in India, and only after a yes the number and the address.
 * The number and the address are in useGift's state alone (its top says why): they are handed to their fields, and to nothing else.
 */
export function BesideAbout({ id, gift, form }) {
  const { receipt } = gift;
  // Once it is given the hook has emptied the receipt. What was asked keeps its place, empty, so that nothing jumps under the photograph that grows
  const wanted = useRef(null);
  if (!gift.isDone) wanted.current = receipt.wants;
  const wants = wanted.current;
  const errors = gift.isDone ? {} : gift.errors;
  const { question, yes, no, missing, taxId, address } = form.receipt;
  return (
    <div className="beside-about" data-given={gift.isDone || undefined}>
      <PersonFields id={id} content={form.person} {...gift.details} first />
      {receipt.isAsked && (
        <div
          className="beside-about__receipt"
          ref={(el) => {
            receipt.refs.receipt.current = el?.querySelector('button') ?? null;
          }}
        >
          <TwoWords id={`${id}-receipt`} words={{ question, yes, no }} value={wants} onChange={(to) => to !== null && receipt.choose(to)} />
          <p className="beside-about__fault t-body-s" aria-live="polite">{errors.receipt && missing}</p>
        </div>
      )}
      {receipt.isAsked && wants && (
        <div className="beside-about__needs">
          <InkField id={`${id}-tax`} name="tax" label={taxId.label} messages={{ missing: '' }} error={taxId[errors.taxId]}>
            <input id={`${id}-tax`} {...receipt.taxIdField} aria-describedby={`${id}-tax-error ${id}-tax-why`} />
          </InkField>
          <p className="beside-about__why t-body-s" id={`${id}-tax-why`} data-rise>{taxId.reason}</p>
          <InkField id={`${id}-address`} name="address" label={address.label} messages={{ missing: '' }} error={address[errors.address]}>
            <textarea id={`${id}-address`} className="beside-about__address" rows={1} {...receipt.addressField} aria-describedby={`${id}-address-error ${id}-address-why`} />
          </InkField>
          <p className="beside-about__why t-body-s" id={`${id}-address-why`} data-rise>{address.reason}</p>
        </div>
      )}
    </div>
  );
}
