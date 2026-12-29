import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { SLIDES } from './photos.js';
import { useFront } from './useFront.js';
import { WalkButtons } from './WalkButtons.jsx';
import { WalkFrame } from './WalkFrame.jsx';
import '#sections/parts/deck.css';
import './walk-hero.css';

/**
 * The page's opening: a row of photographs one walks past, each with what one gives to under it. The row is the browser's own scroll. The one
 * in front has its words lit; those of the others are there, unlit and out of reach. A press on "Donate…" grows the form out of its photograph.
 * onGift(button, event, { photo, frame });  giftRefs: a ref for each slide's button
 */
export function WalkHero({ words, title, onGift, giftRefs }) {
  const { slides } = words;
  const row = useRef(null);
  const items = useRef([]);
  const frames = useRef([]);
  const { front, goTo } = useFront(row, items, slides.length);

  function onKeyDown(e) {
    if (e.target !== e.currentTarget) return;
    const to = { ArrowRight: front + 1, ArrowLeft: front - 1, Home: 0, End: slides.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  }

  return (
    <section className="dana-walk-hero" aria-label={words.label}>
      <h1 className="visually-hidden">{title}</h1>
      <div className="container">
        <ul ref={row} className="dana-walk-hero__row deck no-bar" tabIndex={0} aria-label={words.label} onKeyDown={onKeyDown} data-nav="picture">
          {slides.map((slide, i) => {
            const photo = SLIDES[slide.key];
            const isFront = i === front;
            return (
              // (a press on a neighbour is an extra for the hand: the dots, the keys and "Swipe" are the ways for everyone)
              <li key={slide.key} ref={(el) => void (items.current[i] = el)} className={cx('dana-walk-slide', isFront && 'is-front')} onClick={isFront ? undefined : () => goTo(i)}>
                <WalkFrame ref={(el) => void (frames.current[i] = el)} className="dana-walk-slide__frame" photo={photo} isLit />
                <div className="dana-walk-slide__words" inert={!isFront}>
                  <h2 className="dana-walk-slide__title t-display">{slide.title}</h2>
                  <p className="dana-walk-slide__line t-lede">
                    {slide.line}
                    {slide.last && ` ${slide.last}`}
                  </p>
                  {slide.facts && <Facts facts={slide.facts} className="dana-walk-slide__facts t-statement-xs" />}
                  <WalkButtons className="dana-walk-slide__buttons" buttons={slide.buttons} giftRef={giftRefs[i]} onGift={(button, e) => onGift(button, e, { photo, frame: frames.current[i] })} />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="dana-walk-hero__foot">
          <p className="dana-walk-hero__note t-body-s">{words.note}</p>
          <SwipeButton label={words.hint} onClick={() => goTo((front + 1) % slides.length)} />
          <CarouselControls
            className="dana-walk-hero__controls"
            labels={slides.map((slide) => slide.title)}
            isOn={(i) => i === front}
            onStep={(dir) => goTo(front + dir)}
            onGo={goTo}
            atStart={front === 0}
            atEnd={front === slides.length - 1}
          />
        </div>
      </div>
    </section>
  );
}
