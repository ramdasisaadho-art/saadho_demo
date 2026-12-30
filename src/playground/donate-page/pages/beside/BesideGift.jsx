import { useId } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron } from '#forms/fields/InkField.jsx';
import { BesideAmounts } from './BesideAmounts.jsx';
import { BesideCauses } from './BesideCauses.jsx';
import { DRAFTS } from './drafts.js';
import './beside-gift.css';

/**
 * What one gives: once or monthly, what for, how much, and in one line under it how long, or the 80G. Nothing here changes its height: it goes along with
 * the photographs, and on a phone it is far above them then.
 * gift: useBeside;  names: the causes' (namesOf);  note: the 80G line;  children: the button
 */
export function BesideGift({ gift, form, names, note, children }) {
  const id = useId();
  const { amount, duration } = form;
  return (
    <Tabs
      className="beside-gift"
      items={gift.tabs.map((tab) => ({ id: tab, label: <ShortTab name={form.tabs[tab]} /> }))}
      value={gift.tab}
      onChange={gift.setTab}
      label={form.heading}
    >
      <BesideCauses id={id} gift={gift} words={form.cause} names={names} />
      <BesideAmounts id={id} gift={gift} form={form} />
      <div className="beside-gift__line t-body-s">
        {gift.tab === 'monthly' ? (
          <p className="beside-gift__one" key="monthly">
            {amount.monthly}
            <label className="beside-gift__months">
              <span className="visually-hidden">{duration.label}</span>
              <select value={gift.months} onChange={(e) => gift.setMonths(Number(e.target.value))}>
                {Object.entries(duration.options).map(([months, label]) => (
                  <option key={months} value={months}>{label}</option>
                ))}
              </select>
              <span className="beside-gift__chosen t-strong" aria-hidden="true">{DRAFTS.during.replace('{duration}', duration.options[gift.months])}</span>
              <FieldChevron />
            </label>
          </p>
        ) : (
          <p className="beside-gift__one" key="once">{note}</p>
        )}
      </div>
      {children}
    </Tabs>
  );
}

/** The first word of a tab's name, "One-Time", "Monthly"; the rest of it is read out. */
function ShortTab({ name }) {
  const [first, ...rest] = name.split(' ');
  return (
    <>
      {first}
      <span className="visually-hidden"> {rest.join(' ')}</span>
    </>
  );
}
