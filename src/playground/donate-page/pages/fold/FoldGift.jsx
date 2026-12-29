import { InkLine } from '#components/icons/BrushIcons.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import './fold-gift.css';

/*
  What the letter on the page and the open form both ask, drawn once: the heading with the two tabs, what the offering goes to and how much, and
  how long. Nothing here knows which of the two it stands in.
    form: words.form;  gift: useGift's;  slides: useFoldSlides'
*/

/** Words in a row to choose one of, the brush's line under the chosen one. */
function Words({ label, items, value, onChange, className }) {
  return (
    <div className={cx('fold-words', className)} role="group" aria-label={label}>
      {items.map(({ key, name }) => (
        <button key={key} type="button" className="fold-words__one t-meta t-strong" aria-pressed={key === value} onClick={() => onChange(key)}>
          <span className="fold-words__word">
            {name}
            <InkLine />
          </span>
        </button>
      ))}
    </div>
  );
}

/** as: the page's name is said once, on the page; in the form it is only seen */
export function GiftHead({ as: Name = 'p', form, sanskrit, gift, slides, ref }) {
  return (
    <div className="fold-gift__head" ref={ref} data-rise>
      <p className="fold-gift__sanskrit" lang="hi">{sanskrit}</p>
      <Name className="fold-gift__name t-heading">{form.heading}</Name>
      <Words className="fold-gift__tabs" label={form.heading} items={gift.tabs.map((key) => ({ key, name: form.tabs[key] }))} value={gift.tab} onChange={slides.chooseTab} />
    </div>
  );
}

/** ref: round all of it, for what goes along into the form. isFirst: its first amount is where the keyboard begins */
export function GiftChoice({ id, form, gift, slides, isFirst, ref }) {
  const fault = gift.errors.amount;
  return (
    <div className="fold-gift__choice" ref={ref} data-rise>
      <div className="fold-gift__cause t-highlight">
        <InkField id={`${id}-cause`} name="cause" label={form.cause.label} messages={{}}>
          <select id={`${id}-cause`} value={gift.cause} onChange={(e) => slides.chooseCause(e.target.value)}>
            {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
          </select>
          <FieldChevron />
        </InkField>
        <p className={cx('fold-gift__once t-meta', slides.isOnce && 'is-said')} role="status">{slides.isOnce && form.cause.onceOnly}</p>
      </div>
      <div role="group" aria-labelledby={`${id}-amount`} aria-describedby={`${id}-amount-fault`}>
        {/* What is missing takes the place of the name: nothing moves to make room */}
        <div className={cx('fold-gift__label t-meta', fault && 'is-wrong')}>
          <span className="t-strong" id={`${id}-amount`}>{form.amount.label}</span>
          <span className="fold-gift__fault" id={`${id}-amount-fault`} aria-live="polite">{fault && form.errors.amount[fault]}</span>
        </div>
        <div className="fold-gift__amounts">
          {gift.amounts.map((n, i) => (
            <button key={i} type="button" className="fold-gift__amount t-highlight" aria-pressed={gift.picked === n} onClick={() => gift.pick(n)} data-first={isFirst && i === 0 ? '' : undefined}>
              {rupees(n)}
            </button>
          ))}
        </div>
        <div className="fold-gift__own">
          <span className="t-highlight" aria-hidden="true">₹</span>
          <input {...gift.ownField} className={gift.own ? 't-highlight' : 't-body-s'} placeholder={form.amount.own} aria-label={`${form.amount.own} (${form.amount.currency})`} />
          <InkLine className="ink-line--writing" />
        </div>
      </div>
    </div>
  );
}

/** Every month only: for how long, and that it comes on the same date. */
export function GiftLength({ form, giving, gift }) {
  const { label, options } = form.duration;
  return (
    <div className="fold-gift__length" data-rise>
      <p className="fold-gift__label t-meta t-strong">{label}</p>
      <Words label={label} items={giving.durations.map((key) => ({ key, name: options[key] }))} value={gift.months} onChange={gift.setMonths} />
      <p className="fold-gift__note t-meta">{form.amount.monthlyNote}</p>
    </div>
  );
}
