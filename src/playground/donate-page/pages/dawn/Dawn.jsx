import { useRef, useState } from 'react';
import { useGift } from '../../given/useGift.js';
import { DanaBar } from '../../given/DanaBar.jsx';
import { DawnFires } from './DawnFires.jsx';
import { DawnHero } from './DawnHero.jsx';
import { DawnNitya } from './DawnNitya.jsx';
import { DawnNoon } from './DawnNoon.jsx';
import { DawnPower } from './DawnPower.jsx';
import { DawnPrayer } from './DawnPrayer.jsx';
import { DawnRoom } from './DawnRoom.jsx';
import { DawnStreams } from './DawnStreams.jsx';
import { DawnWinter } from './DawnWinter.jsx';
import './dawn.css';

export const theme = 'dusk';

/**
 * First light: the page is one morning, from the rose of the first light to the clear paper of the prayer. Photographs come up in rounds of light, and giving
 * is a room of light that opens out of the button that was pressed (DawnRoom.jsx).
 * words, giving: ../../README.md
 */
export default function Dawn({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form, extra } = words;
  const gift = useGift(giving);
  // 'shut' | 'open' | 'leaving': the light is on its way back into the button
  const [room, setRoom] = useState('shut');
  // Whatever was pressed last: the light comes out of it, and the focus goes back to it
  const pressed = useRef(null);
  const heroWords = useRef(null);
  const lastButton = useRef(null);

  const give = (button) => {
    gift.start(button.gift);
    setRoom('open');
  };
  const shut = () => {
    setRoom('shut');
    gift.close();
  };

  return (
    <>
      <main className="dawn" onClickCapture={(e) => (pressed.current = e.target.closest('button'))}>
        <div className="page-part"><DawnHero {...hero} heading={form.heading} onGift={give} wordsRef={heroWords} /></div>
        <div className="page-part"><DawnPower {...dana} /></div>
        <div className="page-part"><DawnStreams {...streams} /></div>
        <div className="page-part"><DawnNoon text={extra.annadanam} /></div>
        {winter && <div className="page-part"><DawnWinter {...winter} onGift={give} /></div>}
        <div className="page-part"><DawnNitya {...nitya} onGift={give} /></div>
        <div className="page-part"><DawnFires {...fires} close={form.close} /></div>
        <div className="page-part"><DawnPrayer {...prayer} onGift={give} buttonRef={lastButton} /></div>
        <DanaBar bar={bar} onGift={give} after={heroWords} last={lastButton} open={room === 'open'} />
      </main>
      {room !== 'shut' && (
        <DawnRoom words={form} verse={dana.sanskrit} gift={gift} opener={pressed.current} isLeaving={room === 'leaving'} onLeave={() => setRoom('leaving')} onGone={shut} />
      )}
    </>
  );
}
