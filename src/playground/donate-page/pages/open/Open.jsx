import { useMemo, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { OpenLayer } from './layer/OpenLayer.jsx';
import { OpenFires } from './OpenFires.jsx';
import { OpenFirst, slidesOf } from './OpenFirst.jsx';
import { OpenGrain } from './OpenGrain.jsx';
import { OpenNitya } from './OpenNitya.jsx';
import { OpenPower } from './OpenPower.jsx';
import { OpenPrayer } from './OpenPrayer.jsx';
import { OpenStreams, streamsOf } from './OpenStreams.jsx';
import { OpenWinter, winterOf } from './OpenWinter.jsx';
import './open.css';

export const theme = 'dusk';

/**
 * Photographs that open: a page of large photographs with only their names. One that is pressed grows into a sheet that lies over the page: at its top
 * the photograph, under it its words, and under those the giving, on one page without steps. The page itself stands still meanwhile.
 */
export default function Open({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const gift = useGift(giving);
  const layer = useRef(null);
  const places = useRef({});
  const barBox = useRef(null);
  const lastButton = useRef(null);
  // What the layer grew out of, while it is open
  const [pressed, setPressed] = useState(null);

  // In an opened photograph a button that gives leads down to the giving; on the page it opens the giving alone
  const { slides, two, caps } = useMemo(() => {
    const down = (button) => {
      gift.start(button.gift);
      layer.current.toGiving();
    };
    return { slides: slidesOf(hero, down), two: streamsOf(streams, bar.button, down), caps: winter && winterOf(winter, down) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);
  const openAt = (pages) => (key) => layer.current.open({ pages, at: key, places });
  const offer = (button, { currentTarget: from }) => {
    gift.start(button.gift);
    layer.current.open({ from });
  };

  return (
    <main className="dana-open">
      <div className="page-part">
        <OpenFirst key={slides.length} title={form.heading} note={hero.note} label={hero.label} pages={slides} places={places} onOpen={openAt(slides)} button={bar.button} onGift={offer} />
      </div>
      <div className="page-part">
        <OpenPower words={dana} />
      </div>
      <div className="page-part">
        <OpenStreams words={streams} pages={two} places={places} onOpen={openAt(two)} />
      </div>
      <div className="page-part">
        <OpenGrain text={extra.annadanam} />
      </div>
      {winter && (
        <div className="page-part">
          <OpenWinter words={winter} pages={caps} places={places} onOpen={openAt(caps)} onGift={offer} />
        </div>
      )}
      <div className="page-part">
        <OpenNitya words={nitya} onGift={offer} />
      </div>
      <div className="page-part">
        <OpenFires words={fires} />
      </div>
      <div className="page-part">
        <OpenPrayer words={prayer} onGift={offer} giftRef={lastButton} />
      </div>
      {/* The layer goes back into the bar's own button, so the bar stays under it when it was opened from there */}
      <div ref={barBox}>
        <DanaBar
          bar={bar}
          last={lastButton}
          open={Boolean(pressed) && !barBox.current?.contains(pressed)}
          onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('button') })}
        />
      </div>
      <OpenLayer ref={layer} gift={gift} words={form} pause={prayer.pause} hint={hero.hint} onActiveChange={setPressed} />
    </main>
  );
}
