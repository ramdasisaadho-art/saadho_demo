import { flushSync } from 'react-dom';
import { InkField } from '#forms/fields/InkField.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import './fold-receipt.css';

/**
 * The 80G receipt, asked last and only of someone in India. After a yes the number and the address, each with its reason; a no takes both away, and
 * what was in them. What is missing is said in the place of the reason.
 */
export function FoldReceipt({ id, form, gift, controllerRef }) {
  const { receipt, errors } = gift;
  const words = form.receipt;
  const questionId = `${id}-receipt`;

  function choose(wants) {
    // (pressed again it stays as it was answered)
    if (wants === null || wants === receipt.wants) return;
    controllerRef.current.change(() => flushSync(() => receipt.choose(wants)), { steady: true });
  }

  return (
    <div className="fold-receipt">
      {/* The first thing missing is focused, and that may be the answer */}
      <div ref={(el) => { receipt.refs.receipt.current = el?.querySelector('button') ?? null; }}>
        <TwoWords id={questionId} words={words} value={receipt.wants} onChange={choose} />
      </div>
      {errors.receipt && <p className="fold-receipt__fault t-meta" role="alert">{words.missing}</p>}
      {receipt.needsDetails && (
        <>
          <Asked id={`${id}-tax`} name="tax" words={words.taxId} fault={errors.taxId}>
            <input id={`${id}-tax`} aria-describedby={`${id}-tax-why`} aria-required {...receipt.taxIdField} />
          </Asked>
          <Asked id={`${id}-address`} name="address" words={words.address} fault={errors.address}>
            <textarea id={`${id}-address`} className="fold-receipt__address" rows={1} aria-describedby={`${id}-address-why`} aria-required {...receipt.addressField} />
          </Asked>
        </>
      )}
    </div>
  );
}

function Asked({ id, name, words, fault, children }) {
  return (
    <div className="fold-receipt__asked">
      <InkField id={id} name={name} label={words.label} messages={{}}>{children}</InkField>
      <p className={fault ? 'fold-receipt__why is-fault t-meta' : 'fold-receipt__why t-meta'} id={`${id}-why`} aria-live="polite" data-rise>{fault ? words[fault] : words.reason}</p>
    </div>
  );
}
