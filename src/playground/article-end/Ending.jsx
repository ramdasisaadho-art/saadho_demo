import { useRef } from 'react';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import './ending.css';

/**
 * What every end here has: its last words, which come one after the other as one gets to them, and Save and Share, the last and quietest.
 * article, words, lang: as ArticleEnd.jsx is given them;  isHere: left out, it finds out by itself;  children: the words, each a <Says>
 */
export function Ending({ article, words, lang, isHere, className, children }) {
  const said = useRef(null);
  const isSeen = useInView(said, 1);
  return (
    <div className={cx('ending t-body', (isHere ?? isSeen) && 'is-here', className)} data-part="end" data-share-in>
      <div ref={said} className="ending__words" lang={lang}>{children}</div>
      <div className="ending__tools">
        <ArticleTools article={article} words={words} />
      </div>
    </div>
  );
}

/** Some of the last words. at: when they come, ms after one has got there;  as: the role they are set in */
export const Says = ({ at, as, className, children, ...props }) => (
  <span {...props} className={cx('ending__says', as, className)} style={{ '--at': `${at}ms` }}>{children}</span>
);
