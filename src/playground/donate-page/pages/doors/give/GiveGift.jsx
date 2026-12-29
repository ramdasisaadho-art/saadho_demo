import { useId, useState } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../../given/giving.js';
import './give-gift.css';

/** What is given: once or every month, how much, and for how long. No amount is chosen at first, and none says what it buys. */
export function GiveGift({ ref, gift, form }) {
  const id = useId();
  const [isOnceOnly, setOnceOnly] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const fault = form.errors.amount[gift.errors.amount];

  const setTab = (tab) => {
    // A cause that is given once goes on to the general one (useGift), and it is said why
    setOnceOnly(tab === 'monthly' && !gift.summary.cause.monthly);
    gift.setTab(tab);
  };

  return (
    <div ref={ref} className="doors-gift" data-rise>
      <Tabs className="doors-gift__tabs" items={gift.tabs.map((tab) => ({ id: tab, label: form.tabs[tab] }))} value={gift.tab} onChange={setTab} label={form.amount.label}>
        {isMonthly && isOnceOnly && <p className="doors-gift__once t-body-s">{form.cause.onceOnly}</p>}
        <div className="doors-gift__amounts" role="group" aria-label={form.amount.label} aria-describedby={fault ? `${id}-fault` : undefined}>
          {gift.amounts.map((amount, i) => (
            <button key={amount} type="button" className="doors-gift__amount t-highlight" aria-pressed={gift.picked === amount} onClick={() => gift.pick(amount)} data-first={i === 0 ? '' : undefined}>
              {rupees(amount)}
            </button>
          ))}
        </div>
        {fault && <p className="doors-gift__fault t-meta" id={`${id}-fault`} role="alert">{fault}</p>}
        <div className="doors-gift__fields" data-monthly={isMonthly || undefined}>
          <InkField id={`${id}-own`} name="own" label={form.amount.own} messages={{}} error={undefined}>
            <span className="doors-gift__sign" aria-hidden="true">₹</span>
            <input id={`${id}-own`} {...gift.ownField} aria-describedby={fault ? `${id}-fault` : undefined} enterKeyHint="next" />
          </InkField>
          {isMonthly && (
            <InkField id={`${id}-months`} name="months" label={form.duration.label} messages={{}}>
              <select id={`${id}-months`} value={gift.months} onChange={(e) => gift.setMonths(Number(e.target.value))} aria-describedby={`${id}-monthly`}>
                {Object.entries(form.duration.options).map(([months, words]) => <option key={months} value={months}>{words}</option>)}
              </select>
              <FieldChevron />
            </InkField>
          )}
        </div>
        {isMonthly && <p className="doors-gift__monthly t-body-s" id={`${id}-monthly`}>{form.amount.monthlyNote}</p>}
      </Tabs>
    </div>
  );
}
