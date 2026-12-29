import { useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { BothFires } from './BothFires.jsx';
import { BothFirst } from './BothFirst.jsx';
import { BothForm } from './BothForm.jsx';
import { BothGrain } from './BothGrain.jsx';
import { BothNitya } from './BothNitya.jsx';
import { BothPower } from './BothPower.jsx';
import { BothPrayer } from './BothPrayer.jsx';
import { BothStreams } from './BothStreams.jsx';
import { BothWinter } from './BothWinter.jsx';
import './both.css';

export const theme = 'dusk';

/**
 * Two who smile: one lays a shawl round another, and the page begins with both of them. "Dāna transforms the one who gives" comes back to the same
 * photograph, and looks at the one who gives. Every button opens one sheet, on which one large figure is the offering.
 */
export default function Both({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const sheet = useRef(null);
  const first = useRef(null);
  const last = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const offer = (button, e) => sheet.current.offer(button, e);
  // (the shared bar gives its button only: what was pressed is found in it)
  const barBox = useRef(null);

  return (
    <main className="both">
      <div className="page-part"><BothFirst key={hero.slides.length} words={hero} name={form.heading} onGift={offer} turnRef={first} /></div>
      <div className="page-part"><BothPower words={dana} /></div>
      <div className="page-part"><BothStreams words={streams} /></div>
      <div className="page-part"><BothGrain text={extra.annadanam} /></div>
      {winter && <div className="page-part"><BothWinter words={winter} onGift={offer} /></div>}
      <div className="page-part"><BothNitya words={nitya} onGift={offer} /></div>
      <div className="page-part"><BothFires words={fires} /></div>
      <div className="page-part"><BothPrayer words={prayer} onGift={offer} buttonRef={last} /></div>
      <div ref={barBox}>
        <DanaBar bar={bar} after={first} last={last} open={isOpen} onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('button') })} />
      </div>
      <BothForm ref={sheet} words={form} giving={giving} onOpenChange={setOpen} />
    </main>
  );
}
