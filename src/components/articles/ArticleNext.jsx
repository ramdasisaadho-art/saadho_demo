import { arrives } from '#components/arrive/arrives.js';
import { MoreLink } from '#components/MoreLink.jsx';
import { island } from '#lib/island.jsx';
import { ArticlesGrid } from '#sections/Articles/ArticlesGrid.jsx';
import './article-next.css';

/** What comes after an article: those close to it, as the cards of the articles' page, and the way back to all.
    articles, words, base: as ArticleHead.jsx */
export function ArticleNext({ articles, words, base }) {
  return (
    <section className="article-next" aria-labelledby="next">
      {articles.length > 0 && (
        <>
          <h2 className="article-next__name t-title-s" id="next" ref={arrives} data-yields>{words.article.next}</h2>
          <ArticlesGrid articles={articles} words={words.card} isFirst={false} even />
        </>
      )}
      <MoreLink className="article-next__all" label={words.article.back} href={base} />
    </section>
  );
}

export default island(ArticleNext);
