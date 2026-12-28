import { BlogCard, CardDay, CardPhoto, CardSubject, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-middle.css';

/** All in the middle: a square photo, the subject in small capitals, a large title, the day. */
export function CardMiddle({ article, words, soon }) {
  return (
    <BlogCard className="card-middle" data-rises="" data-lights="">
      <CardPhoto article={article} shape={1} soon={soon} />
      <div className="card-middle__words" data-lights="1">
        <CardSubject article={article} role="t-label" />
        <CardTitle article={article} role="t-heading-l" className="card-middle__title" />
        <p className="card-middle__day t-meta"><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</p>
      </div>
    </BlogCard>
  );
}
