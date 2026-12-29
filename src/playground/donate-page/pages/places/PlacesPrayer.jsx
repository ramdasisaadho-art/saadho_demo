import { useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { PHOTOS } from './photos.js';
import { PlacesButtons } from './PlacesButtons.jsx';
import './places-prayer.css';

/** The end: one small photograph, the prayer and the last button. words: words.prayer;  giftRef: to the button */
export function PlacesPrayer({ words, onGift, giftRef }) {
  const frame = useRef(null);
  return (
    <Section id="prayer" column={false} className="places-prayer">
      <figure ref={frame} className="places-prayer__photo">
        <Photo photo={PHOTOS.receiving} />
      </figure>
      <div ref={arrives}>
        <SectionHead align="center" id="prayer" title={words.heading} intro={words.text} />
        <PlacesButtons buttons={[words.button]} giftRef={giftRef} onGift={(button, e) => onGift(button, e, { photo: PHOTOS.receiving, frame: frame.current })} />
      </div>
    </Section>
  );
}
