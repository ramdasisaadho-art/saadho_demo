import { useId } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { PartsLine } from '#forms/PartsLine.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { useMediaQuery } from '#lib/hooks.js';
import { DawnFold } from './DawnFold.jsx';
import { DawnHead } from './DawnHead.jsx';
import { givenLine } from './given.js';
import './dawn-details.css';

/** The second step: who gives, and in India whether a receipt is wanted; only after a yes the number and the address for it, each with its reason. */
export function DawnDetails({ words, verse, gift, titleId }) {
  const id = useId();
  const { receipt, errors } = gift;
  const { taxId, address } = words.receipt;
  const wrong = (field, code) => code && field[code];
  // On a low screen the fields need the room: the note is then the last thing that scrolls
  const isLow = useMediaQuery('(max-height: 760px)');
  const note = <p className="dawn-details__note t-body-s">{words.note}</p>;
  return (
    <form
      className="dawn-room__step dawn-details"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        gift.submit();
      }}
    >
      <div className="dawn-room__scroll no-bar" data-beside>
        <DawnHead verse={verse} title={words.heading} titleId={titleId} />
        <div className="dawn-details__fields dawn-room__rise" style={{ '--i': 1 }}>
          <AnsweredLine edit={words.edit} className="dawn-details__given t-body" onClick={gift.back}>
            <span className="dawn-details__chosen">{givenLine(gift.summary, words)}</span>
          </AnsweredLine>
          <PersonFields id={id} content={words.person} {...gift.details} />
          <DawnFold isOpen={receipt.isAsked}>
            <div ref={receipt.refs.receipt} tabIndex={-1} className="dawn-details__receipt" aria-describedby={`${id}-receipt-fault`}>
              <TwoWords id={`${id}-receipt`} words={words.receipt} value={receipt.wants} onChange={receipt.choose} />
              <p className="dawn-room__fault t-meta" id={`${id}-receipt-fault`} aria-live="polite">{errors.receipt && words.receipt.missing}</p>
            </div>
            <DawnFold isOpen={receipt.needsDetails}>
              <div className="dawn-details__more">
                <InkField id={`${id}-tax`} name="taxId" label={taxId.label} messages={{}}>
                  <input id={`${id}-tax`} {...receipt.taxIdField} aria-describedby={`${id}-tax-why`} />
                </InkField>
                <p className="dawn-details__why t-body-s" id={`${id}-tax-why`}>
                  {taxId.reason} <span className="dawn-details__wrong" aria-live="polite">{wrong(taxId, errors.taxId)}</span>
                </p>
                <InkField id={`${id}-address`} name="address" label={address.label} messages={{}}>
                  <textarea id={`${id}-address`} rows={2} {...receipt.addressField} aria-describedby={`${id}-address-why`} />
                </InkField>
                <p className="dawn-details__why t-body-s" id={`${id}-address-why`}>
                  {address.reason} <span className="dawn-details__wrong" aria-live="polite">{wrong(address, errors.address)}</span>
                </p>
              </div>
            </DawnFold>
          </DawnFold>
          {isLow && note}
        </div>
      </div>
      <div className="dawn-room__foot dawn-room__rise" style={{ '--i': 2 }}>
        {gift.isFailed && <p className="dawn-details__failed dawn-room__turns t-body-s" role="alert">{words.failure}</p>}
        <PanelAction type="submit" face="send" busy={gift.isSending} sending={words.sending} faces={{ send: { label: words.button, icon: <ArrowIcon /> } }} />
        {!isLow && note}
        <PartsLine all={gift.steps.length} at={gift.stepIndex} />
      </div>
    </form>
  );
}
