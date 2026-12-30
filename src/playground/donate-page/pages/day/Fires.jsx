import { Photo } from '#components/Photo.jsx';
import { Emblem } from '#components/icons/Emblem.jsx';
import './fires.css';

/** The five fires: those who sit round one, seen by its light alone, and the five drawn in gold under what is said of them. */
export function Fires({ fires, photo }) {
  return (
    <section className="day-fires" data-nav="dark" aria-labelledby="day-fires-title">
      <div className="day-fires__photo">
        <Photo photo={photo} sizes="(min-width: 861px) 760px, 110vw" />
      </div>
      <div className="container day-fires__words">
        <h2 className="t-title" id="day-fires-title">{fires.heading}</h2>
        <p className="t-lede">{fires.text}</p>
        <ul className="day-fires__five">
          {fires.five.map(({ name, emblem }, i) => (
            <li key={name} style={{ '--delay': `${i * 260}ms` }}>
              <Emblem name={emblem} className="day-fires__emblem" />
              <span className="t-meta">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
