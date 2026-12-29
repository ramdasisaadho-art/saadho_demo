import { useRef } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { DoorsFires } from './DoorsFires.jsx';
import { DoorsNitya } from './DoorsNitya.jsx';
import { DoorsOpen } from './DoorsOpen.jsx';
import { DoorsPower } from './DoorsPower.jsx';
import { DoorsPrayer } from './DoorsPrayer.jsx';
import { DoorsStreams } from './DoorsStreams.jsx';
import { DoorsWinter } from './DoorsWinter.jsx';
import { DoorsGive } from './give/DoorsGive.jsx';
import './doors.css';

export const theme = 'dusk';

/**
 * Four doors: a photograph under one low arch for each thing one can give to, and the one that is pressed opens wide. Every photograph of the page
 * stands under that arch.
 * words, giving: ../../README.md
 */
export default function Doors({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form } = words;
  const gift = useGift(giving);
  const sheet = useRef(null);
  const first = useRef(null);
  const last = useRef(null);
  const pressed = useRef(null);
  const give = (...asked) => sheet.current.give(...asked);
  return (
    <main className="doors">
      <div className="page-part"><DoorsOpen {...hero} heading={form.heading} sanskrit={dana.sanskrit} onGift={give} firstButton={first} /></div>
      <div className="page-part"><DoorsPower {...dana} /></div>
      <div className="page-part"><DoorsStreams {...streams} /></div>
      {winter && <div className="page-part"><DoorsWinter {...winter} onGift={give} /></div>}
      <div className="page-part"><DoorsNitya {...nitya} onGift={give} /></div>
      <div className="page-part"><DoorsFires {...fires} /></div>
      <div className="page-part"><DoorsPrayer {...prayer} onGift={give} buttonRef={last} /></div>
      {/* (the bar says which button of the words was pressed, and not where that stands: the sheet comes out of it. So the bar stays under the sheet) */}
      <div onClickCapture={(e) => (pressed.current = e)}>
        <DanaBar bar={bar} onGift={(button) => give(button, pressed.current.target.closest('button'), pressed.current.nativeEvent.pointerType === 'touch')} after={first} last={last} />
      </div>
      <DoorsGive ref={sheet} gift={gift} form={form} sanskrit={dana.sanskrit} pause={prayer.pause} />
    </main>
  );
}
