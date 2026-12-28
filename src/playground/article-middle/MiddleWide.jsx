import { useLayoutEffect, useRef } from 'react';
import { CardPhoto } from '#sections/Articles/card/BlogCard.jsx';
import { whenSized } from '#components/talks/whenSized.js';
import { CardWay, MiddleCard, MiddleDay, MiddleSign, MiddleSubject, MiddleSummary, MiddleTitle, useTurn } from '#sections/Articles/card/MiddleCard.jsx';
import { MiddlePoints } from './MiddlePoints.jsx';
import './middle-wide.css';

/** The card opens to its side, over its neighbour's place: a second page with the points. The last of a row opens to the left; on a
    phone the page comes out under it. */
export function MiddleWide({ article, words, soon, ...given }) {
  const opening = useTurn(given);
  const card = useRef(null);
  useLayoutEffect(() => {
    const el = card.current;
    const list = el.closest('ul, ol') ?? el.parentElement;
    return whenSized([el], () => {
      const isLast = el.getBoundingClientRect().right + el.offsetWidth > list.getBoundingClientRect().right;
      return () => {
        el.dataset.side = isLast ? 'left' : 'right';
      };
    });
  }, []);
  return (
    <MiddleCard className="middle-wide" opening={opening} ref={card} data-rises="" data-lights="">
      <div className="middle-wide__body">
        <CardPhoto article={article} shape={4 / 3} soon={soon} className="middle-wide__photo" />
        <div className="middle__words">
          <MiddleSubject article={article} />
          <MiddleTitle article={article} />
          <MiddleSummary article={article} />
        </div>
        <MiddleDay article={article} words={words} />
        <MiddleSign article={article} words={words} opening={opening} />
        <CardWay article={article} />
      </div>
      <div className="middle-wide__aside">
        <div className="middle-wide__page">
          <MiddlePoints article={article} opening={opening} role="t-body" mark={(i) => <span className="middle-wide__figure t-heading" aria-hidden="true">{i + 1}</span>} />
          <CardWay article={article} />
        </div>
      </div>
    </MiddleCard>
  );
}
