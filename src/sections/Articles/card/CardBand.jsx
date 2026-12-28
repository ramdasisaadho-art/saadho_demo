import { CardPhoto } from './BlogCard.jsx';
import { CardWay, MiddleCard, MiddleDay, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, useTurn } from './MiddleCard.jsx';
import { shortOf } from './shorts.js';
import { useBand } from './useBand.js';
import { WayIn } from './WayIn.jsx';
import './card-band.css';

/** What stays of a photo in the band, as its framing says (assets/images.yaml, band, else position): how far across it, and how far down, from 0 to 1. */
const seenIn = ({ position = '50% 50%', band = position } = {}) => {
  const [x, y] = band.split(' ').map((part) => parseFloat(part) / 100);
  return { '--photo-x': x, '--photo-y': y };
};

/**
 * The card of the articles' page. Opened, it keeps its size: the photo draws up to a low band, the title goes up with it, and what the
 * article says in short takes the summary's place. Laid wide (IsLarge, BlogCard.jsx) the photo draws aside to a narrow one, the words follow
 * it, and the short has the place where they were. What it is given: MiddleCard.jsx.
 * Short: the kind of it, by what the article has (shorts.js), or one that is being tried. Without any the card doesn't open.
 */
export function CardBand({ article, words, soon, Short = shortOf(article), ...given }) {
  const opening = useTurn(given);
  const card = useBand();
  return (
    <MiddleCard className="card-band" opening={opening} ref={card} style={seenIn(article.picture)} data-rises="" data-lights="">
      <CardPhoto article={article} shape={4 / 3} soon={soon} className="card-band__photo" />
      <div className="middle__words card-band__words">
        <MiddleSubject article={article} />
        <MiddleTitle article={article} />
        <MiddleSummary article={article} />
      </div>
      <div className="card-band__foot">
        {Short ? <WayIn article={article} words={words} /> : <MiddleDay article={article} words={words} />}
        {Short && <MiddleSign article={article} words={words} opening={opening} />}
      </div>
      {Short && <Short className="card-band__short" article={article} opening={opening} words={words} />}
      <CardWay article={article} />
    </MiddleCard>
  );
}
