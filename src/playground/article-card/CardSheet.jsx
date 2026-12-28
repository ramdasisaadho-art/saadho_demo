import { BlogCard, CardArrow, CardDay, CardPhoto, CardSubject, CardText, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-sheet.css';

/** On a sheet of our lighter paper: photo, subject, title, one thought of it, and a foot under a line of the brush. */
export function CardSheet({ article, words, soon }) {
  return (
    <BlogCard className="card-sheet" data-rises="" data-lights="">
      <CardPhoto article={article} shape={3 / 2} soon={soon} />
      <div className="card-sheet__words" data-lights="1">
        <CardSubject article={article} />
        <CardTitle article={article} className="card-sheet__title" />
        <CardText className="card-sheet__text" text={article.line} lang={article.lang} />
        <p className="card-sheet__foot t-meta">
          <span><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</span>
          <CardArrow />
        </p>
      </div>
    </BlogCard>
  );
}
