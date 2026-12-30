import { useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ApartCauses } from './ApartCauses.jsx';
import { ApartPair } from './ApartPair.jsx';
import { ApartTitle } from './ApartTitle.jsx';
import { PAIRS } from './photos.js';
import { useFollowsScroll } from './useFollowsScroll.js';
import { useSwipes } from './useSwipes.js';
import './apart-opening.css';

/** The button while nothing is chosen. */
const ANY = 'any';

/**
 * The first screen, and what it turns into: a stage that stays in the window while its two halves of a photograph come together. Everything on it follows
 * the scroll, both ways (apart-opening.css). It is the page's own title and one button; when one of the causes is chosen, the photograph, the button
 * and a line are that one's.
 * hero: the page's words for it;  give: the button that belongs to no single cause;  sutra: the line in Sanskrit that comes to light when the halves have met
 */
export function ApartOpening({ hero, give, sutra }) {
  const { title, second, slides, label, note } = hero;
  const [chosen, setChosen] = useState(null);
  // -1 while nothing is chosen, and when the campaign has ended whose cause it was
  const at = slides.findIndex((slide) => slide.key === chosen);
  const track = useRef(null);
  useFollowsScroll(track);
  const swipes = useSwipes((by) => {
    const next = slides[Math.max(0, at) + by];
    if (next) setChosen(next.key);
  });
  const faces = Object.fromEntries([[ANY, give], ...slides.map(({ key, buttons }) => [key, buttons[0]])].map(([key, { label: says }]) => [key, { label: says, icon: <ArrowIcon /> }]));
  return (
    <div className="apart-opening" ref={track}>
      <div className="apart-opening__stage" {...swipes}>
        <ApartPair
          pairs={slides.map(({ key }) => ({ key, ...PAIRS[key] }))}
          now={slides[Math.max(0, at)].key}
          className="apart-opening__pair"
          halfClass="apart-opening__half"
        />
        <section className="apart-opening__words" aria-labelledby="apart-title">
          <ApartTitle id="apart-title" title={title} second={second} />
          <div className="apart-opening__give">
            <Button faces={faces} face={at < 0 ? ANY : chosen} />
          </div>
          <ApartCauses slides={slides} chosen={at < 0 ? null : chosen} onChoose={setChosen} label={label} />
          <p className="apart-opening__note t-body-s">{note}</p>
        </section>
        <p className="apart-opening__sutra" lang="sa">{sutra}</p>
      </div>
    </div>
  );
}
