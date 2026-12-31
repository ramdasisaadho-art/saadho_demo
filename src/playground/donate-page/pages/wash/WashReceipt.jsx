import { useLayoutEffect, useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import './wash-receipt.css';

export function WashReceipt({ id, gift, words, change, sheet }) {
  const { receipt, errors } = gift;
  const ask = useRef(null);
  const fields = useRef(null);
  useLayoutEffect(() => {
    receipt.refs.receipt.current = ask.current.querySelector('button');
    return () => { receipt.refs.receipt.current = null; };
  }, [receipt.refs]);

  return (
    <div className="wash-receipt">
      <div ref={ask} data-sheet-field>
        <TwoWords
          id={`${id}-receipt`} words={words} value={receipt.wants}
          onChange={(wants) => {
            if (wants === null) return;
            change(() => receipt.choose(wants));
            if (wants) sheet.current.bring(fields.current);
          }}
        />
        {errors.receipt && <p className="wash-receipt__error t-meta" role="alert">{words.missing}</p>}
      </div>
      {receipt.needsDetails && ['taxId', 'address'].map((key) => {
        const field = `${id}-${key}`;
        const Control = key === 'address' ? 'textarea' : 'input';
        return (
          <div key={key} ref={key === 'taxId' ? fields : undefined}>
            <InkField id={field} name={key} label={words[key].label} messages={{}}>
              <Control
                {...receipt[`${key}Field`]} id={field} aria-describedby={`${field}-note`}
                className={key === 'address' ? 'wash-receipt__address' : undefined}
              />
            </InkField>
            <p className="wash-receipt__note t-meta" id={`${field}-note`}>
              {errors[key] && <span className="wash-receipt__error" role="alert">{words[key][errors[key]]} </span>}
              {words[key].reason}
            </p>
          </div>
        );
      })}
    </div>
  );
}
