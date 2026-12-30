import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { cx } from '#lib/cx.js';
import { useReadTo } from '#lib/hooks.js';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { toPlace } from './beadScale.js';
import { GlowAmount } from './GlowAmount.jsx';
import { GlowBead } from './GlowBead.jsx';
import { GlowChoice } from './GlowChoice.jsx';
import { GlowDawn } from './GlowDawn.jsx';
import { GlowFor } from './GlowFor.jsx';
import { GlowPerson } from './GlowPerson.jsx';
import { useGlowGiving } from './useGlowGiving.js';
import './glow-give.css';

/**
 * The giving, by one light: the amount. Under it what it is for, and the bead that draws it; then who gives. When it is received the dark goes, and
 * day breaks (GlowDawn).
 * placeRef: where the page goes when one of its buttons is pressed
 */
export function GlowGive({ words, giving, gift, placeRef }) {
  const { form, prayer } = words;
  const whole = useRef(null);
  const night = useRef(null);
  const head = useRef([]);
  const isLit = useReadTo(head, 0.8);
  const { field, choosers, open, setOpen, wasOnce, isAbout, amount, amounts, keepAmount, onTab, onAmount, shut, onSubmit, choices } = useGlowGiving({ words, giving, gift, placeRef });
  const [isDay, setDay] = useState(false);

  // It is received: what was written goes into the dark, and only then does the day begin, at the top of the screen
  useEffect(() => {
    if (!gift.isDone) {
      setDay(false);
      return undefined;
    }
    return onceDone(afterTransitions(night.current, ({ transitionProperty }) => transitionProperty === 'opacity'), () => {
      flushSync(() => setDay(true));
      window.scrollTo({ top: whole.current.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
    });
  }, [gift.isDone]);

  const again = () => {
    flushSync(() => {
      setDay(false);
      gift.again();
    });
    placeRef.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    placeRef.current.focus({ preventScroll: true });
  };

  if (isDay) return <GlowDawn ref={whole} done={form.done} gift={gift} onAgain={again} />;

  const sum = (
    <>
      <GlowAmount
        label={form.amount.label}
        amount={amount}
        field={gift.ownField}
        fieldRef={field}
        light={amount === null ? 0 : toPlace(amount, amounts)}
        still={isAbout}
        describedBy="glow-give-fault"
        // An empty one isn't left behind
        onLeft={keepAmount}
      />
      <GlowFor words={words} gift={gift} open={open} onOpen={setOpen} still={isAbout} buttons={choosers} />
      <p className="glow-give__fault t-meta" id="glow-give-fault" aria-live="polite">{gift.errors.amount && form.errors.amount[gift.errors.amount]}</p>
    </>
  );

  return (
    <section ref={whole} className="glow-give page-part" data-nav="dark" aria-labelledby="glow-give-title">
      <div ref={night} className={cx('glow-give__night', gift.isDone && 'is-going')}>
        <header ref={(el) => (head.current[0] = el)} className={cx('container glow-give__head glow-words', isLit && 'is-lit')}>
          <h2 className="glow-scene__title t-title" id="glow-give-title">{prayer.heading}</h2>
          <p className="glow-scene__text t-lede">{prayer.text}</p>
        </header>

        <form ref={placeRef} className="container glow-give__form" tabIndex={-1} aria-label={form.heading} noValidate onSubmit={onSubmit}>
          {isAbout ? (
            <div className="glow-give__about" key="about">
              {sum}
              <button type="button" className="glow-give__edit t-meta t-strong" onClick={gift.back}>{form.edit}</button>
              <div className="glow-give__person">
                <GlowPerson form={form} gift={gift} />
                <PanelAction
                  type="submit"
                  busy={gift.isSending}
                  sending={form.sending}
                  face="send"
                  faces={{ send: { label: form.button, icon: <ArrowIcon /> } }}
                />
                <p className="glow-give__failure t-body-s" role="alert">{gift.isFailed && form.failure}</p>
                <p className="glow-give__note t-meta">{form.note}</p>
              </div>
            </div>
          ) : (
            <Tabs
              className="glow-give__tabs"
              label={form.heading}
              items={gift.tabs.map((id) => ({ id, label: form.tabs[id] }))}
              value={gift.tab}
              onChange={onTab}
            >
              {sum}
              <div className="glow-give__under">
                <div className={cx('glow-give__draw', open && 'is-away')} inert={Boolean(open)}>
                  <GlowBead label={form.amount.label} amount={amount} amounts={amounts} onAmount={onAmount} />
                  <button type="button" className="glow-give__own t-meta" onClick={() => field.current.focus()}>{form.amount.own}</button>
                  <Button type="submit" iconAfter={<ArrowIcon />}>{form.continue}</Button>
                  <p className="glow-give__note t-meta">
                    {gift.tab === 'monthly' ? `${wasOnce ? `${form.cause.onceOnly} ` : ''}${form.amount.monthlyNote}` : words.hero.note}
                  </p>
                </div>
                {choices && (
                  <div className="glow-give__choice arrive">
                    <GlowChoice
                      key={open}
                      {...choices}
                      onChoose={(key) => shut(open, () => choices.choose(key))}
                      onClose={() => shut(open)}
                    />
                  </div>
                )}
              </div>
            </Tabs>
          )}
        </form>
      </div>
    </section>
  );
}
