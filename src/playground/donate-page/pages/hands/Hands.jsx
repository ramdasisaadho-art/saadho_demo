import { useCallback, useMemo, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { HandsFirst } from './HandsFirst.jsx';
import { HandsFires } from './HandsFires.jsx';
import { HandsGifts } from './HandsGifts.jsx';
import { HandsGiving } from './HandsGiving.jsx';
import { HandsNitya } from './HandsNitya.jsx';
import { HandsPower } from './HandsPower.jsx';
import { HandsPrayer } from './HandsPrayer.jsx';
import { HandsStreams } from './HandsStreams.jsx';
import { HandsWinter } from './HandsWinter.jsx';
import './hands.css';

export const theme = 'dusk';

/** The slides in this page's order: the hands of each lie well on those before. */
const ORDER = ['annadanam', 'winter', 'ashram', 'monthly'];

/**
 * The hands stay, the world changes: one gesture, whoever makes it. On the first screen the hands stay at one place of the window, and round them the world
 * becomes another; at the end the hands that give have become hands that thank.
 */
export default function Hands({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form } = words;
  const gifts = useMemo(() => ({ ...hero, slides: ORDER.map((key) => hero.slides.find((slide) => slide.key === key)).filter(Boolean) }), [hero]);
  const first = useRef(null);
  const firstButton = useRef(null);
  const last = useRef(null);
  const barBox = useRef(null);
  const sheet = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const offer = useCallback((button, e) => sheet.current.offer(button, e.currentTarget), []);
  return (
    <main className="hands">
      <div className="page-part"><HandsFirst key={gifts.slides.length} words={gifts} name={form.heading} ref={first} onGift={offer} buttonRef={firstButton} /></div>
      <div className="page-part"><HandsGifts words={gifts} onGift={offer} /></div>
      <div className="page-part"><HandsPower words={dana} /></div>
      <div className="page-part"><HandsStreams words={streams} /></div>
      {winter && <div className="page-part"><HandsWinter words={winter} onGift={offer} /></div>}
      <div className="page-part"><HandsNitya words={nitya} onGift={offer} /></div>
      <div className="page-part"><HandsFires words={fires} /></div>
      <div className="page-part"><HandsPrayer words={prayer} onGift={offer} buttonRef={last} /></div>
      <div ref={barBox}><DanaBar bar={bar} onGift={(button) => sheet.current.offer(button, barBox.current.querySelector('button'))} after={firstButton} last={last} open={isOpen} /></div>
      <HandsGiving ref={sheet} words={form} giving={giving} first={first} onOpenChange={setOpen} />
    </main>
  );
}
