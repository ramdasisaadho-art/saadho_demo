import { Tabs } from '#components/Tabs.jsx';
import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import './gift-choice.css';

/** "Monthly Offering (Nitya Dāna)": the name, and what stands in brackets after it. */
const [NAME, BESIDE] = [/ \([^)]*\)/, /\(([^)]*)\)/];

/** Once or every month, what for, how much, and for how long. */
export function GiftChoice({ id, gift, words }) {
  const isMonthly = gift.tab === 'monthly';
  const beside = words.tabs[gift.tab].match(BESIDE)?.[1];
  const fault = words.errors.amount[gift.errors.amount];
  return (
    <Tabs className="day-tabs" items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab].replace(NAME, '') }))} value={gift.tab} onChange={gift.setTab} label={words.heading}>
      <div className="day-choice">
        {beside && <p className="day-choice__beside t-heading-l">{beside}</p>}
        <fieldset>
          <legend className="t-meta t-strong">{words.cause.label}</legend>
          <div className="day-choice__causes">
            {gift.causes.map(({ key, name }) => (
              <label key={key} className="day-choice__cause t-statement-s">
                <input type="radio" name={`${id}-cause`} checked={gift.cause === key} onChange={() => gift.setCause(key)} />
                <ChoiceIcon either />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset aria-describedby={`${id}-own-error`}>
          <legend className="t-meta t-strong">
            {words.amount.label}
            {isMonthly && `, ${words.amount.monthly}`}
          </legend>
          <div className="day-choice__amounts">
            {gift.amounts.map((n) => (
              <button key={n} type="button" className="day-choice__amount t-heading" aria-pressed={gift.picked === n} onClick={() => gift.pick(n)}>
                {rupees(n)}
              </button>
            ))}
          </div>
          <div className="day-choice__own">
            <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={words.errors.amount} error={fault}>
              <span className="day-choice__rupee" aria-hidden="true">₹</span>
              <input id={`${id}-own`} aria-describedby={`${id}-own-error`} {...gift.ownField} />
            </InkField>
          </div>
        </fieldset>
        {isMonthly && (
          <fieldset>
            <legend className="t-meta t-strong">{words.duration.label}</legend>
            <div className="day-choice__months">
              {Object.entries(words.duration.options).map(([months, label]) => (
                <button key={months} type="button" className="day-choice__amount t-body-s" aria-pressed={gift.months === Number(months)} onClick={() => gift.setMonths(Number(months))}>
                  {label}
                </button>
              ))}
            </div>
            <p className="day-choice__note t-body-s">{words.amount.monthlyNote}</p>
          </fieldset>
        )}
      </div>
    </Tabs>
  );
}
