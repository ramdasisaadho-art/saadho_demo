import { useRef } from 'react';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Painting } from '../tools/shared/article-end/Painting.jsx';
import '#components/articles/article-end.css';
import './ink-end.css';

/**
 * Where an article ends, with one thing painted in ink: its blessing and who gives it, as on the page (components/articles/ArticleEnd.jsx),
 * and Save and Share. It is painted as one gets there, and the words come with it.
 * name      the design, for ink-end.css: where the painting lies, and the way it is uncovered
 * painting  what is painted (paintings.js)
 * isHere    false: not yet, wherever one is;  the rest: ArticleEnd's
 */
export function InkEnd({ name, painting, isHere = true, article, words, signed, lang }) {
  const close = useRef(null);
  const isSeen = useInView(close, 0.6) && isHere;
  return (
    <div className={`article-end ink-end ink-end--${name} t-body`} data-share-in>
      <div ref={close} className={cx('article-end__signed ink-end__signed', isSeen && 'is-here')} lang={lang}>
        <Painting painting={painting} className="ink-end__painting" />
        <p className="article-end__blessing ink-end__blessing t-statement-l">{signed.blessing}</p>
        {signed.name && <p className="article-end__name ink-end__name t-author">{signed.name}</p>}
      </div>
      <div className="article-end__tools ink-end__tools">
        <ArticleTools article={article} words={words} />
      </div>
    </div>
  );
}
