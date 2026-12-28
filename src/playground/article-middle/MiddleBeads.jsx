import { Ornament } from '#components/icons/Ornament.jsx';
import { laidIn } from '#lib/laidIn.js';
import { CardPhoto } from '#sections/Articles/card/BlogCard.jsx';
import { CardWay, MiddleCard, MiddleDay, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, SignWords, useTurn } from '#sections/Articles/card/MiddleCard.jsx';
import { MiddlePoints } from './MiddlePoints.jsx';
import { useRoom } from './useRoom.js';
import './middle-beads.css';

/** How far each bead of the sign goes to stand before its point. */
function beadsGo(card, up) {
  const points = [...card.querySelectorAll('.middle__points > li')];
  const beads = [...card.querySelectorAll('.middle-beads__bead')];
  const ways = beads.map((bead, i) => {
    const from = laidIn(bead, card);
    const to = laidIn(points[i], card);
    const line = parseFloat(getComputedStyle(points[i]).lineHeight);
    return [to.x - from.x, to.y - up + (line - bead.offsetHeight) / 2 - from.y];
  });
  return () =>
    beads.forEach((bead, i) => {
      bead.style.setProperty('--x', `${ways[i][0]}px`);
      bead.style.setProperty('--y', `${ways[i][1]}px`);
    });
}

/** The sign is a row of beads, one for each point. They rise, and each comes to stand before its own: the title and the summary give way
    to what they mark. The card keeps its size, and its photo. */
export function MiddleBeads({ article, words, soon, ...given }) {
  const opening = useTurn(given);
  const card = useRoom({ andThen: beadsGo });
  return (
    <MiddleCard className="middle-beads" opening={opening} ref={card} data-rises="" data-lights="">
      <CardPhoto article={article} shape={4 / 3} soon={soon} className="middle-beads__photo" />
      <div className="middle__words middle-beads__words">
        <MiddleSubject article={article} />
        <div className="middle__turns middle-beads__turns">
          <div className="middle-beads__first">
            <MiddleTitle article={article} />
            <MiddleSummary article={article} />
          </div>
          <MiddlePoints article={article} opening={opening} />
        </div>
      </div>
      <div className="middle__foot middle-beads__foot">
        <MiddleDay article={article} words={words} />
        <MiddleSign className="middle-beads__sign" style={{ '--count': article.points?.length ?? 0 }} article={article} words={words} opening={opening}>
          <span className="middle-beads__row" aria-hidden="true">
            {article.points?.map((point, i) => (
              <span className="middle-beads__bead" key={point} style={{ '--i': i }}>
                <Ornament name="bead" />
              </span>
            ))}
          </span>
          <span className="middle-beads__name"><SignWords words={words} isOpen={opening.isOpen} /></span>
        </MiddleSign>
      </div>
      <CardWay article={article} />
    </MiddleCard>
  );
}
