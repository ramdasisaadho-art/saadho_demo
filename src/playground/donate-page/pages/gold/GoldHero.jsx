import { useRef, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { GoldButtons } from './GoldButtons.jsx';
import { photo } from './photos.js';
import './gold-hero.css';

/** What one can give to, small: by the key of its slide. */
const SMALL = {
  winter: photo('seva-walkers', '30% 70%'),
  annadanam: photo('seva-meal-hands', '20% 60%'),
  ashram: photo('ashram-hall', '62% 48%'),
  monthly: photo('pouring', '46% 30%'),
};

// A finger has swiped: this far across (px), and at least twice as far as up or down
const SWIPED = 44;

/**
 * The first screen: the page's name and, under it, one of the things one can give to. The large photograph stays; only the words change, by a press
 * on a small photograph, by "Swipe", or by a finger. Never by themselves.
 */
export function GoldHero({ title, words, onGift, giftRefs }) {
  const { slides } = words;
  const [on, setOn] = useState(0);
  const touch = useRef(null);
  const step = (by) => setOn((on + by + slides.length) % slides.length);
  // "Dāna:" stands on a line of its own
  const [first, ...rest] = title.split(' ');

  function onTouchEnd(e) {
    const { clientX, clientY } = e.changedTouches[0];
    const x = clientX - touch.current.x;
    if (Math.abs(x) > SWIPED && Math.abs(x) > 2 * Math.abs(clientY - touch.current.y)) step(x < 0 ? 1 : -1);
  }

  return (
    <div
      className="dana-gold-hero"
      onTouchStart={({ touches: [{ clientX: x, clientY: y }] }) => {
        touch.current = { x, y };
      }}
      onTouchEnd={onTouchEnd}
    >
      <h1 className="dana-gold-hero__title t-display">
        {first} <span>{rest.join(' ')}</span>
      </h1>
      <div className="dana-gold-hero__slides">
        {slides.map((slide, i) => (
          <div key={slide.key} className={cx('dana-gold-slide', i === on && 'is-on')} inert={i !== on}>
            <h2 className="dana-gold-slide__title t-title-s">{slide.title}</h2>
            <p className="dana-gold-slide__line t-body">
              {slide.line}
              {slide.last && ` ${slide.last}`}
            </p>
            {slide.facts && <Facts facts={slide.facts} className="dana-gold-slide__facts t-statement-xs" />}
            <GoldButtons className="dana-gold-slide__buttons" buttons={slide.buttons} giftRef={giftRefs[i]} onGift={onGift} />
          </div>
        ))}
      </div>
      <div className="dana-gold-hero__foot">
        <div className="dana-gold-hero__more">
          <p className="t-body-s">{words.note}</p>
          <SwipeButton className="dana-gold-hero__swipe" label={words.hint} onClick={() => step(1)} />
        </div>
        <div className="dana-gold-hero__strip" role="group" aria-label={words.label} style={{ '--dana-gold-on': on, '--dana-gold-n': slides.length }}>
          <i className="dana-gold-hero__line" aria-hidden="true" />
          {slides.map((slide, i) => (
            <button key={slide.key} type="button" className="dana-gold-pick" aria-current={i === on || undefined} onClick={() => setOn(i)}>
              <span className="dana-gold-pick__photo">
                <Photo photo={{ ...SMALL[slide.key], alt: '' }} eager />
              </span>
              <span className="dana-gold-pick__name t-statement-xs">{slide.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
