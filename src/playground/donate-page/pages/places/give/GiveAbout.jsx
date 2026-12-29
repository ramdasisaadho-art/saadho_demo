import { useLayoutEffect, useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { giftLine } from './giftLine.js';
import './give-about.css';

/** The second step: what was chosen, in a line that leads back to it; who one is; in India, whether one would like the receipt; and the last button. */
export function GiveAbout({ id, words, pause, gift }) {
  return (
    <>
      <AnsweredLine className="give-about__line t-statement-s" edit={words.edit} onClick={gift.back}>
        <span className="give-about__gift">{giftLine(gift.summary, words)}</span>
      </AnsweredLine>
      <div inert={gift.isSending}>
        <PersonFields id={id} content={words.person} {...gift.details} />
        {gift.receipt.isAsked && <Receipt id={`${id}-receipt`} words={words.receipt} gift={gift} />}
      </div>
      <p className="give-about__pause t-highlight">{pause}</p>
      {gift.isFailed && <p className="give-about__failure t-meta" role="alert">{words.failure}</p>}
      <PanelAction
        className="panel-action places-give__go"
        type="submit"
        face="send"
        busy={gift.isSending}
        sending={words.sending}
        faces={{ send: { label: words.button, icon: <ArrowIcon /> } }}
      />
    </>
  );
}

/** The 80G receipt. Its number and address live in useGift alone, and are asked only after a yes, each with its reason. */
function Receipt({ id, words, gift }) {
  const { receipt, errors } = gift;
  const box = useRef(null);
  // useGift brings one here when the question was left out
  useLayoutEffect(() => {
    receipt.refs.receipt.current = box.current.querySelector('button');
  }, [receipt.refs]);

  const own = (key) => ({ id: `${id}-${key}`, name: key, label: words[key].label, messages: {}, error: Boolean(errors[key]) });
  const said = (key) => (
    <p className="give-about__reason t-meta" id={`${id}-${key}-says`}>
      {errors[key] && <span className="give-about__wrong" role="alert">{words[key][errors[key]]}</span>}
      {words[key].reason}
    </p>
  );
  return (
    <div>
      <div ref={box}>
        {/* (pressed again, TwoWords takes the answer out: here one of the two stays) */}
        <TwoWords id={`${id}-asked`} words={{ ...words, yes: words.yes.replaceAll(' ', '\u00a0') }} value={receipt.wants} onChange={(wants) => wants !== null && receipt.choose(wants)} />
      </div>
      {errors.receipt && <p className="give-about__wrong t-meta" role="alert">{words.missing}</p>}
      {/* It opens from under the question, and goes back there */}
      <div className="give-about__opens" data-open={receipt.needsDetails || undefined}>
        <div>
          {receipt.needsDetails && (
            <div className="give-about__receipt">
              <div>
                <InkField {...own('taxId')}>
                  <input {...receipt.taxIdField} id={`${id}-taxId`} aria-describedby={`${id}-taxId-says`} />
                </InkField>
                {said('taxId')}
              </div>
              <div>
                <InkField {...own('address')}>
                  <textarea {...receipt.addressField} className="give-about__address" id={`${id}-address`} rows={1} aria-describedby={`${id}-address-says`} />
                </InkField>
                {said('address')}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
