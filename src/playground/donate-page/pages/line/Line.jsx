import { useEffect, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { LineHero } from './LineHero.jsx';
import { LineFires } from './LineFires.jsx';
import { LineNitya } from './LineNitya.jsx';
import { LinePower } from './LinePower.jsx';
import { LinePrayer } from './LinePrayer.jsx';
import { LineSheet } from './LineSheet.jsx';
import { LineStreams } from './LineStreams.jsx';
import { LineWinter } from './LineWinter.jsx';
import './line.css';

export const theme = 'dusk';

/** The giving of the first line, which begins with its first slide's cause and not with the general one. */
function useFirstGift(giving, first) {
  const [begins, setBegins] = useState(true);
  useEffect(() => setBegins(false), []);
  return useGift(begins ? { ...giving, fallback: first } : giving);
}

/**
 * The Donate page in one calm line: it lies on the first photograph and again on the last, and all of the giving happens in it. A button in between
 * opens the same line on the site's sheet.
 */
export default function Line({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const first = useFirstGift(giving, hero.slides[0].key);
  const last = useGift(giving);
  const own = useGift(giving);
  const sheet = useRef(null);
  const barBox = useRef(null);
  const firstButton = useRef(null);
  const lastButton = useRef(null);
  const [isOpen, setOpen] = useState(false);

  function offer(button, pressed) {
    own.start(button.gift);
    sheet.current.offer('own', { button: pressed });
  }

  return (
    <main className="line">
      <div className="page-part">
        <LineHero key={hero.slides.length} words={hero} form={form} prayer={prayer} gift={first} onSheet={(anchor) => sheet.current.offer('first', anchor)} buttonRef={firstButton} />
      </div>
      <div className="page-part">
        <LinePower words={dana} />
      </div>
      <div className="page-part">
        <LineStreams words={streams} annadanam={extra.annadanam} />
      </div>
      {winter && (
        <div className="page-part">
          <LineWinter words={winter} onGift={offer} />
        </div>
      )}
      <div className="page-part">
        <LineNitya words={nitya} onGift={offer} />
      </div>
      <div className="page-part">
        <LineFires words={fires} />
      </div>
      <div className="page-part">
        <LinePrayer words={prayer} form={form} gift={last} onSheet={(anchor) => sheet.current.offer('last', anchor)} buttonRef={lastButton} />
      </div>
      <div ref={barBox}>
        <DanaBar bar={bar} after={firstButton} last={lastButton} open={isOpen} onGift={(button) => offer(button, barBox.current.querySelector('button'))} />
      </div>
      <LineSheet ref={sheet} gifts={{ own, first, last }} words={form} pause={prayer.pause} onOpenChange={setOpen} />
    </main>
  );
}
