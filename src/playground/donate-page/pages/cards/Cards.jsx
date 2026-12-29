import { useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { CardsFires } from './CardsFires.jsx';
import { CardsForm } from './CardsForm.jsx';
import { CardsGrain } from './CardsGrain.jsx';
import { CardsHero } from './CardsHero.jsx';
import { CardsNitya } from './CardsNitya.jsx';
import { CardsPower } from './CardsPower.jsx';
import { CardsPrayer } from './CardsPrayer.jsx';
import { CardsStreams } from './CardsStreams.jsx';
import { CardsWinter } from './CardsWinter.jsx';
import './cards.css';

export const theme = 'dusk';

/**
 * The Donate page as cards: one for each thing one can give to, swiped on a phone and side by side on a laptop, and the one that is chosen becomes the form.
 * Under them one photograph wider than a phone; everything else is groups of photographs, large and small.
 */
export default function Cards({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const sheet = useRef(null);
  const row = useRef(null);
  const last = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const barBox = useRef(null);
  const offer = (button, e, slide) => sheet.current.offer(button, { pressed: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' }, slide);

  return (
    <main className="dana-cards">
      <div className="page-part"><CardsHero key={hero.slides.length} words={hero} title={form.heading} onGift={offer} rowRef={row} /></div>
      <div className="page-part"><CardsPower words={dana} hint={hero.hint} /></div>
      <div className="page-part"><CardsStreams words={streams} quote={dana.quote} /></div>
      <div className="page-part"><CardsGrain text={extra.annadanam} /></div>
      {winter && <div className="page-part"><CardsWinter words={winter} onGift={offer} /></div>}
      <div className="page-part"><CardsNitya words={nitya} onGift={offer} /></div>
      <div className="page-part"><CardsFires words={fires} /></div>
      <div className="page-part"><CardsPrayer words={prayer} onGift={offer} giftRef={last} /></div>
      <div ref={barBox}>
        <DanaBar bar={bar} onGift={(button) => sheet.current.offer(button, { pressed: barBox.current.querySelector('button'), touch: true })} after={row} last={last} open={isOpen} />
      </div>
      <CardsForm slides={hero.slides} words={form} pause={prayer.pause} giving={giving} ref={sheet} onOpenChange={setOpen} />
    </main>
  );
}
