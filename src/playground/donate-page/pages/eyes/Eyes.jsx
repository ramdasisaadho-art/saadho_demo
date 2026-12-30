import { useState } from 'react';
import { EyesHer } from './EyesHer.jsx';
import { EyesHero } from './EyesHero.jsx';
import { EyesSays } from './EyesSays.jsx';
import './eyes.css';

export const theme = 'dusk';

/**
 * The page closes its eyes. The first screen looks out into the world, at a gift that goes from hand to hand. As one scrolls, its light grows warm and soft, the
 * lids come down, and in the warm dark behind them sits the one who gives, where the face of the first photograph was. She stays, and beside her come a
 * few words at a time: “Dāna transforms the one who gives”, Gurudev’s sentence, and the four gifts, each of which says more when it is asked.
 * Only the first screen and the section after it. The photographs stand on one stage, which stays in the window; the words go over it (eyes.css).
 */
export default function Eyes({ words: { hero, dana, bar, form } }) {
  // What one has chosen to give to; none at first, for the page is about all of it
  const [cause, setCause] = useState(null);
  return (
    <main className="eyes">
      <div className="eyes-way" data-nav="dark">
        <div className="eyes-stage">
          <EyesHero hero={hero} button={bar.button} often={form.tabs} cause={cause} onCause={setCause} />
          <EyesHer />
        </div>
        <EyesSays dana={dana} />
      </div>
      {/* Where the page goes on, on its paper */}
      <div className="eyes-after" />
    </main>
  );
}
