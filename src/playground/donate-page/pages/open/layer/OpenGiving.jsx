import { useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { rupees } from '../../../given/giving.js';
import { giftLine } from './giftLine.js';
import { OpenFold } from './OpenFold.jsx';
import { OpenPick } from './OpenPick.jsx';
import { OpenReceipt } from './OpenReceipt.jsx';
import './open-giving.css';

/**
 * The giving, on one page from top to end: what one offers, who one is, and the button. On a laptop the two stand side by side.
 * gift: useGift;  words: words.form;  pause: "Before you give, pause for a moment.";  titleId: where it stands alone, its name is the layer's
 */
export function OpenGiving({ ref, id, gift, words, pause, titleId }) {
  const amounts = useRef(null);
  // One came to the monthly tab with a cause that is given once only (useGift then takes the general one)
  const [isLeft, setLeft] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const fault = gift.errors.amount;
  const faultId = `${id}-amount-fault`;

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending) return;
    gift.submit();
    // (all else that is missing useGift brings one to)
    if (gift.amount === null || gift.amount < 1) {
      amounts.current.querySelector('button').focus({ preventScroll: true });
      amounts.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  return (
    <section ref={ref} className="dana-open-giving" tabIndex={-1} aria-labelledby={titleId ?? `${id}-gift`}>
      {titleId && <p className="dana-open-giving__of t-label" id={titleId} tabIndex={-1}>{words.heading}</p>}
      <form className="dana-open-giving__form" onSubmit={onSubmit} noValidate aria-busy={gift.isSending || undefined} inert={gift.isSending} data-comes="">
        <div className="dana-open-giving__part">
          <h2 className="t-title-s" id={`${id}-gift`}>{words.steps.gift}</h2>
          <Tabs
            className="dana-open-giving__tabs"
            label={words.heading}
            items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))}
            value={gift.tab}
            onChange={(tab) => {
              setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
              gift.setTab(tab);
            }}
          >
            <div className="dana-open-giving__rows">
              <div>
                <InkField id={`${id}-cause`} name="cause" label={words.cause.label} messages={{}}>
                  <select
                    className="t-statement-s"
                    id={`${id}-cause`}
                    value={gift.cause}
                    onChange={(e) => {
                      setLeft(false);
                      gift.setCause(e.target.value);
                    }}
                  >
                    {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
                  </select>
                  <FieldChevron />
                </InkField>
                {isMonthly && isLeft && <p className="dana-open-giving__says t-meta" role="status">{words.cause.onceOnly}</p>}
              </div>
              <div>
                <OpenPick
                  ref={amounts}
                  id={`${id}-amount`}
                  label={words.amount.label}
                  more={isMonthly && words.amount.monthly}
                  items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))}
                  chosen={gift.picked}
                  onChoose={gift.pick}
                  faultId={fault && faultId}
                  large
                />
                {fault && <p className="dana-open-giving__says t-meta" id={faultId} data-wrong="" role="alert">{words.errors.amount[fault]}</p>}
              </div>
              <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={fault === 'least'}>
                <span className="dana-open-giving__rupee t-statement-m" aria-hidden="true">₹</span>
                <input {...gift.ownField} id={`${id}-own`} className="t-statement-m" enterKeyHint="next" aria-describedby={fault && faultId} />
              </InkField>
            </div>
          </Tabs>
          <OpenFold isOpen={isMonthly}>
            <div className="dana-open-giving__long">
              <OpenPick
                id={`${id}-length`}
                label={words.duration.label}
                items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))}
                chosen={gift.months}
                onChoose={gift.setMonths}
              />
              <p className="dana-open-giving__says t-meta">{words.amount.monthlyNote}</p>
            </div>
          </OpenFold>
        </div>
        <div className="dana-open-giving__part">
          <h2 className="t-title-s">{words.steps.details}</h2>
          <div className="dana-open-giving__person">
            <PersonFields id={id} content={words.person} {...gift.details} />
          </div>
          <OpenFold isOpen={gift.receipt.isAsked}>
            <OpenReceipt id={`${id}-receipt`} words={words.receipt} gift={gift} />
          </OpenFold>
          <div className="dana-open-giving__last">
            <p className="dana-open-giving__pause t-highlight">{pause}</p>
            <OpenFold isOpen={gift.amount > 0}>
              <p className="dana-open-giving__line t-statement-s">{giftLine(gift.summary, words)}</p>
            </OpenFold>
            {gift.isFailed && <p className="dana-open-giving__says t-meta" data-wrong="" role="alert">{words.failure}</p>}
            <PanelAction type="submit" face="send" busy={gift.isSending} sending={words.sending} faces={{ send: { label: words.button, icon: <ArrowIcon /> } }} />
            <p className="dana-open-giving__note t-meta">{words.note}</p>
          </div>
        </div>
      </form>
    </section>
  );
}
