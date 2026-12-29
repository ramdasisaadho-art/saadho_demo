import { useCallback, useMemo, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { WarmFirst } from '../warm/WarmFirst.jsx';
import { WarmForm } from '../warm/WarmForm.jsx';
import { createWarmth } from '../warm/warmth.js';
import { MealGlimpses } from './MealGlimpses.jsx';
import { MealNitya } from './MealNitya.jsx';
import { MealPower } from './MealPower.jsx';
import { MealPrayer } from './MealPrayer.jsx';
import { MealStreams } from './MealStreams.jsx';
import { MealWinter } from './MealWinter.jsx';
import '../warm/warm.css';
import '../warm/warm-opening.css';
import './meal.css';
import './meal-first.css';
import './meal-form.css';

export const theme = 'dusk';

/** The slides in this page's order, the meal first, each with its picture (warm/pictures.js). */
const PICTURE_OF = { annadanam: 'food', monthly: 'hands', ashram: 'circle', winter: 'packet' };
const PICTURES = Object.values(PICTURE_OF);
/** …and the picture of what one gives to: the general offering has that of the monthly one. */
const pictureFor = ({ cause }) => PICTURE_OF[cause.key] ?? PICTURE_OF.monthly;

/**
 * Hands that serve: the whole Donate page. A pale picture on our paper wakes into colour out of the hands in two places only, the first screen and the
 * prayer at the end; between them photographs are large and in their own colours. No photograph stands twice (photos.js).
 */
export default function Meal({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form } = words;
  // The page's pictures wake once; those of the giving wait anew each time it opens
  const [warmth] = useState(createWarmth);
  const [waiting] = useState(createWarmth);
  const slides = useMemo(
    () => Object.entries(PICTURE_OF).flatMap(([key, picture]) => hero.slides.filter((slide) => slide.key === key).map((slide) => ({ ...slide, key: picture }))),
    [hero],
  );
  const [at, setAt] = useState(0);
  const sheet = useRef(null);
  const first = useRef(null);
  const last = useRef(null);
  const barBox = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const offer = useCallback((button, e) => sheet.current.offer(button, e), []);

  return (
    <main className="warm meal">
      <div className="page-part">
        <WarmFirst key={slides.length} words={{ ...hero, slides }} name={form.heading} slide={slides[Math.min(at, slides.length - 1)]} onSlide={setAt} warmth={warmth} onGift={offer} buttonRef={first} onPaper />
      </div>
      <div className="page-part"><MealPower words={dana} /></div>
      <div className="page-part"><MealStreams words={streams} goesOn={Boolean(winter)} /></div>
      {winter && <div className="page-part"><MealWinter words={winter} onGift={offer} /></div>}
      <div className="page-part"><MealNitya words={nitya} onGift={offer} /></div>
      <div className="page-part"><MealGlimpses words={fires} /></div>
      <div className="page-part"><MealPrayer words={prayer} warmth={warmth} onGift={offer} buttonRef={last} /></div>
      <div ref={barBox}>
        <DanaBar bar={bar} onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('.btn') })} after={first} last={last} open={isOpen} />
      </div>
      <WarmForm ref={sheet} words={form} giving={giving} show={pictureFor} keys={PICTURES} warmth={waiting} onPaper onOpenChange={setOpen} />
    </main>
  );
}
