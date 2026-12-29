import { useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { WarmEnd } from './WarmEnd.jsx';
import { WarmFirst } from './WarmFirst.jsx';
import { WarmForm } from './WarmForm.jsx';
import { WarmPower } from './WarmPower.jsx';
import { createWarmth } from './warmth.js';
import './warm.css';

export const theme = 'dusk';

/**
 * Cold to warm: three moments of the Donate page. Two people sit in winter light, and warmth goes from the hand that lays the shawl through the shawl;
 * under "Dāna transforms the one who gives" it comes back to the one who gave; and at the thank-you it goes through everything, up to the sky.
 */
export default function Warm({ words, giving }) {
  const { hero, dana, prayer, bar, form } = words;
  const [warmth] = useState(createWarmth);
  const sheet = useRef(null);
  const first = useRef(null);
  const last = useRef(null);
  const barBox = useRef(null);
  const [isOpen, setOpen] = useState(false);
  // The slide on show, whose photograph the sheet shows too
  const [at, setAt] = useState(0);
  // Something was given: no cold is left on the page
  const [isGiven, setGiven] = useState(false);
  const { slides } = hero;
  const slide = slides[Math.min(at, slides.length - 1)];
  const offer = (button, e) => sheet.current.offer(button, e);

  function onGiven() {
    setGiven(true);
    // Those that aren't on the sheet are warm at once
    slides.forEach(({ key }) => key !== slide.key && ['first', 'back', 'whole'].forEach((name) => warmth.of(key).go(name)));
  }

  return (
    <main className="warm" data-given={isGiven || undefined}>
      <div className="page-part">
        <WarmFirst key={slides.length} words={hero} name={form.heading} slide={slide} onSlide={setAt} warmth={warmth} onGift={offer} buttonRef={first} />
      </div>
      <div className="page-part"><WarmPower words={dana} /></div>
      <div className="page-part"><WarmEnd words={prayer} onGift={offer} buttonRef={last} /></div>
      <div ref={barBox}><DanaBar bar={bar} onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('button') })} after={first} last={last} open={isOpen} /></div>
      <WarmForm ref={sheet} words={form} giving={giving} show={slide.key} warmth={warmth} onOpenChange={setOpen} onGiven={onGiven} />
    </main>
  );
}
