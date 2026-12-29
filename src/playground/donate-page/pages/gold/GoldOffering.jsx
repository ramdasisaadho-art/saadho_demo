import { useRef, useState } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import { GoldChoices } from './GoldChoices.jsx';
import './gold-offering.css';

/** The form's first step: one time or monthly, what it is for, how much, and monthly for how long. turn(edit, leaving): changes the sheet (GoldForm) */
export function GoldOffering({ id, words, gift, turn }) {
  const monthly = gift.tab === 'monthly';
  const length = useRef(null);
  // One turned to the monthly tab with a cause that is given once only (useGift then takes the general one)
  const [isLeft, setLeft] = useState(false);
  const fault = gift.errors.amount;

  function setTab(tab) {
    if (tab === gift.tab) return;
    const leaves = tab === 'monthly' && !gift.summary.cause.monthly;
    turn(
      () => {
        setLeft(leaves);
        gift.setTab(tab);
      },
      monthly ? [...length.current.querySelectorAll('[data-rise]')] : [],
    );
  }

  return (
    <div data-rise>
      <Tabs className="dana-gold-offering__tabs" label={words.heading} items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))} value={gift.tab} onChange={setTab}>
        <InkField id={`${id}-cause`} name="cause" label={words.cause.label} messages={{}}>
          <select
            className="dana-gold-offering__cause t-statement-s"
            id={`${id}-cause`}
            value={gift.cause}
            onChange={(e) => {
              setLeft(false);
              gift.setCause(e.target.value);
            }}
            data-first=""
          >
            {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
          </select>
          <FieldChevron />
        </InkField>
        {monthly && isLeft && words.cause.onceOnly && <p className="dana-gold-offering__note t-meta" role="status">{words.cause.onceOnly}</p>}
        <div className="dana-gold-offering__part">
          <GoldChoices
            key={gift.tab}
            id={`${id}-amount`}
            label={words.amount.label}
            more={monthly && words.amount.monthly}
            items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))}
            chosen={gift.picked}
            onChoose={gift.pick}
            describedBy={fault && `${id}-amount-fault`}
            large
          />
          {fault && <p className="dana-gold-offering__fault t-meta" id={`${id}-amount-fault`} role="alert">{words.errors.amount[fault]}</p>}
        </div>
        <div className="dana-gold-offering__own">
          <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={fault === 'least'}>
            <span className="dana-gold-offering__rupee" aria-hidden="true">₹</span>
            <input {...gift.ownField} id={`${id}-own`} data-own="" enterKeyHint="next" aria-describedby={fault && `${id}-amount-fault`} />
          </InkField>
        </div>
        {monthly && (
          <div ref={length} className="dana-gold-offering__part">
            <GoldChoices
              id={`${id}-length`}
              label={words.duration.label}
              items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))}
              chosen={gift.months}
              onChoose={gift.setMonths}
            />
            <p className="dana-gold-offering__note t-meta" data-rise>{words.amount.monthlyNote}</p>
          </div>
        )}
      </Tabs>
    </div>
  );
}
