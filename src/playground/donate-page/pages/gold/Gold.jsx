import { createRef, useMemo, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { GoldFall } from './GoldFall.jsx';
import { GoldFires } from './GoldFires.jsx';
import { GoldForm } from './GoldForm.jsx';
import { GoldMeal } from './GoldMeal.jsx';
import { GoldNitya } from './GoldNitya.jsx';
import { GoldPrayer } from './GoldPrayer.jsx';
import { GoldStreams } from './GoldStreams.jsx';
import { GoldWinter } from './GoldWinter.jsx';
import './gold.css';

export const theme = 'dusk';

/**
 * The Donate page under one photograph: a hand lets gold fall, one goes down with it as one scrolls, and where it lands the four gifts of giving
 * come to light. That is in the first part only. The rest is on paper, by large photographs, each part in its own arrangement.
 */
export default function Gold({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const giftForm = useRef(null);
  const barBox = useRef(null);
  const lastButton = useRef(null);
  const slideButtons = useMemo(() => hero.slides.map(() => createRef()), [hero.slides]);
  // The button the form was opened from, while it is open
  const [pressed, setPressed] = useState(null);
  const offer = (button, event) => giftForm.current.offer(button, event);

  return (
    <main className="dana-gold">
      <div className="page-part">
        <GoldFall key={hero.slides.length} title={form.heading} hero={hero} dana={dana} onGift={offer} giftRefs={slideButtons} />
      </div>
      <div className="page-part">
        <GoldStreams words={streams} />
      </div>
      <div className="page-part">
        <GoldMeal text={extra.annadanam} />
      </div>
      {winter && (
        <div className="page-part">
          <GoldWinter words={winter} onGift={offer} />
        </div>
      )}
      <div className="page-part">
        <GoldNitya words={nitya} onGift={offer} />
      </div>
      <div className="page-part">
        <GoldFires words={fires} />
      </div>
      <div className="page-part">
        <GoldPrayer words={prayer} onGift={offer} giftRef={lastButton} />
      </div>
      {/* The form folds back into the bar's own button, so the bar stays under it when it was opened from there */}
      <div ref={barBox}>
        <DanaBar
          bar={bar}
          after={slideButtons}
          last={lastButton}
          open={Boolean(pressed) && !barBox.current?.contains(pressed)}
          onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('button'), nativeEvent: {} })}
        />
      </div>
      <GoldForm ref={giftForm} words={form} pause={prayer.pause} giving={giving} onActiveChange={setPressed} />
    </main>
  );
}
