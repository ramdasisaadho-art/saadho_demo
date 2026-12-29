import { useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { PHOTOS } from './photos.js';
import { PlacesButtons } from './PlacesButtons.jsx';
import './places-nitya.css';

/** The monthly offering: the words, and one tall photograph of water that never stops. words: words.nitya */
export function PlacesNitya({ words, onGift }) {
  const frame = useRef(null);
  return (
    <Section id="nitya" column={false} className="places-nitya">
      <div className="places-nitya__all">
        <figure ref={frame} className="places-nitya__photo">
          <Photo photo={PHOTOS.kalash} />
        </figure>
        <div ref={arrives} className="places-nitya__first">
          <SectionHead id="nitya" eyebrow={words.eyebrow} title={words.heading} />
          <Quote quote={words.quote.text} name={words.quote.name} size="m" marks />
          <PlacesButtons buttons={[words.button]} onGift={(button, e) => onGift(button, e, { photo: PHOTOS.kalash, frame: frame.current })} />
        </div>
        <p ref={arrives} className="places-nitya__text t-body">{words.text}</p>
      </div>
    </Section>
  );
}
