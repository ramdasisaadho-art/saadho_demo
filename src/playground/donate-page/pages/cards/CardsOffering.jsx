import { useState } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import { CardsPick } from './CardsPick.jsx';
import './cards-offering.css';

/**
 * The first card of the giving: once or each month, what for, and how much. No amount is chosen beforehand.
 * gift: useGift;  words: words.form;  turn(edit): changes what is on the sheet, which glides to fit it
 */
export function CardsOffering({ id, words, gift, turn }) {
  // One turned to the monthly tab with a cause that is given once only, which is said
  const [isLeft, setLeft] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const { amount: fault } = gift.errors;
  const says = `${id}-amount-says`;

  const onTab = (tab) =>
    turn(() => {
      setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
      gift.setTab(tab);
    });

  return (
    <div className="dana-cards-offering" data-rise>
      <Tabs items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))} value={gift.tab} onChange={onTab} label={words.heading} className="dana-cards-offering__tabs">
        <div className="dana-cards-offering__asks">
          <InkField id={`${id}-cause`} name="cause" label={words.cause.label} messages={{}}>
            <select id={`${id}-cause`} className="t-statement-s" value={gift.cause} onChange={(e) => gift.setCause(e.target.value)}>
              {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
            </select>
            <FieldChevron />
          </InkField>
          {isLeft && isMonthly && <p className="dana-cards-offering__says t-meta">{words.cause.onceOnly}</p>}
          <CardsPick
            isLarge
            label={`${words.amount.label}${isMonthly ? `, ${words.amount.monthly}` : ''}`}
            items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))}
            chosen={gift.picked}
            onChoose={gift.pick}
            describedBy={says}
          />
          {/* (between the four and one's own: under the last of them the button's foot could cover it) */}
          {fault && <p className="dana-cards-offering__says dana-cards-offering__fault t-meta" id={says} role="alert">{words.errors.amount[fault]}</p>}
          <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={Boolean(fault)}>
            <span className="dana-cards-offering__rupee" aria-hidden="true">₹</span>
            <input {...gift.ownField} id={`${id}-own`} data-own="" enterKeyHint="done" aria-describedby={says} />
          </InkField>
          {isMonthly && (
            <div className="dana-cards-offering__length">
              <p className="dana-cards-offering__name t-meta t-strong">{words.duration.label}</p>
              <CardsPick
                label={words.duration.label}
                items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))}
                chosen={gift.months}
                onChoose={gift.setMonths}
              />
              <p className="dana-cards-offering__says t-meta">{words.amount.monthlyNote}</p>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}
