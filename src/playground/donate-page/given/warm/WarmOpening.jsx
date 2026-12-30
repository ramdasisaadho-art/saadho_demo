import { useState } from 'react';
import { WarmFirst } from './WarmFirst.jsx';
import { createWarmth } from './warmth.js';
import './warm.css';
import './warm-opening.css';

const NOTHING = () => {};

/**
 * The first screen alone, with another photograph: what warm-food, warm-circle, warm-gift, warm-caps and warm-hands are. (The button is only there to be seen: no form yet.)
 * picture: its key (pictures.js);  words: the page's;  cause: the slide whose words stand there, or the last one where the campaign has ended
 */
export function WarmOpening({ picture, words: { hero, form }, cause, onPaper }) {
  const [warmth] = useState(createWarmth);
  const slide = { ...(hero.slides.find(({ key }) => key === cause) ?? hero.slides.at(-1)), key: picture };
  const [slides] = useState([slide]);
  return (
    <main className="warm warm-opening">
      <WarmFirst words={{ ...hero, slides }} name={form.heading} slide={slides[0]} onSlide={NOTHING} warmth={warmth} onGift={NOTHING} onPaper={onPaper} />
    </main>
  );
}
