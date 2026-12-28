import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { island } from '#lib/island.jsx';
import { ArticleTools } from './ArticleTools.jsx';
import './article-end.css';

/**
 * Where an article ends, as a teacher closes a letter: his blessing, a stroke of the brush under it, and who gives it; across from them
 * Save and Share, as at the page's top. They come as one gets there, one after the other.
 * article, words: ArticleTools.jsx;  lang: the article's
 * signed: { blessing, name }, its last words (lib/articles/typeset.js). Without a name the stroke ends it, and without either it stands alone
 */
export function ArticleEnd({ article, words, signed, lang }) {
  const close = useRef(null);
  const isHere = useInView(close, 1);
  return (
    // (t-body: the measure is so many of the body's letters)
    <div className="article-end t-body" data-part="end" data-share-in>
      <div ref={close} className={cx('article-end__signed', isHere && 'is-here')} lang={lang}>
        {signed && <p className="article-end__blessing t-statement-l" data-said="blessing">{signed.blessing}</p>}
        <Ornament name="rule-s" drawn={isHere} className="article-end__line" />
        {signed?.name && <p className="article-end__name t-author" data-said="name">{signed.name}</p>}
      </div>
      <div className="article-end__tools">
        <ArticleTools article={article} words={words} />
      </div>
    </div>
  );
}

export default island(ArticleEnd);
