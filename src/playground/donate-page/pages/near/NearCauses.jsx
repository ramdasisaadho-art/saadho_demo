import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Facts } from '../../given/Facts.jsx';
import { GROUPS } from './cuts.js';
import { NearButtons } from './NearButtons.jsx';
import { WORLDS } from './photos.js';
import './near-causes.css';

/** One thing to give to: its people, set down on the paper as one comes to them, and its words. people: a ref to all of the page's, by cause: at the giving they come along */
function Cause({ slide, onGift, people }) {
  const own = useRef(null);
  const { arrived, mark } = useArrival(own, 0.3);
  const { key, title, line, last, facts, buttons } = slide;
  const { cause } = buttons[0].gift;
  const { picture, box, ratio } = GROUPS[cause];
  const shape = ((box[2] - box[0]) * ratio) / (box[3] - box[1]);
  return (
    <article className={cx('near-cause', arrived && 'is-set')} data-key={key} data-arrived={mark}>
      <div className="near-cause__people" ref={own}>
        <span className="near-cause__shadow" />
        <img {...picture} ref={(el) => { people.current[cause] = el; }} className="near-cause__cut" style={{ aspectRatio: shape.toFixed(3) }} alt={WORLDS[cause].alt} loading="lazy" decoding="async" draggable="false" />
      </div>
      <div className="near-cause__words">
        <h2 className="near-cause__title t-title">{title}</h2>
        <p className="near-cause__line t-body">{line}</p>
        {last && <p className="near-cause__last t-statement-s">{last}</p>}
        {facts && <Facts facts={facts} whole className="near-cause__facts t-body-s" />}
        <NearButtons buttons={buttons} onGift={onGift} />
      </div>
    </article>
  );
}

/** What one can give to: four groups of people, each cut out of its photograph and standing on our paper. slides, label: words.hero */
export function NearCauses({ slides, label, onGift, people }) {
  return (
    <section className="near-causes" aria-label={label}>
      {slides.map((slide) => <Cause key={slide.key} slide={slide} onGift={onGift} people={people} />)}
    </section>
  );
}
