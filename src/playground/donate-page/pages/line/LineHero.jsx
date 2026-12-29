import { useEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { RowDot } from '#components/icons/RowDot.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { LineOffer } from './LineOffer.jsx';
import { LineScene } from './LineScene.jsx';
import { SLIDES, THANKS } from './photos.js';
import '#sections/parts/carousel-controls.css';
import './line-hero.css';

/** The first sentence, and what follows it, which a phone sets under the line. */
const sentences = (text) => text.match(/^(.*?[.!?])(?:\s+(.*))?$/).slice(1);
/** How far a finger goes across to mean the next, in px. */
const SWIPE = 44;

/**
 * The page's opening: one large photograph from edge to edge, and across its lower edge the line. The photograph, its words and the line always speak of
 * the same thing, whichever of them one has changed.
 * gift: useGift, this line's own;  form: words.form;  prayer: words.prayer;  onSheet(anchor): on a phone;  buttonRef: to the line's button
 */
export function LineHero({ words, form, prayer, gift, onSheet, buttonRef }) {
  const { slides } = words;
  const [isOpen, setOpen] = useState(false);
  // One turned to the monthly tab with a cause that is given once only (useGift then takes the general one)
  const [isLeft, setLeft] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const at = Math.max(0, slides.findIndex(({ key }) => key === (gift.cause === 'general' ? 'monthly' : gift.cause)));
  // An offering for everything, given once, has the last slide's photograph and words of its own
  const all = [...slides, { key: 'general', title: gift.causes.find(({ key }) => key === 'general').name, line: sentences(form.note)[0], buttons: [prayer.button] }];
  const shown = gift.cause === 'general' && !isMonthly ? slides.length : at;
  const { key, buttons } = all[shown];
  const photo = (gift.isDone && THANKS[gift.cause]) || SLIDES[key];
  const isQuiet = isOpen || gift.isDone;

  // The others are there by the time one asks for them
  useEffect(() => {
    const later = setTimeout(() => slides.forEach((slide) => { new Image().src = SLIDES[slide.key].src; }), 1500);
    return () => clearTimeout(later);
  }, [slides]);

  function go(to) {
    if (isQuiet) return;
    const { gift: asked } = slides[(to + slides.length) % slides.length].buttons[0];
    setLeft(false);
    // (who has turned to the monthly tab stays there where it can be)
    const canStay = isMonthly && gift.causes.some((cause) => cause.key === asked.cause);
    gift.start({ ...asked, monthly: asked.monthly || canStay });
  }

  const finger = useRef(null);
  const onTouchStart = (e) => void (finger.current = e.touches.length === 1 && [e.touches[0].clientX, e.touches[0].clientY]);
  function onTouchEnd(e) {
    if (!finger.current) return;
    const [x, y] = [e.changedTouches[0].clientX - finger.current[0], e.changedTouches[0].clientY - finger.current[1]];
    if (Math.abs(x) > SWIPE && Math.abs(x) > 1.6 * Math.abs(y)) go(at + (x < 0 ? 1 : -1));
  }

  const more = (slide) => slide.buttons.find((button) => button.to);
  return (
    <section className="line-hero" aria-label={words.label} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* (a press on the photograph is an extra for the hand: the dots, the line and "Swipe" are the ways for everyone) */}
      <LineScene className="line-hero__scene" photo={photo} isSoft={isOpen && !gift.isDone} isLit={gift.isDone} data-nav="dark" onClick={() => go(at + 1)} />
      <div className="container line-hero__words" data-quiet={isQuiet || undefined} inert={isQuiet} data-nav="dark">
        <h1 className="line-hero__name t-heading">{form.heading}</h1>
        <div className="line-hero__slides">
          {all.map((slide, i) => {
            const [first, rest] = sentences(slide.line);
            return (
              <div key={slide.key} className={cx('line-hero__slide', i === shown && 'is-on')} inert={i !== shown}>
                <h2 className="line-hero__title t-display">{slide.title}</h2>
                <p className="line-hero__line t-lede">
                  {first}
                  <span className="line-hero__wide"> {rest} {slide.last}</span>
                </p>
                {slide.facts && <Facts facts={slide.facts} className="line-hero__facts line-hero__wide t-statement-xs" />}
                {more(slide) && <Button variant="text" className="line-hero__more line-hero__wide" href={more(slide).to}>{more(slide).label}</Button>}
              </div>
            );
          })}
        </div>
      </div>
      <div className="container line-hero__foot">
        <div className="line-hero__turn" data-quiet={isQuiet || undefined} inert={isQuiet}>
          <div className="carousel-controls__dots">
            {slides.map((slide, i) => (
              <button key={slide.key} type="button" className="carousel-controls__dot" aria-label={slide.title} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
                <RowDot active={i === at} />
              </button>
            ))}
          </div>
          <SwipeButton label={words.hint} onClick={() => go(at + 1)} />
        </div>
        <LineOffer
          id="line-hero-form"
          gift={gift}
          words={form}
          pause={prayer.pause}
          labels={all.map((slide) => slide.buttons[0].label)}
          label={buttons[0].label}
          isOpen={isOpen}
          onOpenChange={setOpen}
          onSheet={onSheet}
          buttonRef={buttonRef}
          onCause={(cause) => {
            setLeft(false);
            gift.setCause(cause);
          }}
          onTab={(tab) => {
            setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
            gift.setTab(tab);
          }}
        />
        {/* What stands on the photograph where it is wide, and has no room there on a phone */}
        <div className="line-hero__under" data-quiet={gift.isDone || undefined}>
          {all.map((slide, i) => {
            const rest = [sentences(slide.line)[1], slide.last].filter(Boolean).join(' ');
            return (
              <div key={slide.key} className={cx('line-hero__slide', i === shown && 'is-on')} inert={i !== shown}>
                {slide.facts && <Facts facts={slide.facts} className="t-statement-xs" />}
                {rest && <p className="line-hero__rest t-body-s">{rest}</p>}
                {more(slide) && <Button variant="text" className="line-hero__more" href={more(slide).to}>{more(slide).label}</Button>}
              </div>
            );
          })}
        </div>
        <p className="line-hero__note t-meta" role="status">
          <span key={String(isMonthly && isLeft)} className="arrive">{isMonthly && isLeft ? form.cause.onceOnly : words.note}</span>
        </p>
      </div>
    </section>
  );
}
