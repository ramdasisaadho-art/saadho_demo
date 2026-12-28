import { Ornament } from '#components/icons/Ornament.jsx';
import { CardPhoto } from '#sections/Articles/card/BlogCard.jsx';
import { CardWay, MiddleCard, MiddleDay, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, useTurn } from '#sections/Articles/card/MiddleCard.jsx';
import { MiddlePoints } from './MiddlePoints.jsx';
import './middle-grows.css';

/** The card grows downward, and draws the round sign on its lower edge along. Its neighbours stay as high as they are. */
export function MiddleGrows({ article, words, soon, ...given }) {
  const opening = useTurn(given);
  return (
    <MiddleCard className="middle-grows" opening={opening} data-rises="" data-lights="">
      <div className="middle-grows__body">
        <CardPhoto article={article} shape={4 / 3} soon={soon} className="middle-grows__photo" />
        <div className="middle__words">
          <MiddleSubject article={article} />
          <MiddleTitle article={article} />
          <MiddleSummary article={article} />
        </div>
        <MiddleDay article={article} words={words} />
        <CardWay article={article} />
      </div>
      <div className="middle-grows__more">
        <MiddleSign className="middle-grows__sign" article={article} words={words} opening={opening} bare />
        <div className="middle-grows__room">
          <MiddlePoints article={article} opening={opening} mark={() => <Ornament name="bead" className="middle-grows__bead" />} />
        </div>
        <CardWay article={article} />
      </div>
    </MiddleCard>
  );
}
