import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import './about-you.css';

/** The second step: the person, and for someone in India the receipt. What is private lives in useGift alone. */
export function AboutYou({ id, words, gift, onBack }) {
  const { form, prayer } = words;
  const { receipt, errors } = gift;
  const { taxId, address } = form.receipt;
  // The prayer's last sentence: the first is over the form
  const last = prayer.text.slice(prayer.text.indexOf(prayer.wish) + prayer.wish.length + 2);
  return (
    <>
      <button type="button" className="across-about__back t-meta t-strong" onClick={onBack}>{form.edit}</button>
      <PersonFields id={id} content={form.person} {...gift.details} />
      {receipt.isAsked && (
        <div className="across-about__receipt">
          <div ref={receipt.refs.receipt} tabIndex={-1}>
            <TwoWords id={`${id}-receipt`} words={form.receipt} value={receipt.wants} onChange={receipt.choose} />
            <p className="across-about__missing t-meta" aria-live="polite">{errors.receipt && form.receipt.missing}</p>
          </div>
          {receipt.needsDetails && (
            <div className="across-about__details">
              <div>
                <InkField id={`${id}-tax`} name="tax" label={taxId.label} messages={{}}>
                  <input id={`${id}-tax`} type="text" aria-describedby={`${id}-tax-note`} {...receipt.taxIdField} />
                </InkField>
                <Note id={`${id}-tax-note`} says={taxId.reason} wrong={taxId[errors.taxId]} />
              </div>
              <div>
                <InkField id={`${id}-address`} name="address" label={address.label} messages={{}}>
                  <textarea id={`${id}-address`} className="across-about__address" rows={2} aria-describedby={`${id}-address-note`} {...receipt.addressField} />
                </InkField>
                <Note id={`${id}-address-note`} says={address.reason} wrong={address[errors.address]} />
              </div>
            </div>
          )}
        </div>
      )}
      <p className="t-highlight">{last}</p>
      <div>
        <Button type="submit" iconAfter={!gift.isSending && <ArrowIcon />} aria-busy={gift.isSending} aria-disabled={gift.isSending}>
          {gift.isSending ? form.sending : form.button}
        </Button>
        <p className="across-about__missing t-meta" role="status">{gift.isFailed && form.failure}</p>
        <p className="across-about__note t-meta">{form.note}</p>
      </div>
    </>
  );
}

/** Why it is asked, and in its place what is wrong. */
const Note = ({ id, says, wrong }) => <p className="across-about__note t-meta" id={id} aria-live="polite" data-wrong={wrong ? '' : undefined}>{wrong ?? says}</p>;
