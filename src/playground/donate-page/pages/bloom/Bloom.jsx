import { BloomGifts } from './BloomGifts.jsx';
import { BloomHero } from './BloomHero.jsx';
import { useGoesOver } from './useGoesOver.js';
import './bloom.css';

export const theme = 'dusk';

/**
 * The first screen and the section after it, held together by one offering, painted: a leaf and a few marigolds, the simplest that can be laid before someone. As one
 * scrolls, the leaf goes and four of its flowers stay: they are the four gifts of giving. Each opens when it is pressed.
 */
export default function Bloom({ words }) {
  const { page, measure } = useGoesOver();
  return (
    <main className="bloom-page" ref={page}>
      <BloomHero words={words.hero} offer={words.bar.button} onLies={measure} />
      <BloomGifts words={words.dana} />
    </main>
  );
}
