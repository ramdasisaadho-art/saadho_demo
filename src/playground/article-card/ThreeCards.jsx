import { useLayoutEffect, useRef } from 'react';
import { arrivesHere } from '#components/arrive/arrives.js';
import { THREE_ARTICLES } from './threeArticles.js';
import './three-cards.css';

const WORDS = { minutes: 'min', readOn: 'Read on' };

/**
 * The same three articles on the cards of one design, as they would stand in a row.
 * isAway:  they have still to come into view; after that they come as on the page
 * columns: how many stand in a row on a laptop
 * isBare:  they have no ground of their own, so that one needs more room under it to stand apart from the next
 */
export function ThreeCards({ Card, isAway = false, columns = 3, isBare = false }) {
  const list = useRef(null);
  const wasAway = useRef(false);
  useLayoutEffect(() => {
    const cards = [...list.current.children];
    const comes = wasAway.current && !isAway;
    wasAway.current = isAway;
    if (isAway) for (const card of cards) card.dataset.below = 'parts';
    if (!comes) return undefined;
    const ends = cards.map(arrivesHere);
    return () => ends.forEach((end) => end?.());
  }, [isAway]);
  return (
    <ul className="three-cards" ref={list} data-columns={columns} data-bare={isBare || undefined}>
      {THREE_ARTICLES.map((article) => (
        <li key={article.slug}>
          {/* It leads nowhere yet: here it has a link all the same, so that the keyboard finds it */}
          <Card article={{ ...article, href: '#' }} words={WORDS} soon />
        </li>
      ))}
    </ul>
  );
}
