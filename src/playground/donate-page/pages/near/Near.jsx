import { useCallback, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { NearCauses } from './NearCauses.jsx';
import { NearFires } from './NearFires.jsx';
import { NearFirst } from './NearFirst.jsx';
import { NearGive } from './NearGive.jsx';
import { NearNitya } from './NearNitya.jsx';
import { NearPrayer } from './NearPrayer.jsx';
import { NearStreams } from './NearStreams.jsx';
import { NearTurns } from './NearTurns.jsx';
import { NearWinter } from './NearWinter.jsx';
import './near.css';

export const theme = 'dusk';

/**
 * They step out onto the paper: the whole Donate page. People come out of their photographs onto our paper, and when one has given their world comes back round them.
 * What Gurudev says of giving (words.dana.quote) stands on the first screen, beside him, and not with the four it opens in the document.
 */
export default function Near({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form } = words;
  const first = useRef(null);
  const last = useRef(null);
  const give = useRef(null);
  const [isGiving, setGiving] = useState(false);
  // The page's pictures of those who stand for a cause, by its key: at the giving they come along
  const people = useRef({});
  const offer = useCallback((button, e) => give.current.offer(button, e), []);
  const parts = [
    <NearFirst name={form.heading} slides={hero.slides} note={hero.note} quote={dana.quote} onGift={offer} buttonRef={first} />,
    <NearCauses slides={hero.slides} label={hero.label} onGift={offer} people={people} />,
    <NearTurns words={dana} />,
    <NearStreams words={streams} />,
    winter && <NearWinter words={winter} onGift={offer} />,
    <NearNitya words={nitya} onGift={offer} />,
    <NearFires words={fires} hint={hero.hint} />,
    <NearPrayer words={prayer} onGift={offer} buttonRef={last} />,
  ].filter(Boolean);
  return (
    <>
      <main className="near">
        {parts.map((part) => <div key={part.type.name} className="page-part">{part}</div>)}
        <DanaBar bar={bar} onGift={offer} after={first} last={last} open={isGiving} />
      </main>
      <NearGive ref={give} words={form} giving={giving} people={people} onOpenChange={setGiving} />
    </>
  );
}
