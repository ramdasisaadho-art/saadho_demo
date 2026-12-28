import { cx } from '#lib/cx.js';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './articles-rows.css';

// How wide a row's photo is drawn (articles-rows.css)
const SIZES = '(min-width: 1200px) 27rem, (min-width: 768px) 37vw, (min-width: 480px) 38vw, 90vw';

/**
 * The page of the articles as a quiet journal: one under another, each a wide row, its photo on the left and its words in the
 * middle of the photo's height, so that title after title stands on one line. What it is given: sections/Articles/ArticlesList.jsx
 */
export function ArticlesRows({ id, eyebrow, title, titleEm, intro, articles, words }) {
  return (
    <Section id={id} column={false} className="articles-rows">
      <SectionHead id={id} as="h1" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} className="articles-rows__head" />
      <ul className="articles-rows__all">
        {articles.map((article, i) => (
          <li key={article.slug} ref={arrives} className="articles-rows__one">
            <div className="articles-rows__photo" style={{ '--tint': article.picture?.tint }}>
              {article.picture && <Photo photo={article.picture} sizes={SIZES} eager={i < 2} fetchPriority={i === 0 ? 'high' : undefined} />}
            </div>
            <h2 className="articles-rows__title t-heading-l" lang={article.lang}>
              {article.href ? <a className="articles-rows__link" href={article.href}>{article.title}</a> : article.title}
            </h2>
            <p className={cx('articles-rows__opening t-body', article.lang === 'hi' && 't-hindi')} lang={article.lang}>{article.opening}</p>
            <p className="articles-rows__about t-meta">
              <time dateTime={article.published}>{article.day}</time>
              {` · ${article.minutes} ${words.minutes}`}
              {article.from && ` · ${article.from}`}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
