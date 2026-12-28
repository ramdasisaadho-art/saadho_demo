import { BlogCard, CardArrow, CardDay, CardPhoto, CardSubject, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-title-first.css';

/** The words come first, large, and the photo closes the card; a round sign with an arrow lies on it. */
export function CardTitleFirst({ article, words, soon }) {
  return (
    <BlogCard className="card-title-first" data-rises="">
      <div className="card-title-first__words" data-lights="">
        <CardSubject article={article} />
        <CardTitle article={article} role="t-heading-l" className="card-title-first__title" />
        <p className="card-title-first__day t-meta"><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</p>
      </div>
      <CardPhoto article={article} shape={3 / 2} soon={soon} data-lights="1">
        <span className="card-title-first__sign"><CardArrow /></span>
      </CardPhoto>
    </BlogCard>
  );
}
