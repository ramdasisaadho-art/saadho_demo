import { useRef } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { GlowFires } from './GlowFires.jsx';
import { GlowGive } from './GlowGive.jsx';
import { GlowMeal } from './GlowMeal.jsx';
import { GlowMonthly } from './GlowMonthly.jsx';
import { GlowOpening } from './GlowOpening.jsx';
import { GlowStreams } from './GlowStreams.jsx';
import { GlowWinter } from './GlowWinter.jsx';
import { GlowWithin } from './GlowWithin.jsx';
import './glow.css';

/**
 * Out of the dark, a light. The page is one night: every picture comes out of the light that burns in it (GlowLight), the amount is a light too, and
 * when one has given, day breaks.
 */
export default function Glow({ words, giving }) {
  const gift = useGift(giving);
  const firstButton = useRef(null);
  const place = useRef(null);

  function onGift(button) {
    gift.start(button.gift);
    place.current?.scrollIntoView({ block: 'start' });
    place.current?.focus({ preventScroll: true });
  }

  return (
    <main className="glow">
      <GlowOpening words={words} onGift={onGift} buttonRef={firstButton} />
      {words.winter && <GlowWinter winter={words.winter} onGift={onGift} />}
      <GlowMeal words={words} onGift={onGift} />
      <GlowWithin dana={words.dana} />
      <GlowStreams words={words} onGift={onGift} />
      <GlowFires fires={words.fires} />
      <GlowMonthly nitya={words.nitya} onGift={onGift} />
      <GlowGive words={words} giving={giving} gift={gift} placeRef={place} />
      {/* (Anew after the thanks: it watches the form, which is another then) */}
      <DanaBar key={String(gift.isDone)} dark bar={words.bar} onGift={onGift} after={firstButton} last={place} open={gift.isDone} />
    </main>
  );
}
