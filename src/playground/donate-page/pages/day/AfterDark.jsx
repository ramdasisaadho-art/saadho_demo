import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { GiftButton } from './GiftButton.jsx';
import { HourName } from './HourName.jsx';
import './after-dark.css';

/**
 * After dark, while the campaign runs: they carry the blankets along the river, and the night of the photograph is the night of the page.
 * winter: the campaign's words;  last: what last winter was
 */
export function AfterDark({ hour, winter, last, photo, onGive }) {
  return (
    <section className="day-dark" data-nav="dark" aria-labelledby="day-dark-title">
      <div className="day-dark__photo">
        <Photo photo={photo} sizes="(min-width: 861px) 64vw, 110vw" />
      </div>
      <div className="container day-dark__in">
        <div className="day-dark__words">
          <HourName>{hour}</HourName>
          <h2 className="t-title" id="day-dark-title">{winter.heading}</h2>
          <p className="day-dark__text t-body">{winter.text}</p>
          <p className="day-dark__last t-statement-s">{last}</p>
          <Facts facts={winter.facts} whole className="day-dark__facts t-body-s" />
          <div className="day-dark__buttons">
            {winter.buttons.map((button) => <GiftButton key={button.label} button={button} onGive={onGive} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
