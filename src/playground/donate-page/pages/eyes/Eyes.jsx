import { useState } from 'react';
import { EyesHero } from './EyesHero.jsx';
import { EyesWithin } from './EyesWithin.jsx';
import { EyesGifts } from './EyesGifts.jsx';
import './eyes.css';

export const theme = 'dusk';

/**
 * The page closes its eyes. The first screen looks out into the world, at those who receive. As one scrolls, its light grows warm and soft, the
 * lids come down, and in the warm dark behind them sits the one who gives: “Dāna transforms the one who gives”.
 * Only the first screen and the section after it. Both stand on one stage, which stays in the window while the eyes close (eyes.css).
 */
export default function Eyes({ words: { hero, dana, form } }) {
  const [cause, setCause] = useState(hero.slides[0].key);
  return (
    <main className="eyes">
      <div className="eyes-dark" data-nav="dark">
        <div className="eyes-way">
          <div className="eyes-stage">
            <EyesHero hero={hero} name={form.heading} cause={cause} onCause={setCause} />
            <EyesWithin dana={dana} />
          </div>
        </div>
        <EyesGifts items={dana.items} />
      </div>
      {/* Where the page goes on, on its paper */}
      <div className="eyes-after" />
    </main>
  );
}
