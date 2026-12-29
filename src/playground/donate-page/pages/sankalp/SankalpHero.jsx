import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { RowDot } from '#components/icons/RowDot.jsx';
import { cx } from '#lib/cx.js';
import { unfold } from '#lib/unfold.js';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useCentre } from '#sections/Gallery/useCentre.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { SLIDES } from './photos.js';
import { SankalpOffer } from './SankalpOffer.jsx';
import { SankalpPhoto } from './SankalpPhoto.jsx';
import './sankalp-hero.css';

const holds = (gift, { buttons: [{ gift: its }] }) => gift.cause === its.cause && (gift.tab === 'monthly') === its.monthly;

/**
 * The first screen: the sentence, and beside it the plate with the four things one can give to. The two always agree: a plate that has come to rest
 * writes its cause into the sentence, and a cause chosen in the sentence brings its plate. One leads at a time.
 * onGive(el, label): the button was pressed;  buttonRef: it
 */
export function SankalpHero({ words, sanskrit, giving, gift, onGive, buttonRef }) {
  const { hero, form } = words;
  const { slides } = hero;
  const id = useId();
  const row = useRef(null);
  const plates = useRef([]);
  const offer = useRef(null);
  const field = useRef(null);
  const [asking, setAsking] = useState('amount');
  const { at, told, goTo, onKeyDown } = useCentre(row, plates, slides.length);

  const change = (edit) => unfold(offer.current.querySelector('[role="tabpanel"] > :first-child'), () => flushSync(edit));

  // The sentence leads: true while a plate is on its way because of it
  const led = useRef(false);
  useEffect(() => {
    if (told === null) return;
    if (led.current) {
      led.current = false;
      return;
    }
    if (holds(gift, slides[told])) return;
    // (after React is done: the change is measured before and after)
    queueMicrotask(() => {
      change(() => gift.start(slides[told].buttons[0].gift));
      setAsking('amount');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told]);

  const isNew = useRef(true);
  useEffect(() => {
    // (the sentence begins with the first plate)
    if (isNew.current) {
      isNew.current = false;
      return;
    }
    const just = slides.findIndex((slide) => holds(gift, slide));
    const its = just >= 0 ? just : slides.findIndex((slide) => slide.buttons[0].gift.cause === gift.cause);
    if (its < 0 || its === at) return;
    led.current = true;
    goTo(its);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.tab, gift.cause]);

  const byHand = () => {
    led.current = false;
  };
  const faces = Object.fromEntries([...slides.map(({ key, buttons: [{ label }] }) => [key, { label }]), ['own', { label: form.button }]]);
  const face = slides.find((slide) => holds(gift, slide))?.key ?? 'own';

  return (
    <section className="sankalp-hero container" aria-labelledby={`${id}-title`}>
      <div className="sankalp-hero__words" ref={offer}>
        <p className="sankalp-hero__verse" lang="sa">{sanskrit}</p>
        <h1 className="sankalp-hero__title t-heading" id={`${id}-title`}>{form.heading}</h1>
        <SankalpOffer id={`${id}-offer`} className="sankalp-hero__offer" form={form} giving={giving} gift={gift} asking={asking} setAsking={setAsking} change={change} fieldRef={field} />
        <div className="sankalp-hero__call">
          <Button ref={buttonRef} className="sankalp-hero__button" faces={faces} face={face} aria-haspopup="dialog" onClick={(e) => onGive(e, faces[face].label)} />
          <p className="sankalp-hero__note t-body-s">{hero.note}</p>
        </div>
      </div>

      <div className="sankalp-hero__plate" role="group" aria-label={hero.label}>
        <ol className="sankalp-hero__row no-bar" ref={row} tabIndex={0} aria-label={hero.label} onKeyDown={(e) => { byHand(); onKeyDown(e); }} onPointerDown={byHand} onWheel={byHand}>
          {slides.map((slide, i) => (
            <li key={slide.key} className="sankalp-hero__slide" ref={(el) => (plates.current[i] = el)}>
              <SankalpPhoto photo={SLIDES[slide.key]} eager />
            </li>
          ))}
        </ol>
        <div className="sankalp-hero__leaf">
          <SwipeButton label={hero.hint} onClick={() => { byHand(); goTo((at + 1) % slides.length); }} />
          <div className="sankalp-hero__dots">
            {slides.map(({ key, title }, i) => (
              <button key={key} type="button" className="sankalp-hero__dot" aria-label={title} aria-current={i === at ? 'true' : undefined} onClick={() => { byHand(); goTo(i); }}>
                <RowDot active={i === at} />
              </button>
            ))}
          </div>
        </div>
        <GalleryStatus photos={slides.map(({ title }) => ({ caption: title }))} told={told} />
      </div>

      <div className="sankalp-hero__captions">
        {slides.map((slide, i) => (
          <div key={slide.key} className={cx('sankalp-hero__caption', i === at && 'is-on')} inert={i !== at}>
            <h2 className="t-heading">{slide.title}</h2>
            <p className="t-body-s">{slide.lineOr ?? slide.line} {slide.last}</p>
            {slide.facts && <Facts facts={slide.facts} className="t-body-s" />}
            {slide.buttons.filter(({ to }) => to).map(({ label, to }) => <Button key={label} variant="text" href={to}>{label}</Button>)}
          </div>
        ))}
      </div>
    </section>
  );
}
