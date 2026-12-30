import { Photo } from '#components/Photo.jsx';
import { GiftButton } from './GiftButton.jsx';
import { HourName } from './HourName.jsx';
import './noon.css';

/** Noon: the meal comes in from the edge of the page, close enough to eat; those it is served to sit under the trees beside what is said. */
export function Noon({ ref, hour, title, text, buttons, meal, row, onGive }) {
  return (
    <section className="day-noon" ref={ref} aria-labelledby="day-noon-title">
      <div className="day-noon__meal">
        <Photo photo={meal} sizes="(min-width: 861px) 62vw, 130vw" />
      </div>
      <div className="day-noon__words">
        <HourName>{hour}</HourName>
        <h2 className="t-title" id="day-noon-title">{title}</h2>
        <p className="day-noon__text t-body">{text}</p>
        {buttons.map((button) => <GiftButton key={button.label} button={button} onGive={onGive} />)}
      </div>
      <div className="day-noon__row">
        <Photo photo={row} sizes="260px" />
      </div>
    </section>
  );
}
