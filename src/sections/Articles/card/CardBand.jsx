import { CardPhoto } from './BlogCard.jsx';
import { CardWay, MiddleCard, MiddleDay, MiddlePoints, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, useTurn } from './MiddleCard.jsx';
import { useBand } from './useBand.js';
import './card-band.css';

/** What stays of a photo in the band, as its framing says (assets/images.yaml, band, else position): how far across it, and how far down, from 0 to 1. */
const seenIn = ({ position = '50% 50%', band = position } = {}) => {
  const [x, y] = band.split(' ').map((part) => parseFloat(part) / 100);
  return { '--photo-x': x, '--photo-y': y };
};

const Points = (given) => <MiddlePoints {...given} mark={(i) => i > 0 && <span className="card-band__line" />} />;

/**
 * The card of the articles' page. Opened, it keeps its size: the photo draws up to a low band, the title goes up with it, and the points
 * take the summary's place. Laid wide (IsLarge, BlogCard.jsx) the photo draws aside to a narrow one, the words follow it, and the points
 * have the place where they were. What it is given: MiddleCard.jsx.
 * Short: what one reads in it once it is open, given { className, article, opening };  Day: the line over its sign, given { article, words }
 */
export function CardBand({ article, words, soon, Short = Points, Day = MiddleDay, ...given }) {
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
        <Day article={article} words={words} />
        {article.points?.length > 0 && <MiddleSign article={article} words={words} opening={opening} />}
      </div>
      <Short className="card-band__points" article={article} opening={opening} />
      <CardWay article={article} />
    </MiddleCard>
  );
}
