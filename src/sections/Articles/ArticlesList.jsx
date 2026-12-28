import { island } from '#lib/island.jsx';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import '#sections/parts/section-item.css';
import { ArticlesHero } from './ArticlesHero.jsx';
import './articles-list.css';

/**
 * The page of the articles as a bare list. Every design of it is given the same:
 *
 *   id, title, intro?     the page's head, for ArticlesHero (its title is the page's h1)
 *   picture    the photograph at its head (ArticlesHero)
 *   words      { minutes: 'min', from: 'First published in' }: before or after what they are about
 *   articles   all of them, newest first, each
 *     slug        its name, for a key
 *     href        where it is read: undefined for now. Without it an article is no link, and nothing to press or focus
 *     title       up to about 100 letters
 *     lang        'en' | 'hi': what it is written in, for `lang` on its title and opening
 *     day         '21 Jun 2023';  published: '2023-06-21', for <time dateTime>
 *     minutes     5
 *     topics      ['Mind', 'Emotions']: one or two names
 *     opening     one to three sentences
 *     line        one sentence of Gurudev's from it, in the article's language. This list doesn't show it
 *     from?       'First Post': the paper it stood in first
 *     picture?    for <Photo photo={picture} sizes="…" />, in a place painted with var(--tint): picture.tint. Not every one has it
 */
export function ArticlesList({ id, title, intro, picture, articles, words }) {
  return (
    <>
      <ArticlesHero id={id} title={title} intro={intro} picture={picture} />
      <Section id={id} column={false} className="articles-list">
        <ul className="articles-list__all">
          {articles.map((article, i) => (
            <li key={article.slug} className="articles-list__one">
              {article.picture && (
                <div className="articles-list__picture" style={{ '--tint': article.picture.tint }}>
                  <Photo photo={article.picture} sizes="(min-width: 768px) 20rem, 90vw" eager={i === 0} />
                </div>
              )}
              <div className="articles-list__words">
                <h2 className="section-item__name t-heading" lang={article.lang}>
                  {article.href ? <a href={article.href}>{article.title}</a> : article.title}
                </h2>
                <p className="section-item__words t-body" lang={article.lang}>{article.opening}</p>
                <p className="articles-list__about t-meta">
                  <time dateTime={article.published}>{article.day}</time>
                  {` · ${article.minutes} ${words.minutes}`}
                  {article.from && ` · ${words.from} ${article.from}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

export default island(ArticlesList);
