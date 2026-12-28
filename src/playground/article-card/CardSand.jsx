import { BlogCard, CardDay, CardPhoto, CardSubject, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-sand.css';

/** Flat on warm sand, the photo set into it with a little room round it, and the subject on the photo. */
export function CardSand({ article, words, soon }) {
  return (
    <BlogCard className="card-sand" data-rises="" data-lights="">
      <CardPhoto className="card-sand__photo" article={article} shape={4 / 3} soon={soon}>
        <CardSubject article={article} className="card-sand__subject" />
      </CardPhoto>
      <div className="card-sand__words" data-lights="1">
        <CardTitle article={article} />
        <p className="card-sand__foot t-meta">
          <CardDay article={article} />
          <span>{`${article.minutes} ${words.minutes}`}</span>
        </p>
      </div>
    </BlogCard>
  );
}
