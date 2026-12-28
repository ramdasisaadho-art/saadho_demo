import { BlogCard, CardDay, CardPhoto, CardSubject, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-beside.css';

/** The photo beside the words, in one low card: two in a row on a laptop, and on a phone more of them on one screen. */
export function CardBeside({ article, words, soon }) {
  return (
    <BlogCard className="card-beside" data-rises="" data-lights="">
      <CardPhoto className="card-beside__photo" article={article} shape={4 / 5} part={0.55} soon={soon} />
      <div className="card-beside__words" data-lights="1">
        <CardSubject article={article} />
        <CardTitle article={article} className="card-beside__title" />
        <p className="card-beside__day t-meta"><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</p>
      </div>
    </BlogCard>
  );
}
CardBeside.columns = 2;
