import { BlogCard, CardDay, CardPhoto, CardText, CardTitle } from '#sections/Articles/card/BlogCard.jsx';
import './card-like-video.css';

/** A sister of the videos' cards: a wide photo with its day and minutes in the corner, a title, and two lines that end in "Read on". */
export function CardLikeVideo({ article, words, soon }) {
  return (
    <BlogCard className="card-like-video">
      <CardPhoto className="card-like-video__photo" article={article} shape={16 / 9} part={1.4} soon={soon} data-lights="">
        <p className="card-like-video__day t-meta"><CardDay article={article} />{` · ${article.minutes} ${words.minutes}`}</p>
      </CardPhoto>
      <div className="card-like-video__words" data-rises="" data-lights="1">
        <CardTitle article={article} />
        <CardText className="card-like-video__text" text={article.opening} lang={article.lang}>
          <span className="card-like-video__on t-meta" aria-hidden="true">{words.readOn}</span>
        </CardText>
      </div>
    </BlogCard>
  );
}
CardLikeVideo.columns = 2;
CardLikeVideo.isBare = true;
