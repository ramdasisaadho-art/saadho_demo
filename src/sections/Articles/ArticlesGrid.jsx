import { arrives } from '#components/arrive/arrives.js';
import { IsLarge } from './card/BlogCard.jsx';
import { CardBand } from './card/CardBand.jsx';
import './articles-grid.css';

/**
 * Articles as cards: the first of them large, its photo beside its words, and the others under it in even rows, which come one
 * after another as one scrolls; what is left for a last row stands in its middle.
 * articles, words: ArticlesPage.jsx, `words.card`: a card's, by the language of its article
 * isFirst: they begin the list; else they go on with it, and none is large
 * Card:    how one stands in it (card/BlogCard.jsx says what it is given). The page's card is the one named here
 */
export function ArticlesGrid({ articles, words, isFirst = true, Card = CardBand }) {
  const [large, others] = isFirst ? [articles[0], articles.slice(1)] : [null, articles];
  return (
    <div className="articles-grid">
      {large && (
        <IsLarge value={true}>
          <Card article={large} words={words[large.lang]} soon />
        </IsLarge>
      )}
      {others.length > 0 && (
        <ul className="articles-grid__others" data-columns={Card.columns ?? 3} data-bare={Card.isBare || undefined}>
          {others.map((article) => (
            <li key={article.slug} ref={arrives}>
              <Card article={article} words={words[article.lang]} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
