import { useRef } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { BrightFires } from './BrightFires.jsx';
import { BrightGive } from './BrightGive.jsx';
import { BrightWay } from './BrightLight.jsx';
import { BrightMeal } from './BrightMeal.jsx';
import { BrightMonthly } from './BrightMonthly.jsx';
import { BrightOpening } from './BrightOpening.jsx';
import { BrightStreams } from './BrightStreams.jsx';
import { BrightWinter } from './BrightWinter.jsx';
import { BrightWithin } from './BrightWithin.jsx';
import './bright.css';

export const theme = 'dusk';

/**
 * Out of the dark, a light, by day: every photograph is painted onto the paper by the light it was taken in (BrightLight), the amount is a small sun, and
 * when one has given it rises, until all is light, and out of that comes the one picture that fills the screen.
 * way: in which way the light paints (light.glsl.js)
 */
export default function Bright({ words, giving, way = 'brush' }) {
  const gift = useGift(giving);
  const firstButton = useRef(null);
  const place = useRef(null);

  function onGift(button) {
    gift.start(button.gift);
    place.current?.scrollIntoView({ block: 'start' });
    place.current?.focus({ preventScroll: true });
  }

  return (
    <BrightWay value={way}>
      <main className="bright">
        <BrightOpening words={words} onGift={onGift} buttonRef={firstButton} />
        {words.winter && <BrightWinter winter={words.winter} onGift={onGift} />}
        <BrightMeal words={words} onGift={onGift} />
        <BrightWithin dana={words.dana} />
        <BrightStreams words={words} onGift={onGift} />
        <BrightFires fires={words.fires} />
        <BrightMonthly nitya={words.nitya} onGift={onGift} />
        <BrightGive words={words} giving={giving} gift={gift} placeRef={place} />
        {/* (Anew after the thanks: it watches the form, which is another then) */}
        <DanaBar key={String(gift.isDone)} bar={words.bar} onGift={onGift} after={firstButton} last={place} open={gift.isDone} />
      </main>
    </BrightWay>
  );
}
