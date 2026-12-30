import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { photoOf } from '../across/photos.js';
import './resting.css';

/** Winter Seva: a photograph, and what it says beside it. */
export function Winter({ winter, slide, onGift }) {
  const [give, more] = winter.buttons;
  return (
    <section className="container whisper-winter" aria-labelledby="winter-title">
      <div className="whisper-winter__photo"><Photo photo={photoOf('seva-winter-drive')} sizes="(min-width: 900px) 40vw, 90vw" /></div>
      <div className="whisper-says" ref={arrives}>
        <p className="whisper-winter__label t-label">{winter.pill}</p>
        <h2 className="t-title-s" id="winter-title">{winter.heading}</h2>
        <p className="t-body">{winter.text}</p>
        <Facts className="whisper-winter__facts t-statement-s" facts={winter.facts} whole />
        <p className="whisper-winter__last t-meta">{slide.last}</p>
        <div className="whisper-buttons">
          <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
          <Button variant="text" href={more.to}>{more.label}</Button>
        </div>
      </div>
    </section>
  );
}

/** Gurudev's teachings: one wide photograph, and under it what they are carried by. */
export function Teachings({ group }) {
  return (
    <article className="container whisper-teachings" aria-labelledby="teachings-title">
      <div className="whisper-teachings__photo"><Photo photo={photoOf('garden-satsang')} sizes="(min-width: 1280px) 1200px, 90vw" /></div>
      <div className="whisper-teachings__says" ref={arrives}>
        <h3 className="t-title-s" id="teachings-title">{group.title}</h3>
        <Items items={group.items} />
      </div>
    </article>
  );
}

/** What a stream carries, thing by thing. */
export function Items({ items }) {
  return (
    <ul className="whisper-items">
      {items.map(({ title, text }) => (
        <li key={title}>
          <h4 className="t-heading">{title}</h4>
          <p className="t-body-s">{text}</p>
        </li>
      ))}
    </ul>
  );
}
