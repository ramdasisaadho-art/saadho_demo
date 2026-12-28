import { BlogCard, CardDay, CardPhoto, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-tall.css';

/** A tall photo on the bare page, a large title and the day: nothing else. */
export function CardTall({ article, words, soon }) {
  return (
    <BlogCard className="card-tall">
      <CardPhoto className="card-tall__photo" article={article} shape={4 / 5} soon={soon} data-lights="" />
      <div className="card-tall__words" data-rises="" data-lights="2">
        <CardTitle article={article} role="t-heading-l" className="card-tall__title" />
        <p className="card-tall__day t-meta"><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</p>
      </div>
    </BlogCard>
  );
}
CardTall.isBare = true;
