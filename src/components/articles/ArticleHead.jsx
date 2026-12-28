import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import './article-head.css';

/** A title of more letters than this is a long line, and is set a step smaller. */
const LONG = 40;

/**
 * An article's name, on one axis: its subject, its title, when it was written and how long it takes, where it stood first, and its photo,
 * whole and never larger than it is. Ships no script. What Share's panel would cover a half of gives way to it (data-yields).
 * article: as lib/articles/listed.js gives it;  words: { article, card, language }: the page's, a card's by language, and the name of Hindi;  base: the articles' address
 */
export function ArticleHead({ article, words, base }) {
  const { title, lang, topics, topicKeys, published, day, minutes, from, picture } = article;
  const isLong = title.replace(/\p{M}/gu, '').length > LONG;
  return (
    <header className="article-head">
      <p className="article-head__subject t-label" data-yields>
        <a href={`${base}/on/${topicKeys[0]}`}>{topics[0]}</a>
      </p>
      <h1 className={cx('article-head__title', isLong ? 't-title-s' : 't-title')} lang={lang} data-yields>{title}</h1>
      <p className="article-head__day t-meta" data-yields>
        <time dateTime={published}>{day}</time>
        {` · ${minutes} ${words.card[lang].minutes}`}
        {lang === 'hi' && ` · ${words.language.hi}`}
      </p>
      {from && <p className="article-head__from t-meta" data-yields>{say(words.article.from, { paper: from })}</p>}
      {picture && (
        // (id: the page waits for it before it is shown, pages/articles/[slug].astro)
        <div className="article-head__photo" id="photo" data-way-place style={{ '--own': `${picture.width}px`, '--shape': picture.width / picture.height, '--tint': picture.tint }}>
          <Photo photo={picture} sizes={`min(100vw, 880px, ${picture.width}px)`} eager fetchPriority="high" />
        </div>
      )}
    </header>
  );
}
