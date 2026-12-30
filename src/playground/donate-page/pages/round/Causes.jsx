import { useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Turns } from '#components/Turns.jsx';
import { PICTURES } from './pictures.js';
import { RoundPhoto } from './RoundPhoto.jsx';
import { useGoesRound } from './useGoesRound.js';
import { useSwipe } from './useSwipe.js';
import './causes.css';

/** Where each stands, counted from the chosen one: 0, to its right 1, 2, …, to its left -1, … */
const placeOf = (i, chosen, count) => {
  const on = (i - chosen + count) % count;
  return on > count / 2 ? on - count : on;
};

/** A name of two parts is said in two voices: "Nitya Dāna," and "a Monthly Offering". */
function Title({ as: Tag, title }) {
  const [name, second] = title.split(/(?<=,) /);
  return (
    <Tag className="round-says__title t-display">
      {name}
      {second && ' '}
      {second && <span className="round-says__second t-title-s">{second}</span>}
    </Tag>
  );
}

/**
 * The first screen: what one can give to, as round photographs on the ring, the chosen one large, and its words. Another one is chosen by a press, by the arrow
 * keys, or on a phone by a finger going across; the pictures then go round until it is in its place.
 * children: the ring they lie on
 */
export function Causes({ label, note, slides, children }) {
  const id = useId();
  const [key, setKey] = useState(slides[0].key);
  const chosen = Math.max(0, slides.findIndex((slide) => slide.key === key));
  const { circle, remember } = useGoesRound(chosen);
  const tabs = useRef([]);
  const count = slides.length;
  const choose = (i) => {
    if (i === chosen) return;
    remember();
    setKey(slides[i].key);
  };
  const goOn = (by) => (chosen + by + count) % count;
  const swipes = useSwipe((by) => choose(goOn(by)));

  const onKeyDown = (e) => {
    const to = { ArrowRight: goOn(1), ArrowLeft: goOn(-1), Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose(to);
    tabs.current[to].focus({ preventScroll: true });
  };
  const places = slides.map((slide, i) => ({ slide, i, place: placeOf(i, chosen, count) }));

  return (
    <section className="round-causes" aria-label={label}>
      <div ref={circle} className="round-causes__circle" data-count={count} {...swipes}>
        {children}
        <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
          {places.map(({ slide, i, place }) => (
            <button
              key={slide.key}
              ref={(el) => (tabs.current[i] = el)}
              type="button"
              role="tab"
              id={`${id}-${slide.key}`}
              className="round-causes__picture"
              data-place={place}
              data-goes-round
              aria-label={slide.title}
              aria-selected={i === chosen}
              aria-controls={`${id}-${slide.key}-says`}
              tabIndex={i === chosen ? 0 : -1}
              onClick={() => choose(i)}
            >
              <RoundPhoto picture={PICTURES[slide.key]} eager />
            </button>
          ))}
        </div>
        {/* The names stand at their places, and turn there; the pictures say them to whoever hears the page */}
        {places
          .filter(({ place }) => place !== 0)
          .sort((one, other) => one.place - other.place)
          .map(({ slide, i, place }) => (
            <span key={place} className="round-causes__name t-statement-s" data-place={place} aria-hidden="true" onClick={() => choose(i)}>
              <Turns is={slide.key} wide>
                {slide.title}
              </Turns>
            </span>
          ))}
      </div>
      <div className="round-says" {...swipes}>
        {slides.map((slide, i) => (
          <div
            key={slide.key}
            role="tabpanel"
            id={`${id}-${slide.key}-says`}
            aria-labelledby={`${id}-${slide.key}`}
            className={cx('round-says__one', i === chosen && 'is-on')}
            inert={i !== chosen}
          >
            <Title as={i === 0 ? 'h1' : 'h2'} title={slide.title} />
            <p className="round-says__line t-body-l">{slide.line}</p>
            <div className="round-says__buttons">
              {slide.buttons.map((button) =>
                button.gift ? (
                  <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button>
                ) : (
                  <MoreLink key={button.label} label={button.label} href={button.to} />
                ),
              )}
            </div>
            <p className="round-says__note t-body-s">{note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
