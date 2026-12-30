import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { cx } from '#lib/cx.js';
import { toPlace } from '../glow/beadScale.js';
import { GlowAmount } from '../glow/GlowAmount.jsx';
import { GlowBead } from '../glow/GlowBead.jsx';
import { GlowChoice } from '../glow/GlowChoice.jsx';
import { GlowFor } from '../glow/GlowFor.jsx';
import { GlowPerson } from '../glow/GlowPerson.jsx';
import { useGlowGiving } from '../glow/useGlowGiving.js';
import { BrightSun } from './BrightSun.jsx';
import { BrightThanks } from './BrightThanks.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-give.css';

/** Nothing is missing any more once it is sent, though the private fields are emptied at that moment */
const sentOf = (gift) => (gift.isDone ? { ...gift, errors: {} } : gift);

/**
 * The giving, by one light: the amount, in the sun that grows with it, and under it what it is for and the bead that draws it; then who gives. When it is
 * received a sun goes up from the button, until all is light (BrightSun), and out of that comes the picture of the thanks (BrightThanks).
 * placeRef: where the page goes when one of its buttons is pressed
 */
export function BrightGive({ words, giving, gift, placeRef }) {
  const { form, prayer } = words;
  const whole = useRef(null);
  const send = useRef(null);
  const { field, choosers, open, setOpen, wasOnce, isAbout, amount, amounts, keepAmount, onTab, onAmount, shut, onSubmit, choices } = useGlowGiving({ words, giving, gift, placeRef });
  // The whole screen is light, and the thanks can take the place of what was written
  const [isLight, setLight] = useState(false);

  // The picture of the thanks is fetched while one writes who one is, and made ready behind the sun: nothing is waited for once all is light
  useEffect(() => {
    if (isAbout) new Image().src = PICTURES.thanks.src;
  }, [isAbout]);

  function onRisen() {
    flushSync(() => setLight(true));
    window.scrollTo({ top: whole.current.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
  }

  function again() {
    flushSync(() => {
      setLight(false);
      gift.again();
    });
    placeRef.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    placeRef.current.focus({ preventScroll: true });
  }

  const sum = (
    <div className="bright-give__sum">
      <GlowAmount
        label={form.amount.label}
        amount={amount}
        field={gift.ownField}
        fieldRef={field}
        light={amount === null ? 0 : toPlace(amount, amounts)}
        still={isAbout}
        describedBy="bright-give-fault"
        onLeft={keepAmount}
      />
      <GlowFor words={words} gift={gift} open={open} onOpen={setOpen} still={isAbout} buttons={choosers} />
      <p className="bright-give__fault t-meta" id="bright-give-fault" aria-live="polite">{gift.errors.amount && form.errors.amount[gift.errors.amount]}</p>
      {isAbout && <button type="button" className="bright-give__edit t-meta t-strong" onClick={gift.back}>{form.edit}</button>}
    </div>
  );

  const asked = (
    <section className="bright-give page-part" aria-labelledby="bright-give-title">
      <div className={cx('bright-give__all', gift.isDone && 'is-going')}>
        <BrightWords className="container bright-give__head">
          <h2 className="bright-title t-title" id="bright-give-title">{prayer.heading}</h2>
          <p className="bright-text t-lede">{prayer.text}</p>
        </BrightWords>

        <form ref={placeRef} className={cx('container bright-give__form', isAbout && 'is-about')} tabIndex={-1} aria-label={form.heading} noValidate onSubmit={onSubmit}>
          {isAbout ? (
            <>
              {sum}
              <div className="bright-give__person">
                <GlowPerson form={form} gift={sentOf(gift)} />
                <div ref={send} className="bright-give__send">
                  <PanelAction
                    type="submit"
                    busy={gift.isSending}
                    sending={form.sending}
                    face="send"
                    faces={{ send: { label: form.button, icon: <ArrowIcon /> } }}
                  />
                </div>
                <p className="bright-give__failure t-body-s" role="alert">{gift.isFailed && form.failure}</p>
                <p className="bright-give__note t-meta">{form.note}</p>
              </div>
            </>
          ) : (
            <Tabs className="bright-give__tabs" label={form.heading} items={gift.tabs.map((id) => ({ id, label: form.tabs[id] }))} value={gift.tab} onChange={onTab}>
              {sum}
              <div className="bright-give__under">
                <div className={cx('bright-give__draw', open && 'is-away')} inert={Boolean(open)}>
                  <GlowBead label={form.amount.label} amount={amount} amounts={amounts} onAmount={onAmount} />
                  <button type="button" className="bright-give__own t-meta" onClick={() => field.current.focus()}>{form.amount.own}</button>
                  <Button type="submit" iconAfter={<ArrowIcon />}>{form.continue}</Button>
                  <p className="bright-give__note t-meta">
                    {gift.tab === 'monthly' ? `${wasOnce ? `${form.cause.onceOnly} ` : ''}${form.amount.monthlyNote}` : words.hero.note}
                  </p>
                </div>
                {choices && (
                  <div className="arrive">
                    <GlowChoice key={open} {...choices} onChoose={(key) => shut(open, () => choices.choose(key))} onClose={() => shut(open)} />
                  </div>
                )}
              </div>
            </Tabs>
          )}
        </form>
      </div>
    </section>
  );

  return (
    <div ref={whole}>
      {!isLight && asked}
      {gift.isDone && <BrightThanks done={form.done} gift={gift} isLight={isLight} onAgain={again} />}
      {gift.isDone && !isLight && <BrightSun from={send} onRisen={onRisen} />}
    </div>
  );
}
