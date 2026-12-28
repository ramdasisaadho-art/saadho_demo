import { BlogCard, CardArrow, CardDay, CardPhoto, CardSubject, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-tinted.css';

/** Each card in the colour of its own photo, made light: photo and words are one piece. */
export function CardTinted({ article, words, soon }) {
  return (
    <BlogCard className="card-tinted" style={{ '--tint': article.picture?.tint }} data-rises="" data-lights="">
      <CardPhoto article={article} shape={4 / 3} soon={soon} />
      <div className="card-tinted__words" data-lights="1">
        <CardTitle article={article} role="t-heading-l" />
        <div className="card-tinted__foot t-meta">
          <div>
            <CardSubject article={article} className="card-tinted__subject" />
            <p><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</p>
          </div>
          <CardArrow />
        </div>
      </div>
    </BlogCard>
  );
}
