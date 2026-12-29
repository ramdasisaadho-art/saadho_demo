import { useLayoutEffect, useRef } from 'react';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonControl } from '#forms/fields/PersonControl.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { giftLine } from './giftLine.js';
import './walk-about.css';

/** The form's second step: what was chosen, in a line that leads back to it; who one is; and in India, whether one would like the receipt. */
export function WalkAbout({ id, words, gift, turn, sheet }) {
  return (
    <>
      <AnsweredLine className="dana-walk-about__line t-body" edit={words.edit} onClick={gift.back} data-rise>
        <span className="dana-walk-about__gift">{giftLine(gift.summary, words)}</span>
      </AnsweredLine>
      <div className="dana-walk-about__fields">
        {gift.details.asks.map((field) => (
          <div key={field} className={`dana-walk-about__${field}`}>
            <PersonControl id={id} field={field} content={words.person} {...gift.details} first />
          </div>
        ))}
      </div>
      {gift.receipt.isAsked && <Receipt id={`${id}-receipt`} words={words.receipt} gift={gift} turn={turn} sheet={sheet} />}
    </>
  );
}

/** The 80G receipt. Its number and address live in useGift alone, and are asked only after a yes, each with its reason. */
function Receipt({ id, words, gift, turn, sheet }) {
  const { receipt, errors } = gift;
  const box = useRef(null);
  const details = useRef(null);
  // useGift brings one here when the question was left out
  useLayoutEffect(() => {
    receipt.refs.receipt.current = box.current.querySelector('button');
  }, [receipt.refs]);

  // (pressed again, TwoWords takes the answer out: here one of the two stays)
  function choose(wants) {
    if (wants === null) return;
    const leaving = details.current && !wants ? [...details.current.querySelectorAll('[data-rise]')] : [];
    turn(() => receipt.choose(wants), leaving).then((hasTurned) => {
      if (hasTurned && wants && details.current) sheet.current.bring(details.current);
    });
  }

  const own = (key) => ({ id: `${id}-${key}`, name: key, label: words[key].label, messages: {}, error: Boolean(errors[key]) });
  const said = (key) => (
    <p className="dana-walk-about__reason t-meta" id={`${id}-${key}-says`} data-rise>
      {errors[key] && <span className="dana-walk-about__wrong" role="alert">{words[key][errors[key]]}</span>}
      {words[key].reason}
    </p>
  );
  return (
    <div>
      <div ref={box} className="dana-walk-about__asked">
        <TwoWords id={`${id}-asked`} words={{ ...words, yes: words.yes.replaceAll(' ', '\u00a0') }} value={receipt.wants} onChange={choose} />
      </div>
      {errors.receipt && <p className="dana-walk-about__fault t-meta" role="alert">{words.missing}</p>}
      {receipt.needsDetails && (
        <div ref={details} className="dana-walk-about__fields dana-walk-about__receipt">
          <div>
            <InkField {...own('taxId')}>
              <input {...receipt.taxIdField} id={`${id}-taxId`} aria-describedby={`${id}-taxId-says`} />
            </InkField>
            {said('taxId')}
          </div>
          <div>
            <InkField {...own('address')}>
              <textarea {...receipt.addressField} className="dana-walk-about__address" id={`${id}-address`} rows={1} aria-describedby={`${id}-address-says`} />
            </InkField>
            {said('address')}
          </div>
        </div>
      )}
    </div>
  );
}
