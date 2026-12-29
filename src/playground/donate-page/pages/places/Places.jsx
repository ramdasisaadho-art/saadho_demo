import { createRef, useMemo, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { PlacesGive } from './give/PlacesGive.jsx';
import { PlacesFires } from './PlacesFires.jsx';
import { PlacesHero } from './PlacesHero.jsx';
import { PlacesNitya } from './PlacesNitya.jsx';
import { PlacesPower } from './PlacesPower.jsx';
import { PlacesPrayer } from './PlacesPrayer.jsx';
import { PlacesStreams } from './PlacesStreams.jsx';
import { PlacesWinter } from './PlacesWinter.jsx';
import './places.css';

export const theme = 'dusk';

/**
 * The Donate page as photographs that make room for each other: on the first screen the one that is chosen becomes the large one, on the wall of
 * the inner power one after another opens wide, and as one gives they move aside for the offering, and come together again at the thanks.
 */
export default function Places({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const lastButton = useRef(null);
  const barBox = useRef(null);
  const slideButtons = useMemo(() => hero.slides.map(() => createRef()), [hero.slides]);
  const slides = useRef(null);
  const give = useRef(null);
  const [isGiving, setGiving] = useState(false);
  const offer = (...pressed) => give.current.offer(...pressed);
  return (
    <main className="places">
      <div className="page-part">
        <PlacesHero key={hero.slides.length} ref={slides} words={hero} title={form.heading} onGift={(button, e) => offer(button, e, 'hero')} giftRefs={slideButtons} />
      </div>
      <div className="page-part">
        <PlacesPower words={dana} />
      </div>
      <div className="page-part">
        <PlacesStreams words={streams} annadanam={extra.annadanam} />
      </div>
      {winter && (
        <div className="page-part">
          <PlacesWinter words={winter} onGift={offer} />
        </div>
      )}
      <div className="page-part">
        <PlacesNitya words={nitya} onGift={offer} />
      </div>
      <div className="page-part">
        <PlacesFires words={fires} />
      </div>
      <div className="page-part">
        <PlacesPrayer words={prayer} onGift={offer} giftRef={lastButton} />
      </div>
      <div ref={barBox}>
        <DanaBar bar={bar} after={slideButtons} last={lastButton} open={isGiving} onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('button') })} />
      </div>
      <PlacesGive ref={give} words={form} pause={prayer.pause} giving={giving} hero={slides} onOpenChange={setGiving} />
    </main>
  );
}
