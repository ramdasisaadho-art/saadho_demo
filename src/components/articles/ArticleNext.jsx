import { useMemo } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { NextRows } from '#components/rows/NextRows.jsx';
import { useOpenRows } from '#components/rows/useOpenRows.js';
import { island } from '#lib/island.jsx';
import { ArticleOpening } from './ArticleOpening.jsx';
import './article-next.css';

/** What comes after an article: those close to it, as rows that open where they stand, as after a talk, and the way back to all.
    articles, words, base: as ArticleHead.jsx */
export function ArticleNext({ articles, words, base }) {
  const rows = useMemo(() => articles.map(({ slug }) => ({ id: slug })), [articles]);
  const { open, turn } = useOpenRows(rows);
  return (
    <NextRows
      // (t-body: the measure is so many of the body's letters)
      className="article-next t-body"
      name={words.article.next}
      foot={<MoreLink className="next-rows__onward" label={words.article.back} href={base} />}
    >
      {articles.map((article) => (
        <ArticleOpening key={article.slug} article={article} words={words.card[article.lang]} open={open.has(article.slug)} onTurn={turn} />
      ))}
    </NextRows>
  );
}

export default island(ArticleNext);
