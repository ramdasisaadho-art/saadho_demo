import { useRef, useState } from 'react';
import { ApartCause } from './ApartCause.jsx';
import { ApartNames } from './ApartNames.jsx';
import { ApartPair } from './ApartPair.jsx';
import { PAIRS } from './pairs.js';
import { useFollowsScroll } from './useFollowsScroll.js';
import { useSwipes } from './useSwipes.js';
import './apart-opening.css';

/**
 * The first screen, and what it turns into: a stage that stays in the window while its two halves of a photograph come together. Everything on it follows
 * the scroll, both ways (apart-opening.css). hero: the page's words for it;  sutra: the line in Sanskrit that comes to light when they have met
 */
export function ApartOpening({ hero, sutra }) {
  const { slides, label, note } = hero;
  const [key, setKey] = useState(slides[0].key);
  // The campaign may end while its slide is chosen
  const now = slides.find((slide) => slide.key === key) ?? slides[0];
  const track = useRef(null);
  useFollowsScroll(track);
  const step = (by) => {
    const next = slides[slides.indexOf(now) + by];
    if (next) setKey(next.key);
  };
  return (
    <div className="apart-opening" ref={track}>
      <div className="apart-opening__stage" {...useSwipes(step)}>
        <ApartPair pairs={slides.map((slide) => ({ key: slide.key, ...PAIRS[slide.key] }))} now={now.key} className="apart-opening__pair" halfClass="apart-opening__half" />
        <section className="apart-opening__words" aria-label={now.title}>
          <div className="apart-opening__causes">
            {slides.map((slide) => <ApartCause key={slide.key} slide={slide} isOn={slide === now} />)}
          </div>
          <ApartNames slides={slides} now={now.key} onChoose={setKey} label={label} />
          <p className="apart-opening__note t-body-s">{note}</p>
        </section>
        <p className="apart-opening__sutra" lang="sa">{sutra}</p>
      </div>
    </div>
  );
}
