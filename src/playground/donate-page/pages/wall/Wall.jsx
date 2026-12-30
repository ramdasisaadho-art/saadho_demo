import { useGift } from '../../given/useGift.js';
import { WallCauses } from './WallCauses.jsx';
import { WallGifts } from './WallGifts.jsx';
import { WallPicture } from './WallPicture.jsx';
import { WallSentence } from './WallSentence.jsx';
import './wall.css';

export const theme = 'dusk';

/**
 * Gurudev sits beside you, and his warm wall is the page: the four one can give to stand on it, then his own sentence; and as one goes on the wall
 * thins out to our paper, where what giving does is told. The first screen and the section after it.
 */
export default function Wall({ words, giving }) {
  const { hero, dana, form } = words;
  const gift = useGift(giving);
  return (
    <main className="wall">
      <div className="wall__on" data-nav="dark">
        <WallPicture />
        <div className="container wall__beside">
          <section className="page-part wall__first" aria-labelledby="wall-name">
            <h1 className="visually-hidden" id="wall-name">{form.heading}</h1>
            {/* Another list (with the campaign, or without it) begins anew */}
            <WallCauses key={hero.slides.length} hero={hero} onGift={(button) => gift.start(button.gift)} />
          </section>
          <WallSentence dana={dana} />
        </div>
      </div>
      <WallGifts dana={dana} />
    </main>
  );
}
