import { useRef } from 'react';
import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { cx } from '#lib/cx.js';
import { TURNS, useHour } from './clock.js';
import { GiftButton } from './GiftButton.jsx';
import { HourName } from './HourName.jsx';
import { useWithin } from './useWithin.js';
import './dusk.css';

/**
 * The evening. The valley stands, and as one goes on the light leaves it: late sun, rose, violet. Once it is dark enough for cream, what is said comes.
 * offering: the monthly offering, { title, line, buttons } of the slides;  ref: the part's, for the clock
 */
export function Dusk({ ref, clock, hour, quote, offering, onGive }) {
  const stage = useRef(null);
  const isNear = useWithin(stage, '90%');
  const isDark = useHour(clock, (now) => now >= TURNS);
  return (
    <section className="day-dusk" ref={ref} aria-labelledby="day-dusk-title">
      <div className="day-dusk__stage" ref={stage} data-nav={isDark ? 'dark' : undefined}>
        {isNear && <Evening clock={clock} />}
        <div className={cx('container day-dusk__words', isDark && 'is-said')}>
          <figure className="day-dusk__quote">
            <HourName>{hour}</HourName>
            <blockquote className="day-dusk__said t-display">{quote.text}</blockquote>
            <figcaption className="t-author">{quote.name}</figcaption>
          </figure>
          <div className="day-dusk__offering">
            <h2 className="t-heading-l" id="day-dusk-title">{offering.title}</h2>
            <p className="t-body">{offering.line}</p>
            {offering.buttons.map((button) => <GiftButton key={button.label} button={button} onGive={onGive} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Only this is drawn at each step of the way. The hall stays dark: its lamp is lit once one has given (Hall.jsx). */
const Evening = ({ clock }) => <ValleyNight at={useHour(clock)} isWhole isBare isLit={false} className="day-dusk__valley" />;
