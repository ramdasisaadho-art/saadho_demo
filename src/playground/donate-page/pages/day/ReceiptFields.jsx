import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import './receipt-fields.css';

/** The receipt for the 80G exemption, asked of who gives from India: and only with a yes, what has to stand on it. */
export function ReceiptFields({ id, receipt, errors, words }) {
  const answers = [[true, words.yes], [false, words.no]];
  const field = (key, name) => {
    const { label, reason, missing, invalid } = words[name];
    const messages = { missing, ...(invalid && { invalid }) };
    return { id: `${id}-${name}`, reason, frame: { id: `${id}-${name}`, name, label, messages, error: messages[errors[key]] } };
  };
  const taxId = field('taxId', 'taxId');
  const address = field('address', 'address');
  return (
    <div className="day-receipt">
      <fieldset className="day-receipt__question" aria-describedby={`${id}-receipt-error`}>
        <legend className="t-statement-s">{words.question}</legend>
        {answers.map(([wants, label]) => (
          <label key={label} className="day-choice__cause t-body">
            <input
              ref={wants ? receipt.refs.receipt : undefined}
              type="radio"
              name={`${id}-receipt`}
              checked={receipt.wants === wants}
              aria-invalid={Boolean(errors.receipt)}
              onChange={() => receipt.choose(wants)}
            />
            <ChoiceIcon either />
            {label}
          </label>
        ))}
        <span className="day-receipt__fault t-meta" id={`${id}-receipt-error`} aria-live="polite">{errors.receipt && words.missing}</span>
      </fieldset>
      {receipt.needsDetails && (
        <div className="day-receipt__details arrive">
          <InkField {...taxId.frame}>
            <input id={taxId.id} aria-describedby={`${taxId.id}-error ${taxId.id}-reason`} {...receipt.taxIdField} />
          </InkField>
          <p className="t-meta" id={`${taxId.id}-reason`}>{taxId.reason}</p>
          <InkField {...address.frame}>
            <textarea id={address.id} rows={2} aria-describedby={`${address.id}-error ${address.id}-reason`} {...receipt.addressField} />
          </InkField>
          <p className="t-meta" id={`${address.id}-reason`}>{address.reason}</p>
        </div>
      )}
    </div>
  );
}
