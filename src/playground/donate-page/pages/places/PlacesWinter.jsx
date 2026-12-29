import { useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { PHOTOS, WINTER } from './photos.js';
import { PlacesButtons } from './PlacesButtons.jsx';
import './places-winter.css';

/** Winter Seva: one large photograph out of the window's edge, its words beside it; under them the two gifts, small, and the rest. words: words.winter */
export function PlacesWinter({ words, onGift }) {
  const frame = useRef(null);
  return (
    <Section id="winter" column={false} className="places-winter">
      <div className="places-winter__all">
        <figure ref={frame} className="places-winter__photo">
          <Photo photo={PHOTOS.packet} />
        </figure>
        <div ref={arrives} className="places-winter__words">
          <SectionHead id="winter" eyebrow={words.pill} title={words.heading} />
          <Facts facts={words.facts} className="places-winter__facts t-statement-s" />
          <PlacesButtons buttons={words.buttons} onGift={(button, e) => onGift(button, e, { photo: PHOTOS.packet, frame: frame.current })} />
        </div>
        <ul className="places-winter__two">
          {words.cards.map((name, i) => (
            <li key={name} ref={arrives}>
              <Photo photo={WINTER[i]} />
              <p className="t-statement-s">{name}</p>
            </li>
          ))}
        </ul>
        <p ref={arrives} className="places-winter__text t-body">{words.text}</p>
      </div>
    </Section>
  );
}
