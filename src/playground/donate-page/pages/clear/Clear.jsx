import { useState } from 'react';
import { ClearHero } from './ClearHero.jsx';
import { ClearLeaf } from './ClearLeaf.jsx';
import { ClearSays } from './ClearSays.jsx';
import { ClearVoice } from './ClearVoice.jsx';
import { useTurned } from './useTurned.js';
import './clear.css';

export const theme = 'dusk';

/**
 * The photograph has another side. The first screen lies open like a book on our paper: at the left “Donate to Saadho”, at the right a gift going from hand to
 * hand. As one scrolls, the photograph turns over as a leaf does, and on its back is the one who gives, her eyes closed; where it lay, the words are there:
 * “Dāna transforms the one who gives”. After her, alone on the paper, Gurudev's sentence.
 * Only the first screen and the section after it. Both pages of the book, and the leaf, keep to one measure: clear.css.
 */
export default function Clear({ words: { hero, dana, bar } }) {
  // What one has chosen to give to; none at first, for the page is about all of it
  const [cause, setCause] = useState(null);
  const key = hero.slides.some((slide) => slide.key === cause) ? cause : null;
  const { way, showsFirst, showsSecond } = useTurned();
  return (
    <main className="clear">
      <div className="clear-way" ref={way}>
        <ClearHero hero={hero} button={bar.button} cause={key} onCause={setCause} onFocus={showsFirst} />
        <ClearSays dana={dana} onFocus={showsSecond} />
        <ClearLeaf causes={hero.slides.map((slide) => slide.key)} cause={key} />
      </div>
      <ClearVoice dana={dana} />
    </main>
  );
}
