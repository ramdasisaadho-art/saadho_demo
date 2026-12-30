import { useCallback, useMemo, useRef, useState } from 'react';
import { HandsFirst } from './HandsFirst.jsx';
import './hands.css';

export const theme = 'dusk';

/** The slides in this page's order: the hands of each lie well on those before. */
const ORDER = ['annadanam', 'winter', 'ashram', 'monthly'];

/**
 * The hands stay, the world changes: one gesture, whoever makes it. On the first screen the hands stay at one place of the window, and round them the world
 * becomes another; at the end the hands that give have become hands that thank.
 */
export default function Hands({ words }) {
  const { hero, form } = words;
  const slides = useMemo(() => ORDER.map((key) => hero.slides.find((slide) => slide.key === key)).filter(Boolean), [hero]);
  const first = useRef(null);
  const [, setShown] = useState(slides[0].key);
  const offer = useCallback(() => {}, []);
  return (
    <main className="hands">
      <div className="page-part"><HandsFirst key={slides.length} words={{ ...hero, slides }} name={form.heading} onShow={setShown} onGift={offer} buttonRef={first} /></div>
      <div style={{ height: '120vh' }} />
    </main>
  );
}
