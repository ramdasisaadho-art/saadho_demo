import { Emblem } from '#components/icons/Emblem.jsx';
import { Photo } from '#components/Photo.jsx';
import { CIRCLE } from './photos.js';
import './beside-fires.css';

/**
 * The five fires. The last of the photographs that come up: it comes over all of the page, the giving too, and is wider than any before. Everyone sits round
 * one fire, and out of its light the room is dark.
 */
export function BesideFires({ fires }) {
  return (
    <section className="beside-fires" aria-labelledby="beside-fires-title" data-nav="dark">
      <div className="beside-fires__picture">
        <Photo photo={CIRCLE} sizes="(min-width: 1024px) 60vw, 100vw" />
      </div>
      <div className="beside-fires__words">
        <h2 className="t-title" id="beside-fires-title">{fires.heading}</h2>
        <p className="beside-fires__text t-lede">{fires.text}</p>
        <ul className="beside-fires__five">
          {fires.five.map(({ name, emblem }, i) => (
            <li key={name} style={{ '--delay': `${i * 140}ms` }}>
              <Emblem className="beside-fires__emblem" name={emblem} />
              <span className="t-body-s">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
