import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { Quote } from '#components/Quote.jsx';
import { GiftButton } from './GiftButton.jsx';
import './opening.css';

/**
 * The first screen: the valley by day, and the page's name coming up from behind its mountains as the sun does. As one scrolls it goes down behind them again.
 * title: { name, rest }
 */
export function Opening({ title, quote, button, onGive }) {
  const name = (
    <div className="container day-opening__sky">
      <h1 className="day-opening__title" id="day-title">
        <span className="day-opening__rises">
          <span className="day-opening__name t-display">{title.name}</span>{' '}
          <span className="day-opening__rest t-title">{title.rest}</span>
        </span>
      </h1>
    </div>
  );
  return (
    <section className="day-opening" aria-labelledby="day-title">
      <ValleyNight at={0} isBare behind={name} className="day-opening__valley" />
      <div className="container day-opening__foot">
        <div className="day-opening__call">
          <Quote quote={quote.text} name={quote.name} size="m" marks />
          <GiftButton button={button} onGive={onGive} />
        </div>
      </div>
    </section>
  );
}
