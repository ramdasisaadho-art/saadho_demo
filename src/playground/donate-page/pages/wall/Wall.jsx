import { useGift } from '../../given/useGift.js';
import { WallFirst } from './WallFirst.jsx';
import { WallGifts } from './WallGifts.jsx';
import { WallPicture } from './WallPicture.jsx';
import { WallSentence } from './WallSentence.jsx';
import './wall.css';

export const theme = 'dusk';

/**
 * Gurudev sits beside you, and his warm wall is the page: its name stands on it, with what one can give to, then his own sentence; and as one goes on
 * the wall thins out to our paper, where what giving does is told. The first screen and the section after it.
 */
export default function Wall({ words, giving }) {
  const { hero, dana, bar } = words;
  const gift = useGift(giving);
  return (
    <main className="wall">
      <div className="wall__on">
        <WallPicture />
        <div className="container wall__beside">
          <WallFirst hero={hero} button={bar.button} onGift={(button) => gift.start(button.gift)} />
          <WallSentence dana={dana} />
        </div>
      </div>
      <WallGifts dana={dana} />
    </main>
  );
}
