import { useLayoutEffect, useRef } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { prefersReducedMotion } from '#lib/motion.js';
import { BothFold } from './BothFold.jsx';
import './both-about.css';

/** An answer never breaks. */
const whole = (text) => text.replaceAll(' ', '\u00a0');

/**
 * Who one is, and in India whether one would like the receipt; its number and address are asked only after a yes, each with its reason, and live in
 * useGift alone. turn(edit): changes what is on the sheet, which glides to fit
 */
export function BothAbout({ id, words, gift, turn }) {
  const { receipt, errors } = gift;
  const asked = useRef(null);
  const more = useRef(null);
  // useGift brings one here when the question was left out
  useLayoutEffect(() => {
    receipt.refs.receipt.current = asked.current?.querySelector('button') ?? null;
  });

  function choose(wants) {
    if (wants === null) return;
    turn(() => receipt.choose(wants)).then(() => wants && more.current?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' }));
  }

  const field = (key, control) => {
    const own = `${id}-${key}`;
    const { label, reason } = words.receipt[key];
    return (
      <div>
        <InkField id={own} name={key} label={label} messages={{}} error={Boolean(errors[key])}>
          {control({ id: own, 'aria-describedby': `${own}-says` })}
        </InkField>
        <p className="both-about__says t-meta" id={`${own}-says`} data-rise>
          {errors[key] && <span className="both-about__wrong" role="alert">{words.receipt[key][errors[key]]}</span>}
          {reason}
        </p>
      </div>
    );
  };
  return (
    <div className="both-about">
      <PersonFields id={id} content={words.person} {...gift.details} />
      {receipt.isAsked && (
        <div ref={asked}>
          {/* (TwoWords takes an answer out if it is pressed again: here one of the two stays) */}
          <TwoWords id={`${id}-receipt`} words={{ ...words.receipt, yes: whole(words.receipt.yes), no: whole(words.receipt.no) }} value={receipt.wants} onChange={choose} />
          {errors.receipt && <p className="both-about__wrong t-meta" role="alert">{words.receipt.missing}</p>}
        </div>
      )}
      <BothFold isOpen={receipt.needsDetails}>
        {receipt.needsDetails && (
          <div ref={more} className="both-about__receipt">
            {field('taxId', (own) => <input {...receipt.taxIdField} {...own} />)}
            {field('address', (own) => <textarea {...receipt.addressField} {...own} className="both-about__address" rows={1} />)}
          </div>
        )}
      </BothFold>
    </div>
  );
}
