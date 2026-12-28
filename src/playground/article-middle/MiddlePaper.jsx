import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { CardPhoto } from '#sections/Articles/card/BlogCard.jsx';
import { CardWay, MiddleCard, MiddleDay, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, useTurn } from '#sections/Articles/card/MiddleCard.jsx';
import { MiddlePoints } from './MiddlePoints.jsx';
import './middle-paper.css';

/** A sheet of sand waits at the card's foot, and rises over all of it: the points have the whole card. */
export function MiddlePaper({ article, words, soon, ...given }) {
  const opening = useTurn(given);
  return (
    <MiddleCard className="middle-paper" opening={opening} data-rises="" data-lights="">
      <CardPhoto article={article} shape={4 / 3} soon={soon} className="middle-paper__photo" />
      <div className="middle__words">
        <MiddleSubject article={article} />
        <MiddleTitle article={article} />
        <MiddleSummary article={article} />
      </div>
      <MiddleDay article={article} words={words} />
      <CardWay article={article} />
      <div className="middle-paper__sheet">
        <MiddleSign className="middle-paper__sign" article={article} words={words} opening={opening} />
        <p className="middle-paper__title t-statement-s" lang={article.lang} aria-hidden="true">{article.title}</p>
        <MiddlePoints article={article} opening={opening} role="t-statement-s" mark={(i) => i > 0 && <Ornament name="rule-s" className="middle-paper__line" />} />
        <p className="middle-paper__on t-meta" aria-hidden="true">
          {words.read} <ArrowIcon className="icon-arrow--sm" />
        </p>
        <CardWay article={article} />
      </div>
    </MiddleCard>
  );
}
