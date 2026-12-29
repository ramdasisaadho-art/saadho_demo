import { useImperativeHandle, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { SLIDES } from './photos.js';
import { PlacesButtons } from './PlacesButtons.jsx';
import { usePlaces } from './usePlaces.js';
import './places-hero.css';

/** The places, the large one first, by how many photographs there are. */
const PLACES = { 4: ['a', 'b', 'c', 'd'], 3: ['a', 'b', 'd'] };
// How long they change places, in ms: far to go, and softly
const CHANGE = 850;
// From here a finger has swiped, in px
const SWIPE = 40;
/** A name as it stands under a small photograph: "Nitya Dāna, a Monthly Offering" without what follows. */
const short = (title) => title.split(',')[0];

/**
 * The first screen: the page's name, and a photograph for each way of giving, one large and the others small beside it. Pressed, a small one
 * becomes the large one, and all of them go one place on; the words follow. So does "Swipe", and a finger.
 *
 * words: words.hero;  title: the page's name
 * onGift(button, event);  giftRefs: a ref for each slide's button
 * ref: for the giving, whose photographs come from here and go back: { choose(key) shows that slide at once; photographs() { photo, frame } of
 *      each slide, by its key; put(isAway) takes the photographs away, or gives them back }
 */
export function PlacesHero({ words, title, onGift, giftRefs, ref }) {
  const { slides } = words;
  const count = slides.length;
  const places = PLACES[count];
  const [at, setAt] = useState(0);
  const from = useRef(null);
  const atOnce = useRef(false);
  const photos = slides.map(({ key }) => SLIDES[key]);
  const placeOf = (i) => places[(i - at + count) % count];
  const { stage, picture, pictures, place, places: spots } = usePlaces(photos, placeOf, { duration: CHANGE, atOnce, order: (i) => count - ((i - at + count) % count) });

  useImperativeHandle(ref, () => ({
    choose(key) {
      const to = slides.findIndex((slide) => slide.key === key);
      if (to < 0 || to === at) return;
      atOnce.current = true;
      flushSync(() => setAt(to));
    },
    photographs: () => Object.fromEntries(slides.map(({ key }, i) => [key, { photo: photos[i], frame: spots.current[placeOf(i)] }])),
    put: (isAway) => pictures.current.forEach((el) => el && (el.style.visibility = isAway ? 'hidden' : '')),
  }));

  const step = (by) => setAt((now) => (now + by + count) % count);
  const [name, ...rest] = title.split(/(?<=:) /);

  return (
    <section className="places-hero" data-count={count} aria-label={words.label}>
      <h1 className="places-hero__name">
        {name} {rest.length > 0 && <span>{rest.join(' ')}</span>}
      </h1>

      <div
        ref={stage}
        className="places-hero__stage"
        onTouchStart={({ touches: [{ clientX, clientY }] }) => (from.current = { x: clientX, y: clientY })}
        onTouchEnd={({ changedTouches: [{ clientX, clientY }] }) => {
          const x = clientX - from.current.x;
          if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(clientY - from.current.y) * 1.5) step(x < 0 ? 1 : -1);
        }}
      >
        {photos.map((photo, i) => (
          <figure key={photo.name} ref={picture(i)} className={cx('places-hero__photo', `places-hero__photo--${placeOf(i)}`)}>
            <Photo photo={photo} eager fetchPriority={i === 0 ? 'high' : undefined} />
          </figure>
        ))}
        <span ref={place('a')} className="places-hero__place places-hero__place--a" />
        {places.slice(1).map((spot, k) => {
          const there = (at + k + 1) % count;
          return (
            <button key={spot} type="button" className={`places-hero__small places-hero__small--${spot}`} aria-label={slides[there].title} onClick={() => setAt(there)}>
              <span ref={place(spot)} className="places-hero__place" />
              <span className="places-hero__captions t-meta">
                {slides.map((slide, i) => (
                  <span key={slide.key} className={cx('places-hero__caption', i === there && 'is-shown')} aria-hidden="true">{short(slide.title)}</span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="places-hero__words">
        {slides.map((slide, i) => (
          <div key={slide.key} className={cx('places-hero__slide', i === at && 'is-shown')} inert={i !== at}>
            <h2 className="places-hero__title t-title-s">{slide.title}</h2>
            <div className="places-hero__about">
              <p className="t-body">{[slide.line, slide.last].filter(Boolean).join(' ')}</p>
              {slide.facts && <Facts facts={slide.facts} className="places-hero__facts t-statement-xs" />}
            </div>
            <PlacesButtons buttons={slide.buttons} onGift={onGift} giftRef={giftRefs?.[i]} />
          </div>
        ))}
      </div>

      <div className="places-hero__foot">
        <p className="places-hero__note t-meta">{words.note}</p>
        <SwipeButton label={words.hint} onClick={() => step(1)} />
      </div>
      <p className="visually-hidden" aria-live="polite">{slides[at].title}</p>
    </section>
  );
}
