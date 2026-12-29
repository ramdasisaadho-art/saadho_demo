import { createRef, useMemo, useRef, useState } from 'react';
import { GalleryCards } from '#sections/Gallery/GalleryCards.jsx';
import { DanaBar } from '../../given/DanaBar.jsx';
import { MOMENTS } from './photos.js';
import { WalkAnnadanam } from './WalkAnnadanam.jsx';
import { WalkDana } from './WalkDana.jsx';
import { WalkForm } from './WalkForm.jsx';
import { WalkHero } from './WalkHero.jsx';
import { WalkNitya } from './WalkNitya.jsx';
import { WalkPrayer } from './WalkPrayer.jsx';
import { WalkStreams } from './WalkStreams.jsx';
import { WalkWinter } from './WalkWinter.jsx';
import './walk.css';

export const theme = 'dusk';

/**
 * The Donate page as a walk past photographs: the hero is a row of them, Winter Seva is told along a path of them, and the form grows out of
 * the one that is in front. While Winter Seva doesn't run, Nitya Dāna and the five fires change their grounds, so that no two sands meet.
 */
export default function Walk({ words, giving }) {
  const { hero, dana, streams, extra, winter, nitya, fires, prayer, bar, form } = words;
  const giftForm = useRef(null);
  const barBox = useRef(null);
  const lastButton = useRef(null);
  const slideButtons = useMemo(() => hero.slides.map(() => createRef()), [hero.slides]);
  // The button the form was opened from, while it is open
  const [pressed, setPressed] = useState(null);
  const offer = (button, event, picture) => giftForm.current.offer(button, event, picture);

  return (
    <main className="dana-walk">
      <div className="page-part">
        <WalkHero key={hero.slides.length} words={hero} title={form.heading} onGift={offer} giftRefs={slideButtons} />
      </div>
      <div className="page-part">
        <WalkDana words={dana} />
      </div>
      <div className="page-part">
        <WalkStreams words={streams}>
          <WalkAnnadanam text={extra.annadanam} />
        </WalkStreams>
      </div>
      {winter && (
        <div className="page-part">
          <WalkWinter words={winter} onGift={offer} />
        </div>
      )}
      <div className="page-part">
        <WalkNitya words={nitya} surface={winter ? 'sand' : 'paper'} onGift={offer} />
      </div>
      <div className="page-part">
        <GalleryCards id="fires" title={fires.heading} intro={fires.text} photos={MOMENTS} surface={winter ? 'paper' : 'sand'} />
      </div>
      <div className="page-part">
        <WalkPrayer words={prayer} onGift={offer} giftRef={lastButton} />
      </div>
      {/* The form folds back into the bar's own button, so the bar stays under it when it was opened from there */}
      <div ref={barBox}>
        <DanaBar
          bar={bar}
          after={slideButtons}
          last={lastButton}
          open={Boolean(pressed) && !barBox.current?.contains(pressed)}
          onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('button'), nativeEvent: {} })}
        />
      </div>
      <WalkForm ref={giftForm} words={form} giving={giving} onActiveChange={setPressed} />
    </main>
  );
}
