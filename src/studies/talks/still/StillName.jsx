import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { inHindiLetters, langOf, lengthInWords, monthOf } from '#lib/talks/tell.js';
import './still-name.css';

/** What a talk is called, and when it was. children: what stands on the line of its month
    isApart: the month stands by itself, at the head of the place its card gives the two
    isLarge: a size larger, for a talk that leads the others */
export function StillName({ talk, className, isApart, isLarge, children, ...rest }) {
  const { words } = useTalksContext();
  const inHindi = talk.language === 'hi' && !inHindiLetters(talk.title);
  return (
    <div className={cx('still-name', isApart && 'still-name--apart', className)} {...rest}>
      <h2 className={cx('still-name__title', isLarge ? 't-heading-l' : 't-heading')}>
        <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
          {talk.title}
        </a>
      </h2>
      <div className="still-name__line">
        <p className="still-name__when t-meta">
          <span className="visually-hidden">{lengthInWords(talk.seconds, words.list)} · </span>
          {monthOf(talk.published)}
          {inHindi && ` · ${words.list.inHindi}`}
        </p>
        {children}
      </div>
    </div>
  );
}
