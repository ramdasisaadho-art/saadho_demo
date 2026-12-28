import { island } from '#lib/island.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { ArticlesCount } from './ArticlesCount.jsx';
import { ArticlesFind } from './ArticlesFind.jsx';
import { ArticlesGrid } from './ArticlesGrid.jsx';
import { ArticlesHero } from './ArticlesHero.jsx';
import { ArticlesMore } from './ArticlesMore.jsx';
import { useArticlesFind } from './useArticlesFind.js';
import './articles-page.css';

/**
 * The page of the articles: its head, with the search and the subjects in the dark over the photograph; how many there are, and
 * the language; the newest large and the others as cards, a few at a time.
 *
 *   id, title, intro?, picture   the head's (ArticlesHero.jsx)
 *   base, find  for useArticlesFind.js, which gives the articles that are left
 *   words      content/site/articles.yaml
 *   articles   all of them, newest first, each
 *     slug        its name, for a key
 *     href        where it is read: undefined for now. Without it an article is no link, and nothing to press or focus
 *     title       up to about 100 letters
 *     lang        'en' | 'hi': what it is written in, for `lang` on its title and opening
 *     day         '21 Jun 2023';  published: '2023-06-21', for <time dateTime>
 *     minutes     5
 *     topics      ['Mind', 'Emotions']: one or two names;  topicKeys, tagKeys: what it is filed under, by keys
 *     opening     one to three sentences
 *     line        one sentence of Gurudev's from it, in the article's language
 *     from?       'First Post': the paper it stood in first
 *     picture?    for <Photo photo={picture} sizes="…" />, in a place painted with var(--tint): picture.tint. Not every one has it
 *   Card       another card than the grid's own (ArticlesGrid.jsx)
 */
export function ArticlesPage({ id, title, intro, picture, base, articles: all, words, find: finds, Card }) {
  const { articles, view, turned, find, count } = useArticlesFind({ base, articles: all, words, find: finds });
  return (
    <>
      <ArticlesHero id={id} title={title} intro={intro} picture={picture}>
        <ArticlesFind {...find} />
      </ArticlesHero>
      <Section id={id} column={false} className="articles-page">
        <ArticlesCount {...count} />
        {articles.length > 0 && (
          <div className="articles-page__list" key={view} data-turned={turned || undefined}>
            <ArticlesMore
              articles={articles}
              words={words.foot}
              narrowed={count.narrowed}
              draw={(shown, { first }) => <ArticlesGrid articles={shown} words={words.card} isFirst={!first} Card={Card} />}
            />
          </div>
        )}
      </Section>
    </>
  );
}

export default island(ArticlesPage);
