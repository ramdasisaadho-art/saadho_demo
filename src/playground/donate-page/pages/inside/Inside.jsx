import { useCallback, useRef, useState } from 'react';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { DanaBar } from '../../given/DanaBar.jsx';
import { InsideFires } from './InsideFires.jsx';
import { InsideForm } from './InsideForm.jsx';
import { InsideGifts } from './InsideGifts.jsx';
import { InsideNitya } from './InsideNitya.jsx';
import { InsideOpen } from './InsideOpen.jsx';
import { InsidePrayer } from './InsidePrayer.jsx';
import { InsideRoof } from './InsideRoof.jsx';
import { InsideTeachings } from './InsideTeachings.jsx';
import { InsideWinter } from './InsideWinter.jsx';
import './inside.css';

export const theme = 'dusk';

/** "In every gift there is somebody": the whole Donate page. One goes through the thing that is given, and finds who is in it. */
export default function Inside({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, form, bar } = words;
  const [isOpen, setOpen] = useState(false);
  const sheet = useRef(null);
  const [first, last, barBox] = [useRef(null), useRef(null), useRef(null)];
  const offer = useCallback((...pressed) => sheet.current.offer(...pressed), []);
  const [teachings, ashram] = streams.groups;
  return (
    <main className="inside">
      <div className="page-part"><InsideOpen hero={hero} name={form.heading} power={dana} onGift={offer} firstRef={first} /></div>
      <div className="page-part"><InsideGifts words={hero} onGift={offer} /></div>
      <section className="page-part" aria-labelledby={headingId('streams')}>
        <SectionHead id="streams" className="container inside__streams" eyebrow={streams.eyebrow} title={streams.heading} intro={streams.intro} />
        <InsideTeachings words={teachings} />
        <InsideRoof words={ashram} />
      </section>
      {winter && <div className="page-part"><InsideWinter words={winter} onGift={offer} /></div>}
      <div className="page-part"><InsideNitya words={nitya} onGift={offer} /></div>
      <div className="page-part"><InsideFires words={fires} /></div>
      <div className="page-part"><InsidePrayer words={prayer} onGift={offer} buttonRef={last} /></div>
      <div ref={barBox}>
        <DanaBar bar={bar} onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('.btn') })} after={first} last={last} open={isOpen} />
      </div>
      <InsideForm ref={sheet} words={form} giving={giving} onOpenChange={setOpen} />
    </main>
  );
}
