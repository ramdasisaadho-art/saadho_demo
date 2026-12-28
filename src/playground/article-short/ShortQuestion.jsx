import { cx } from '#lib/cx.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { ShortText, smallBody } from './ShortCard.jsx';
import { shortOf } from './shortWords.js';
import './short-question.css';

/** The question the article answers, and how the answer begins: it fades into the way to the article. */
export function ShortQuestion({ article, opening, className }) {
  const { question, begins } = shortOf(article);
  return (
    <ShortText article={article} opening={opening} className={cx('short-question', className)}>
      <PenIcon name="question" className="short__part" />
      <p className="short-question__asks short__part t-heading" style={{ '--i': 1 }}>{question}</p>
      <p className={cx('short-question__begins', smallBody(article.lang))}>{begins}</p>
    </ShortText>
  );
}
