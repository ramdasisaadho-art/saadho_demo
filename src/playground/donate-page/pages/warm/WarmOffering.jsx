import { useState } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import { WarmPick } from './WarmPick.jsx';
import './warm-offering.css';

/**
 * The first step of the giving: once or each month, what for, how much. No amount is chosen beforehand.
 * gift: useGift;  words: words.form;  turn(edit): changes what is on the sheet, which glides to fit it
 */
export function WarmOffering({ id, words, gift, turn }) {
  // One turned to the monthly tab with a cause that is given once only, which is said
  const [isLeft, setLeft] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const { amount: fault } = gift.errors;
  const says = `${id}-amount-says`;

  const onTab = (tab) => turn(() => {
    setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
    gift.setTab(tab);
  });

  return (
    <div data-rise>
      <Tabs className="warm-offering__tabs" label={words.heading} items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))} value={gift.tab} onChange={onTab}>
        <div className="warm-offering">
          <InkField id={`${id}-cause`} name="cause" label={words.cause.label} messages={{}}>
            <select id={`${id}-cause`} className="t-statement-s" value={gift.cause} onChange={(e) => gift.setCause(e.target.value)}>
              {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
            </select>
            <FieldChevron />
          </InkField>
          {isLeft && isMonthly && <p className="warm-offering__says t-meta" role="status">{words.cause.onceOnly}</p>}
          <WarmPick
            label={`${words.amount.label}${isMonthly ? `, ${words.amount.monthly}` : ''}`}
            items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))}
            chosen={gift.picked}
            onChoose={gift.pick}
            describedBy={fault && says}
          />
          {fault && <p className="warm-offering__says warm-offering__fault t-meta" id={says} role="alert">{words.errors.amount[fault]}</p>}
          <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={Boolean(fault)}>
            <span className="warm-offering__rupee" aria-hidden="true">₹</span>
            <input {...gift.ownField} id={`${id}-own`} enterKeyHint="next" aria-describedby={fault && says} />
          </InkField>
          {isMonthly && (
            <div>
              <p className="warm-offering__label t-meta t-strong">{words.duration.label}</p>
              <WarmPick
                label={words.duration.label}
                items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))}
                chosen={gift.months}
                onChoose={gift.setMonths}
              />
              <p className="warm-offering__note t-meta">{words.amount.monthlyNote}</p>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}
