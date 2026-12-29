import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonControl } from '#forms/fields/PersonControl.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { LineFold } from './LineFold.jsx';
import { LinePick } from './LinePick.jsx';
import './line-about.css';

/**
 * What is asked once one has pressed Donate: an amount of one's own where none is chosen on the line, for how long where it is monthly, who one is, and
 * in India whether one would like the receipt. Each part has its name at the left and its fields at the right; on a phone one over the other.
 * asksOwn: an amount of one's own is asked, whatever is chosen on the line
 * isLeft: with the monthly tab a cause was left that is given once only, and that is said
 * turn(edit, leaving): changes what is there: a sheet glides to fit it (LineSheet); on the page it opens by itself (LineFold)
 */
export function LineAbout({ id, words, gift, pause, asksOwn = false, isLeft = false, turn = (edit) => edit() }) {
  const isMonthly = gift.tab === 'monthly';
  // Once asked, an amount of one's own stays, whatever is chosen on the line afterwards
  const [isAsked, setAsked] = useState(false);
  if (gift.picked === null && !isAsked) setAsked(true);
  const isOwn = asksOwn || isAsked;
  const { amount: fault } = gift.errors;
  const person = (field) => (
    <div key={field}>
      <PersonControl id={id} field={field} content={words.person} {...gift.details} first={!isOwn} />
    </div>
  );

  return (
    <div className="line-about">
      <LineFold isOpen={isOwn}>
        <Part name={words.steps.gift}>
          <div className="line-about__own">
            <div>
              <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={Boolean(fault)}>
                <span className="line-about__rupee" aria-hidden="true">₹</span>
                <input {...gift.ownField} id={`${id}-own`} data-own="" data-first={isOwn ? '' : undefined} enterKeyHint="next" aria-describedby={`${id}-own-says`} />
              </InkField>
            </div>
            <p className="line-about__says t-meta" id={`${id}-own-says`} data-wrong={fault || undefined} data-gone={(gift.amount !== null && !fault) || undefined} role={fault && 'alert'} data-rise>{words.errors.amount[fault ?? 'missing']}</p>
          </div>
        </Part>
      </LineFold>
      <LineFold isOpen={isMonthly}>
        <Part name={words.duration.label}>
          <LinePick className="line-about__length" label={words.duration.label} items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))} chosen={gift.months} onChoose={gift.setMonths} data-rise />
          <p className="line-about__says t-meta" data-rise>{isLeft && isMonthly && `${words.cause.onceOnly} `}{words.amount.monthlyNote}</p>
        </Part>
      </LineFold>
      <Part name={words.steps.details}>
        <div className="line-about__fields">{['name', 'email', 'phone'].map(person)}</div>
        <div className="line-about__fields line-about__fields--place">
          {['city', 'country'].map(person)}
          <div className="line-about__asked">
            <LineFold isOpen={gift.receipt.isAsked}>
              <Asked id={`${id}-receipt`} words={words.receipt} gift={gift} turn={turn} />
            </LineFold>
          </div>
        </div>
        <LineFold isOpen={gift.receipt.needsDetails}>
          <ReceiptDetails id={`${id}-receipt`} words={words.receipt} gift={gift} />
        </LineFold>
      </Part>
      <div className="line-about__last">
        <p className="line-about__note t-meta" data-rise>{words.note}</p>
        <p className="line-about__pause t-highlight" data-rise>{pause}</p>
      </div>
      {gift.isFailed && <p className="line-about__failure t-meta" role="alert">{words.failure}</p>}
    </div>
  );
}

const Part = ({ name, children }) => (
  <section className="line-about__part">
    <h3 className="line-about__name-of t-heading" data-rise>{name}</h3>
    <div className="line-about__what">{children}</div>
  </section>
);

/** Whether one would like the 80G receipt. (TwoWords takes an answer out if it is pressed again: here one of the two stays) */
function Asked({ id, words, gift, turn }) {
  const { receipt, errors } = gift;
  const box = useRef(null);
  // useGift brings one here when the question was left out
  useLayoutEffect(() => {
    receipt.refs.receipt.current = box.current.querySelector('button');
  }, [receipt.refs]);
  return (
    <div ref={box} className="line-about__question">
      <TwoWords id={`${id}-asked`} words={{ ...words, yes: words.yes.replaceAll(' ', '\u00a0'), no: words.no.replaceAll(' ', '\u00a0') }} value={receipt.wants} onChange={(wants) => wants !== null && turn(() => receipt.choose(wants))} />
      {errors.receipt && !gift.isDone && <p className="line-about__says t-meta" data-wrong="" role="alert">{words.missing}</p>}
    </div>
  );
}

/** Its number and address live in useGift alone, and are asked only after a yes, each with its reason. */
function ReceiptDetails({ id, words, gift }) {
  const { receipt, errors } = gift;
  const { needsDetails } = receipt;
  const box = useRef(null);
  // In a low window the panel scrolls: what has opened is brought into it. (The sheet sees to that by itself)
  useEffect(() => {
    if (!needsDetails || !box.current.closest('.line-offer__scroll')) return undefined;
    return onceDone(afterTransitions(box.current.closest('.line-fold')), () => box.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }, [needsDetails]);
  if (!needsDetails) return null;
  const field = (key, control) => (
    <div>
      <InkField id={`${id}-${key}`} name={key} label={words[key].label} messages={{}} error={Boolean(errors[key])}>
        {control({ id: `${id}-${key}`, 'aria-describedby': `${id}-${key}-says` })}
      </InkField>
      <p className="line-about__says t-meta" id={`${id}-${key}-says`} data-rise>
        {errors[key] && <span data-wrong="" role="alert">{words[key][errors[key]]}</span>}
        {words[key].reason}
      </p>
    </div>
  );
  return (
    <div ref={box} className="line-about__receipt">
      {field('taxId', (own) => <input {...receipt.taxIdField} {...own} />)}
      {field('address', (own) => <textarea {...receipt.addressField} {...own} className="line-about__address" rows={1} />)}
    </div>
  );
}
