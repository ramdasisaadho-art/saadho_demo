import { useId, useState } from 'react';
import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Turns } from '#components/Turns.jsx';
import { Amounts } from './Amounts.jsx';
import { BrushedPhoto } from './BrushedPhoto.jsx';
import { PICTURES } from './pictures.js';
import { useGoesRound } from './useGoesRound.js';
import { useSwipe } from './useSwipe.js';
import './causes.css';

/** Where each stands, counted from the one in front: 0, to its right 1, 2, …, to its left -1, … */
const placeOf = (i, front, count) => {
  const on = (i - front + count) % count;
  return on > count / 2 ? on - count : on;
};

/** What stands under the title when nothing has been chosen: a few amounts, and the page's own button. */
const ALL = 'all';

const Buttons = ({ of }) => (
  <div className="round-says__buttons">
    {of.map((button) =>
      button.gift ? (
        <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button>
      ) : (
        <MoreLink key={button.label} label={button.label} href={button.to} />
      ),
    )}
  </div>
);

/**
 * The first screen. The page's title stands inside the ring, with a few amounts and one button for all; what one can give to are photographs lying on the ring,
 * named, one of them large. Press one, and they go round until it is the large one, and its line and its own button come under the title; press that one again, and the page's
 * button is back. On a phone a finger that goes across turns them too.
 * hero, button, amountLabel: the words;  amounts: in rupees;  children: the ring they lie on
 */
export function Causes({ hero: { title, second, label, note, slides }, button, amountLabel, amounts, children }) {
  const id = useId();
  const [key, setKey] = useState(null);
  const count = slides.length;
  const chosen = slides.findIndex((slide) => slide.key === key);
  const front = Math.max(0, chosen);
  const { circle, remember } = useGoesRound(front);
  const choose = (i) => {
    if (i !== front) remember();
    setKey(i === chosen ? null : slides[i].key);
  };
  const swipes = useSwipe((by) => choose((front + by + count) % count));
  const shown = chosen < 0 ? ALL : slides[chosen].key;
  const places = slides.map((slide, i) => ({ slide, i, place: placeOf(i, front, count) }));

  return (
    <section className="round-causes" aria-labelledby={`${id}-title`}>
      <div ref={circle} className="round-causes__circle" role="group" aria-label={label} data-count={count} {...swipes}>
        {children}
        {places.map(({ slide, i, place }) => (
          <button
            key={slide.key}
            type="button"
            className="round-causes__picture"
            data-place={place}
            data-first={placeOf(i, 0, count)}
            data-goes-round
            aria-label={slide.title}
            aria-pressed={i === chosen}
            aria-controls={`${id}-says`}
            onClick={() => choose(i)}
          >
            <BrushedPhoto picture={PICTURES[slide.key]} eager />
          </button>
        ))}
        {/* The names stand at their places, and turn there; the pictures say them to whoever hears the page */}
        {[...places]
          .sort((one, other) => one.place - other.place)
          .map(({ slide, i, place }) => (
            <span key={place} className="round-causes__name t-statement-s" data-place={place} data-first={place} aria-hidden="true" onClick={() => choose(i)}>
              <Turns is={slide.key} wide>
                {slide.title}
              </Turns>
            </span>
          ))}
      </div>
      <div className="round-says" {...swipes}>
        <h1 id={`${id}-title`} className="round-says__title">
          <span className="t-display">{title}</span> <span className="round-says__second t-title-s">{second}</span>
        </h1>
        <div id={`${id}-says`} className="round-says__of" aria-live="polite">
          <div className={cx('round-says__one', shown === ALL && 'is-on')} inert={shown !== ALL}>
            <Amounts label={amountLabel} amounts={amounts} />
            <Buttons of={[button]} />
            <p className="round-says__note t-body-s">{note}</p>
          </div>
          {/* Of the ashram's two lines the one that asks for something */}
          {slides.map((slide) => (
            <div key={slide.key} className={cx('round-says__one', shown === slide.key && 'is-on')} inert={shown !== slide.key}>
              <p className="round-says__line t-body">{slide.lineOr ?? slide.line}</p>
              <Buttons of={slide.buttons} />
              <p className="round-says__note t-body-s">{note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
