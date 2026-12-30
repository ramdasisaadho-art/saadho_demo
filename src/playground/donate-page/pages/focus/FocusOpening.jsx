import { FocusHero } from './FocusHero.jsx';
import { FocusPicture } from './FocusPicture.jsx';
import { FocusPower } from './FocusPower.jsx';
import './focus-opening.css';

/**
 * The first screen, and the beginning of the section after it, in one scene: the photograph stays in the window while one scrolls on, and the sharpness goes
 * from him to her. Its movement is the scroll's own (focus-opening.css has the scene; each part says its own share of it).
 * hero, offer, amountLabel, giving: FocusHero's;  dana: words.dana
 */
export function FocusOpening({ hero, offer, amountLabel, giving, dana }) {
  return (
    <div className="focus-opening">
      <div className="focus-opening__stage" data-nav="dark">
        <FocusPicture />
        <FocusHero hero={hero} offer={offer} amountLabel={amountLabel} giving={giving} />
        <FocusPower dana={dana} />
      </div>
    </div>
  );
}
