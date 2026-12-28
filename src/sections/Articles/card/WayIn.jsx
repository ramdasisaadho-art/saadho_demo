import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MiddleDay } from './MiddleCard.jsx';
import './way-in.css';

/** The card's day; open, it gives way to what leads into the article. That is for the eye: the title is the link, once the article has an address. */
export function WayIn({ article, words }) {
  return (
    <div className="way-in">
      <MiddleDay article={article} words={words} />
      <p className="way-in__read t-meta" lang={article.lang} aria-hidden="true">
        <span className="t-strong">{words.read}</span>
        <span>{`· ${article.minutes} ${words.minutes}`}</span>
        <ArrowIcon className="icon-arrow--sm" />
      </p>
    </div>
  );
}
