import { useState } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import { NearPick } from './NearPick.jsx';
import './near-offering.css';

/** Once or each month, what for, how much. No amount is chosen beforehand. gift: useGift;  words: words.form;  amounts: a ref to where one chooses how much */
export function NearOffering({ id, words, gift, amounts }) {
  // One turned to the monthly tab with a cause that is given once only, which is said
  const [isLeft, setLeft] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const { amount: fault } = gift.errors;
  const says = `${id}-amount-says`;
  const named = (entries) => entries.map(([key, name]) => ({ key, name }));

  function onTab(tab) {
    setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
    gift.setTab(tab);
  }

  return (
    <Tabs className="near-offering__tabs" label={words.heading} items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))} value={gift.tab} onChange={onTab}>
      <div className="near-offering">
        <div>
          <NearPick two label={words.cause.label} items={gift.causes} chosen={gift.cause} onChoose={gift.setCause} />
          {isLeft && isMonthly && <p className="near-offering__says t-meta" role="status">{words.cause.onceOnly}</p>}
        </div>
        <div>
          <NearPick
            ref={amounts}
            label={words.amount.label}
            note={isMonthly && `, ${words.amount.monthly}`}
            items={named(gift.amounts.map((amount) => [amount, rupees(amount)]))}
            chosen={gift.picked}
            onChoose={gift.pick}
            describedBy={fault && says}
          />
          {fault && <p className="near-offering__says near-offering__fault t-meta" id={says} role="alert">{words.errors.amount[fault]}</p>}
        </div>
        <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={Boolean(fault)}>
          <span className="near-offering__rupee" aria-hidden="true">₹</span>
          <input {...gift.ownField} id={`${id}-own`} enterKeyHint="next" aria-describedby={fault && says} />
        </InkField>
        {isMonthly && (
          <div>
            <NearPick label={words.duration.label} items={named(Object.entries(words.duration.options)).map(({ key, name }) => ({ key: Number(key), name }))} chosen={gift.months} onChoose={gift.setMonths} />
            <p className="near-offering__says t-meta">{words.amount.monthlyNote}</p>
          </div>
        )}
      </div>
    </Tabs>
  );
}
