import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useGift } from '../../given/useGift.js';
import { SunHero } from './SunHero.jsx';
import { SunOrb } from './SunOrb.jsx';
import { SunWithin } from './SunWithin.jsx';
import './sun.css';

export const theme = 'dusk';

/**
 * The top of the Donate page: the first screen and "Dāna transforms the one who gives", under one sun.
 * In the first screen it is a photograph, people round a fire, its edge going over into light. As one scrolls the light in its midst takes it over, it
 * turns to clay and opens until one is within it, where the section's words are. At its end it gathers itself again round Gurudev's sentence.
 * It stands still in the window behind both sections, and the scroll alone moves it (sun.css).
 */
export default function Sun({ words: { hero, dana, bar }, giving }) {
  const id = useId();
  const gift = useGift(giving);
  const [asked, setAsked] = useState(null);
  // Without the campaign its slide is gone, though it may have been the one chosen
  const chosen = hero.slides.some(({ key }) => key === asked) ? asked : null;

  // How tall the first screen is, and where on a phone its words have left room for the sun: only the words know (--sun-first, --sun-at)
  const root = useRef(null);
  const first = useRef(null);
  const room = useRef(null);
  useLayoutEffect(() => {
    const measure = () => {
      const { offsetTop, offsetHeight } = room.current;
      root.current.style.setProperty('--sun-first', `${first.current.offsetHeight}px`);
      if (offsetHeight) root.current.style.setProperty('--sun-at', `${offsetTop + offsetHeight / 2}px`);
      else root.current.style.removeProperty('--sun-at');
    };
    const watch = new ResizeObserver(measure);
    watch.observe(first.current);
    watch.observe(room.current);
    return () => watch.disconnect();
  }, []);

  return (
    <main className="sun-page">
      <div ref={root} className="sun">
        <SunOrb chosen={chosen} slides={hero.slides} />
        <div className="page-part" ref={first}>
          <SunHero id={`${id}-hero`} words={hero} offer={bar.button} gift={gift} chosen={chosen} roomRef={room} onChoose={(key) => setAsked(key === chosen ? null : key)} />
        </div>
        <div className="page-part">
          <SunWithin id={`${id}-dana`} words={dana} />
        </div>
      </div>
    </main>
  );
}
