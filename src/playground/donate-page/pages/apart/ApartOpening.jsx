import { useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ApartAbout } from './ApartAbout.jsx';
import { ApartCauses } from './ApartCauses.jsx';
import { ApartOften } from './ApartOften.jsx';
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
 * the scroll, both ways (apart-opening.css). First of all it says that one gives here: the page's own title, once or every month, one button, and the
 * note for the tax. What one can give to comes after that; when one is chosen, the photograph, the button and a few small words are that one's.
 * hero: the page's words for it;  give: the button that belongs to no single cause;  often: what a gift given once is called, and one of every month;
 * sutra: the line in Sanskrit that comes to light when the halves have met
 */
export function ApartOpening({ hero, give, often, sutra }) {
  const { title, second, slides, label, note } = hero;
  const [chosen, setChosen] = useState(null);
  // -1 while nothing is chosen, and when the campaign has ended whose cause it was
  const at = slides.findIndex((slide) => slide.key === chosen);
  // The gift of every month is no cause among the others: it is chosen over the button
  const monthly = slides.find(({ buttons }) => buttons[0].gift.monthly);
  const isMonthly = chosen === monthly.key;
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
            <ApartOften ways={often} isMonthly={isMonthly} onChoose={(every) => every !== isMonthly && setChosen(every ? monthly.key : null)} />
            <Button faces={faces} face={at < 0 ? ANY : chosen} />
            <p className="apart-opening__note t-body-s">{note}</p>
          </div>
          <div className="apart-opening__to">
            <ApartCauses causes={slides.filter((slide) => slide !== monthly)} chosen={at < 0 ? null : chosen} onChoose={setChosen} label={label} />
            <ApartAbout slides={slides} named={monthly.key} chosen={at < 0 ? null : chosen} />
          </div>
        </section>
        <p className="apart-opening__sutra" lang="sa">{sutra}</p>
      </div>
    </div>
  );
}
