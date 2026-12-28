import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { cutBy } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import { ArticlesMore } from '#sections/Articles/ArticlesMore.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/quiet-card.css';
import '#sections/parts/section-item.css';
import './articles-cards.css';

// How wide a picture's place is, as articles-cards.css lays them: [from this width of the window on, so wide]
const NEWEST = [[1200, '670px'], [700, '56vw'], [0, '92vw']];
const IN_GRID = [[1200, '352px'], [1000, '30vw'], [700, '45vw'], [0, '92vw']];

/** `sizes` for a picture that is cut to 3:2. */
const sizesOf = (picture, places) =>
  places.map(([from, width]) => `${from ? `(min-width: ${from}px) ` : ''}calc(${cutBy(picture, 3 / 2)} * ${width})`).join(', ');

/**
 * An article: its photo, its title, a few lines of it, and its day. With an `href` all of it is the link.
 * large: the newest, at the head of the page: its words beside its photo
 * soon:  it is on screen as the page opens
 */
function ArticleCard({ article, words, large = false, soon = false }) {
  const { picture, lang, href, title } = article;
  return (
    <article className={cx('article-card', large && 'article-card--large quiet-card')}>
      <div className="article-card__picture" style={{ '--tint': picture?.tint }}>
        {picture && <Photo photo={picture} sizes={sizesOf(picture, large ? NEWEST : IN_GRID)} eager={soon} fetchPriority={large ? 'high' : undefined} />}
      </div>
      <div className="article-card__words">
        <h2 className={cx('article-card__title', large ? 't-title-s' : 't-heading')} lang={lang}>
          {href ? <a className="article-card__link" href={href}>{title}</a> : title}
        </h2>
        <p className={cx('article-card__opening section-item__words', large ? 't-body' : 't-body-s', lang === 'hi' && 't-hindi')} lang={lang}>
          {article.opening}
        </p>
        <p className="article-card__about t-meta">
          <time dateTime={article.published}>{article.day}</time>
          {` · ${article.minutes} ${words.minutes}`}
          {article.from && ` · ${article.from}`}
        </p>
      </div>
    </article>
  );
}

/** The page of the articles as a blog's: the newest large, the others under it as cards. What it is given: ArticlesList.jsx. */
export function ArticlesCards({ id, eyebrow, title, titleEm, intro, articles, words }) {
  return (
    <Section id={id} column={false} className="articles-cards">
      <SectionHead id={id} as="h1" className="articles-cards__head" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <ArticlesMore articles={articles} words={words} draw={(shown, { first }) => {
        const [newest, others] = first ? [null, shown] : [shown[0], shown.slice(1)];
        return (
          <>
            {newest && <ArticleCard article={newest} words={words} large soon />}
            <ul className="articles-cards__others">
              {others.map((article) => (
                <li key={article.slug} ref={arrives}>
                  <ArticleCard article={article} words={words} />
                </li>
              ))}
            </ul>
          </>
        );
      }} />
    </Section>
  );
}
