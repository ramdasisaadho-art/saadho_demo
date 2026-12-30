import { Button } from '#components/Button.jsx';
import { Chip } from '#components/Chip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../given/giving.js';
import './what-you-give.css';

/** One question and its answers, each on a pill: one of them is chosen. */
function Choice({ id, label, options, value, onChange, note }) {
  return (
    <div className="across-choice" role="group" aria-labelledby={id}>
      <p className="across-choice__label t-meta t-strong" id={id}>{label}</p>
      <div className="across-choice__all">
        {options.map((option) => (
          <Chip key={option.is} on={option.is === value} aria-pressed={option.is === value} onClick={() => onChange(option.is)}>{option.name}</Chip>
        ))}
      </div>
      {note && <p className="across-choice__note t-meta">{note}</p>}
    </div>
  );
}

/**
 * The first of the giving's two steps: what for, how much, and every month for how long.
 * onceOnly: there is a cause that can't be given to every month, and it is said
 */
export function WhatYouGive({ id, form, gift, onceOnly }) {
  const isMonthly = gift.tab === 'monthly';
  return (
    <>
      <Choice
        id={`${id}-cause`}
        label={form.cause.label}
        options={gift.causes.map(({ key, name }) => ({ is: key, name }))}
        value={gift.cause}
        onChange={gift.setCause}
        note={isMonthly && onceOnly && form.cause.onceOnly}
      />
      <div>
        <Choice id={`${id}-amount`} label={form.amount.label} options={gift.amounts.map((n) => ({ is: n, name: rupees(n) }))} value={gift.picked} onChange={gift.pick} />
        <div className="across-own">
          <InkField id={`${id}-own`} name="own" label={form.amount.own} messages={{}}>
            <span className="across-own__sign" aria-hidden="true">₹</span>
            <input id={`${id}-own`} type="text" aria-describedby={`${id}-own-wrong`} {...gift.ownField} />
          </InkField>
          <p className="across-own__wrong t-meta" id={`${id}-own-wrong`} aria-live="polite">{form.errors.amount[gift.errors.amount]}</p>
        </div>
      </div>
      {isMonthly && (
        <Choice
          id={`${id}-months`}
          label={form.duration.label}
          options={Object.entries(form.duration.options).map(([months, name]) => ({ is: Number(months), name }))}
          value={gift.months}
          onChange={gift.setMonths}
          note={form.amount.monthlyNote}
        />
      )}
      <Button type="submit" iconAfter={<ArrowIcon />}>{form.continue}</Button>
    </>
  );
}
