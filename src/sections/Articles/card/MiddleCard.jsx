import { useId, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SwapWords } from '#components/talks/SwapWords.jsx';
import { cx } from '#lib/cx.js';
import { BlogCard, CardDay, CardSubject, CardTitle } from './BlogCard.jsx';
import './middle-card.css';

/*
  An article's card with everything in the middle, that opens to three or four points of what the article says. What the designs of it
  share (CardBand.jsx, the page's; those it was chosen from: src/playground/article-middle): two things to press, the sign that opens it and
  shuts it again, and all the rest of the card, which is the article, once it has an `href`. How it opens is each design's own. A card is
  given { article, words, soon }, as any (BlogCard.jsx), and
    article.summary, article.points   what its writer says of it
    words                             beside those of a card: inShort, close: the sign's, as it is shut and open
    isOpen, onTurn                    whether it is open, and what a press on the sign asks for; without them it keeps that itself
  All that moves does so by CSS transitions, so that a press halfway turns it round where it is.
*/

/** { isOpen, turn, id: of its points } */
export function useTurn({ isOpen: given, onTurn }) {
  const [own, setOwn] = useState(false);
  const isOpen = given ?? own;
  return { isOpen, id: useId(), turn: onTurn ?? (() => setOwn(!own)) };
}

/** The card. Esc shuts it. */
export function MiddleCard({ opening: { isOpen, turn }, className, children, ...rest }) {
  const shut = (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    e.stopPropagation();
    turn();
  };
  return (
    <BlogCard className={cx('middle', isOpen && 'is-open', className)} onKeyDown={shut} {...rest}>
      {children}
    </BlogCard>
  );
}

/** Lies over what is to lead to the article: for the hand; the keyboard and a screen reader have the title. */
export const CardWay = ({ article: { href } }) => href && <a className="middle__way" href={href} tabIndex={-1} aria-hidden="true" />;

export const MiddleSubject = ({ article }) => <CardSubject article={article} role="t-label" />;

/** Whose words they are, after a dash at the end of a title, stays together: no name is parted. */
function wholeName(title) {
  const at = title.lastIndexOf(' — ') + 3;
  return at < 3 ? title : <>{title.slice(0, at)}<span className="middle__name">{title.slice(at)}</span></>;
}

export const MiddleTitle = ({ article }) => <CardTitle article={{ ...article, title: wholeName(article.title) }} role="t-highlight" className="middle__title" />;

export const MiddleSummary = ({ article: { summary, lang } }) => summary && <p className={cx('middle__summary t-body-s', lang === 'hi' && 't-hindi')} lang={lang}>{summary}</p>;

export const MiddleDay = ({ article, words }) => (
  <p className="middle__day t-meta">
    <CardDay article={article} />
    {` · ${article.minutes} ${words.minutes}`}
  </p>
);

/** What opens it. children: what it shows, if not its words and an arrow;  bare: the arrow alone */
export function MiddleSign({ article, words, opening: { isOpen, turn, id }, bare, className, style, children }) {
  return (
    <button type="button" style={style} className={cx('middle__sign t-meta', className)} aria-expanded={isOpen} aria-controls={id} onClick={turn}>
      <span className="visually-hidden">{`${words.inShort}: ${article.title}`}</span>
      {children ?? (
        <>
          {!bare && <SignWords words={words} isOpen={isOpen} />}
          <PenIcon name="down" className="middle__arrow" />
        </>
      )}
    </button>
  );
}

export const SignWords = ({ words, isOpen }) => (
  <span aria-hidden="true">
    <SwapWords words={words.inShort} others={words.close} isOther={isOpen} centred />
  </span>
);

/** What it says, point by point. role: the type;  between: what stands before each */
export function MiddlePoints({ article: { points = [], lang }, opening: { isOpen, id }, role = 't-body-s', mark, className }) {
  return (
    <ul className={cx('middle__points', role, lang === 'hi' && 't-hindi', className)} id={id} lang={lang} inert={!isOpen}>
      {points.map((point, i) => (
        <li key={point} style={{ '--i': i }}>
          {mark?.(i)}
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}
