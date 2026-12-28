import { CardPhoto } from '#sections/Articles/card/BlogCard.jsx';
import { CardWay, MiddleCard, MiddleDay, MiddlePoints, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, useTurn } from './MiddleCard.jsx';
import { useRoom } from './useRoom.js';
import './middle-band.css';

/** The card keeps its size: the photo draws up to a low band, the title goes up with it, and the points take the summary's place. */
export function MiddleBand({ article, words, soon, ...given }) {
  const opening = useTurn(given);
  const card = useRoom({ band: 92 });
  return (
    <MiddleCard className="middle-band" opening={opening} ref={card} data-rises="" data-lights="">
      <CardPhoto article={article} shape={4 / 3} soon={soon} className="middle-band__photo" />
      <div className="middle__words middle-band__words">
        <MiddleSubject article={article} />
        <MiddleTitle article={article} />
        <div className="middle__turns middle-band__turns">
          <MiddleSummary article={article} />
          <MiddlePoints article={article} opening={opening} mark={(i) => i > 0 && <span className="middle-band__line" />} />
        </div>
      </div>
      <div className="middle__foot middle-band__foot">
        <MiddleDay article={article} words={words} />
        <MiddleSign article={article} words={words} opening={opening} />
      </div>
      <CardWay article={article} />
    </MiddleCard>
  );
}
