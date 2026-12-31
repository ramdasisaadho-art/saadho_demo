import { Tabs } from '#components/Tabs.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import './wash-amount.css';

/** One group of choices at a time. The cause list follows the frequency, including the seasonal campaign. */
export function WashAmount({ id, gift, form, durations, change }) {
  const { summary, errors } = gift;
  const amountError = form.errors.amount[errors.amount];
  return (
    <div data-rise>
      <Tabs
        className="wash-amount" label={form.steps.gift}
        items={gift.tabs.map((tab) => ({ id: tab, label: form.tabs[tab] }))}
        value={gift.tab} onChange={(tab) => change(() => gift.setTab(tab))}
      >
        <div className="wash-amount__fields">
          <InkField name="cause" id={`${id}-cause`} label={form.cause.label} messages={{}}>
            <select id={`${id}-cause`} data-first value={gift.cause} onChange={(e) => gift.setCause(e.target.value)}>
              {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
            </select>
            <FieldChevron />
          </InkField>
          {!summary.cause.monthly && <p className="wash-amount__note t-meta">{form.cause.onceOnly}</p>}
          <div data-sheet-field>
            <div id={`${id}-amount`} className="t-meta t-strong">
              {form.amount.label}{summary.monthly && ` ${form.amount.monthly}`}
            </div>
            <div className="wash-amount__picks" role="group" aria-labelledby={`${id}-amount`}>
              {gift.amounts.map((amount) => (
                <button
                  type="button" className="wash-amount__pick t-statement-xs" key={amount}
                  aria-pressed={amount === gift.picked} onClick={() => gift.pick(amount)}
                >
                  {rupees(amount)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <InkField name="own" id={`${id}-own`} label={form.amount.own} messages={{}}>
              <span className="wash-amount__currency" aria-hidden="true">₹</span>
              <input id={`${id}-own`} {...gift.ownField} aria-describedby={`${id}-issue`} />
            </InkField>
            <p className="wash-amount__error t-meta" id={`${id}-issue`} role="alert">{amountError}</p>
          </div>
          {summary.monthly && (
            <>
              <InkField name="months" id={`${id}-months`} label={form.duration.label} messages={{}}>
                <select id={`${id}-months`} value={gift.months} onChange={(e) => gift.setMonths(Number(e.target.value))}>
                  {durations.map((months) => <option key={months} value={months}>{form.duration.options[months]}</option>)}
                </select>
                <FieldChevron />
              </InkField>
              <p className="wash-amount__note t-meta">{form.duration.note} {form.amount.monthlyNote}</p>
            </>
          )}
        </div>
      </Tabs>
    </div>
  );
}
