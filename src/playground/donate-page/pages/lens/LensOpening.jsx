import { useEffect, useRef, useState } from 'react';
import { LensGifts } from './LensGifts.jsx';
import { LensHero } from './LensHero.jsx';
import { LensPicture } from './LensPicture.jsx';
import { PHOTOS } from './photos.js';
import { useLens } from './useLens.js';
import { usePaperRises } from './usePaperRises.js';
import './lens-opening.css';

/**
 * The first screen and the beginning of the section after it, in one scene: the photograph stays in the window for a while as one scrolls on, and the sharpness
 * goes from the one who receives to the one who gives. That is all that moves. At its foot lies the page's paper: on it what one can give to, and afterwards,
 * in the same place, what giving does.
 * hero: words.hero;  offer: the button that belongs to none of them (words.bar.button);  giving: what there is to give;  dana: words.dana
 */
export function LensOpening({ hero, offer, giving, dana }) {
  const lens = useLens();
  // Which of the four gifts is read
  const [open, setOpen] = useState(null);
  const paper = usePaperRises(`${lens.said} ${open}`);

  // Back at the first screen none is open
  const turn = useRef(null);
  useEffect(() => {
    const seen = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && setOpen(null));
    seen.observe(turn.current);
    return () => seen.disconnect();
  }, []);

  const { words, isDark } = PHOTOS[lens.said];
  return (
    <div className="lens-opening">
      <div className="lens-opening__turn" ref={turn} />
      <div className="lens-opening__stage" data-nav={isDark ? 'dark' : undefined}>
        <div className="lens-opening__photos" ref={lens.stage}>
          {lens.photos.map(({ key, isSoft }) => <LensPicture key={key} photo={PHOTOS[key]} isSoft={isSoft} />)}
        </div>
        <div className="lens-opening__paper" ref={paper}>
          <div className="lens-opening__ground" data-on-paper />
          <LensHero hero={hero} offer={offer} giving={giving} lens={lens} place={words.before} />
          <LensGifts dana={dana} place={words.after} open={open} onOpen={setOpen} />
        </div>
      </div>
    </div>
  );
}
