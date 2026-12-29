import { useEffect, useId, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { DanaBar } from '../../given/DanaBar.jsx';
import { Facts } from '../../given/Facts.jsx';
import { rupees } from '../../given/giving.js';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { WinterCap } from '../../given/WinterCap.jsx';
import { WinterSocks } from '../../given/WinterSocks.jsx';
import { useGift } from '../../given/useGift.js';
import './plain.css';

/** Everything the ground holds, bare and in order: to see that it holds. Deleted once the pages are made. */
export default function Plain({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form, extra } = words;
  const gift = useGift(giving);
  const id = useId();
  const formRef = useRef(null);
  const first = useRef(null);
  const lastOne = useRef(null);
  const slideAt = useRef(0);
  // "Swipe →" brings the next slide; the bare page has them all, one under another, so it goes to it
  const swipe = () => {
    slideAt.current = (slideAt.current + 1) % hero.slides.length;
    document.getElementById(`${id}-slide-${slideAt.current}`)?.scrollIntoView({ behavior: 'instant', block: 'center' });
  };
  const press = (button) => {
    gift.start(button.gift);
    formRef.current?.scrollIntoView({ behavior: 'instant' });
  };
  // `ref` goes to the first button of the list
  const buttons = (list, ref) => list.map((button, i) => <GiftButton key={button.label} button={button} onGift={press} buttonRef={i === 0 ? ref : undefined} />);

  return (
    <main className="donate-plain container">
      <section className="donate-plain__part">
        <SwipeButton label={hero.hint} onClick={swipe} />
        <ul className="donate-plain__list">
          {hero.slides.map((slide, at) => (
            <li key={slide.key} id={`${id}-slide-${at}`}>
              <h2 className="t-title">{slide.title}</h2>
              <p className="t-lede">{slide.line}</p>
              {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
              {slide.last && <p className="t-body">{slide.last}</p>}
              {slide.facts && <Facts facts={slide.facts} className="t-body-s" />}
              <p>
                {buttons(slide.buttons, at === 0 ? first : undefined)}
              </p>
            </li>
          ))}
        </ul>
        <p className="t-body-s">{hero.note}</p>
      </section>

      <section className="donate-plain__part">
        <p className="t-label">{dana.sanskrit}</p>
        <p className="t-label">{dana.eyebrow}</p>
        <h2 className="t-title">{dana.heading}</h2>
        <Quoted quote={dana.quote} />
        <p className="t-lede">{dana.intro}</p>
        <ul className="donate-plain__list">
          {dana.items.map(({ title, hindi, text }) => (
            <li key={title}>
              <h3 className="t-heading">
                {title} ({hindi})
              </h3>
              <p className="t-body">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="donate-plain__part">
        <p className="t-label">{streams.eyebrow}</p>
        <h2 className="t-title">{streams.heading}</h2>
        <p className="t-lede">{streams.intro}</p>
        {streams.groups.map((group) => (
          <div key={group.title}>
            <h3 className="t-heading">{group.title}</h3>
            <ul className="donate-plain__list">
              {group.items.map(({ title, text }) => (
                <li key={title}>
                  <h4 className="t-heading-s">{title}</h4>
                  <p className="t-body">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {winter && (
        <section className="donate-plain__part" id="winter">
          <p className="t-label">{winter.pill}</p>
          <h2 className="t-title">{winter.heading}</h2>
          <p className="t-body">{winter.text}</p>
          <ul className="donate-plain__list">
            {winter.cards.map((card, i) => (
              <li key={card} className="t-heading-s donate-plain__card">
                {i === 0 ? <WinterCap className="donate-plain__drawing" /> : <WinterSocks className="donate-plain__drawing" />}
                {card}
              </li>
            ))}
          </ul>
          <Facts facts={winter.facts} className="t-body-s" />
          <p>
            {buttons(winter.buttons)}
          </p>
        </section>
      )}

      <section className="donate-plain__part">
        <p className="t-label">{nitya.eyebrow}</p>
        <h2 className="t-title">{nitya.heading}</h2>
        <Quoted quote={nitya.quote} />
        <p className="t-body">{nitya.text}</p>
        {buttons([nitya.button])}
      </section>

      <section className="donate-plain__part">
        <h2 className="t-title">{fires.heading}</h2>
        <p className="t-body">{fires.text}</p>
      </section>

      <section className="donate-plain__part">
        <h2 className="t-title">{prayer.heading}</h2>
        <p className="t-body">{prayer.text}</p>
        {buttons([prayer.button], lastOne)}
      </section>

      <section className="donate-plain__part">
        <p className="t-label">{bar.label}</p>
        <p className="t-body">{bar.line}</p>
        {buttons([bar.button])}
      </section>

      <section className="donate-plain__part">
        <p className="t-body">{extra.annadanam}</p>
      </section>

      <section className="donate-plain__part" ref={formRef}>
        <h2 className="t-title">{form.heading}</h2>
        {gift.isDone ? <Thanks gift={gift} form={form} /> : <BareForm gift={gift} form={form} id={id} />}
      </section>

      <DanaBar bar={bar} onGift={press} after={first} last={lastOne} />
    </main>
  );
}

/** A button of the page's words: it opens the giving, or leads away. */
function GiftButton({ button, onGift, buttonRef }) {
  return button.gift ? <Button ref={buttonRef} onClick={() => onGift(button)}>{button.label}</Button> : <Button href={button.to}>{button.label}</Button>;
}

const Quoted = ({ quote }) => (
  <p className="t-body">
    “{quote.text}” — {quote.name}
  </p>
);

function Thanks({ gift, form }) {
  const title = useRef(null);
  useEffect(() => title.current?.focus(), []);
  const { cause, amount, monthly } = gift.summary;
  return (
    <div className="donate-plain__form" role="status">
      <h3 className="t-heading" tabIndex={-1} ref={title}>{form.done.title}</h3>
      <p className="t-body">{monthly ? form.done.monthly : form.done.text}</p>
      <p className="t-body-s">{cause.name} · {rupees(amount)}{monthly && ` ${form.amount.monthly}`}</p>
      <Button onClick={gift.again}>{form.done.again}</Button>
    </div>
  );
}

/** A form on useGift with nothing designed: every field the ground can ask for, in the order they appear. */
function BareForm({ gift, form, id }) {
  const { receipt, errors } = gift;
  const say = (code, words) => code && <span className="t-body-s donate-plain__error" role="alert">{words[code]}</span>;
  return (
    <form
      className="donate-plain__form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        gift.submit();
      }}
    >
      <div role="tablist" aria-label={form.heading}>
        {gift.tabs.map((tab) => (
          <button key={tab} type="button" role="tab" aria-selected={gift.tab === tab} onClick={() => gift.setTab(tab)}>
            {form.tabs[tab]}
          </button>
        ))}
      </div>

      <fieldset>
        <legend className="t-label">{form.cause.label}</legend>
        {gift.causes.map(({ key, name }) => (
          <label key={key}>
            <input type="radio" name={`${id}-cause`} checked={gift.cause === key} onChange={() => gift.setCause(key)} /> {name}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className="t-label">
          {form.amount.label}
          {gift.tab === 'monthly' && ` (${form.amount.monthly})`}
        </legend>
        {gift.amounts.map((n) => (
          <button key={n} type="button" aria-pressed={gift.picked === n} onClick={() => gift.pick(n)}>
            {rupees(n)}
          </button>
        ))}
        <label>
          {form.amount.own} ({form.amount.currency}) <input {...gift.ownField} aria-label={form.amount.own} />
        </label>
        {say(errors.amount, form.errors.amount)}
        {gift.tab === 'monthly' && <p className="t-body-s">{form.amount.monthlyNote}</p>}
      </fieldset>

      {gift.tab === 'monthly' && (
        <div>
          <label className="t-label" htmlFor={`${id}-months`}>{form.duration.label}</label>
          <select id={`${id}-months`} value={gift.months} onChange={(e) => gift.setMonths(Number(e.target.value))}>
            {Object.entries(form.duration.options).map(([months, label]) => (
              <option key={months} value={months}>{label}</option>
            ))}
          </select>
          <p className="t-body-s">{form.duration.note}</p>
        </div>
      )}

      <PersonFields id={id} content={form.person} {...gift.details} />

      {receipt.isAsked && (
        <fieldset>
          <legend className="t-label">{form.receipt.question}</legend>
          <label>
            <input ref={receipt.refs.receipt} type="radio" name={`${id}-receipt`} checked={receipt.wants === true} onChange={() => receipt.choose(true)} /> {form.receipt.yes}
          </label>
          <label>
            <input type="radio" name={`${id}-receipt`} checked={receipt.wants === false} onChange={() => receipt.choose(false)} /> {form.receipt.no}
          </label>
          {say(errors.receipt, { missing: form.receipt.missing })}
          {receipt.needsDetails && (
            <>
              <label className="donate-plain__field">
                <span className="t-label">{form.receipt.taxId.label}</span>
                <input {...receipt.taxIdField} />
                <span className="t-body-s">{form.receipt.taxId.reason}</span>
                {say(errors.taxId, form.receipt.taxId)}
              </label>
              <label className="donate-plain__field">
                <span className="t-label">{form.receipt.address.label}</span>
                <textarea {...receipt.addressField} rows={3} />
                <span className="t-body-s">{form.receipt.address.reason}</span>
                {say(errors.address, form.receipt.address)}
              </label>
            </>
          )}
        </fieldset>
      )}

      <Button type="submit" disabled={gift.isSending}>{gift.isSending ? form.sending : form.button}</Button>
      {gift.isFailed && <p className="t-body-s" role="alert">{form.failure}</p>}
      <p className="t-body-s">{form.note}</p>
    </form>
  );
}
