import { createContext, useContext } from 'react';
import { Photo } from '#components/Photo.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { useIsCut } from '#components/talks/useIsCut.js';
import { cutBy } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import './blog-card.css';

/*
  What the blog cards share: the whole card is one thing to press, and what it says of an article. How a card looks, and in what order
  its parts stand, is each design's own (CardBand.jsx; others: src/playground/article-card). Every design is given
  { article, words, soon }, as the grid of the articles' page gives it (../ArticlesGrid.jsx, which names the one that is used):
    article  as lib/articles/listed.js has it;  words: `card` in content/site/articles.yaml, those of its language
    soon     it is on screen as the page opens
  It may say how many stand in a row on a laptop (Card.columns, else three), and that it has no ground of its own (Card.isBare).
  The photo of the one that is pressed grows into the article's page (data-next, data-becomes-film: components/talks/wayOver.js).
  How it comes into view is said on its parts, data-rises and data-lights (components/arrive/arrives.js).
*/

/** Whether the card in it is the large one: any design, laid wide, its photo on the left. */
export const IsLarge = createContext(false);

/** The card itself. Its arrow moves as a hand comes to any part of it (data-greets, icons/iconHand.js). */
export const BlogCard = ({ className, children, ...rest }) => (
  <article className={cx('blog-card', useContext(IsLarge) && 'blog-card--large', className)} data-greets="" data-next {...rest}>
    {children}
  </article>
);

// How wide a card is, in three columns, in two, and alone: [from this width of the window on, so wide]
const PLACES = [[1200, '380px'], [1000, '31vw'], [700, '46vw'], [0, '92vw']];
const LARGE = [[1200, '700px'], [700, '57vw'], [0, '92vw']];

/**
 * Its photo. shape: its width by its height;  part: how wide it is, by a card in three columns;  children: what lies on it.
 * An article without one has its place in a calm colour.
 */
export function CardPhoto({ article: { picture }, shape, part = 1, soon, className, children, ...rest }) {
  const isLarge = useContext(IsLarge);
  const cut = picture && cutBy(picture, shape) * (isLarge ? 1 : part);
  const sizes = picture && (isLarge ? LARGE : PLACES).map(([from, width]) => `${from ? `(min-width: ${from}px) ` : ''}calc(${cut} * ${width})`).join(', ');
  return (
    <div className={cx('blog-card__photo', className)} style={{ '--shape': shape, '--tint': picture?.tint }} data-becomes-film={picture && ''} {...rest}>
      {picture && <Photo photo={picture} sizes={sizes} eager={soon} />}
      {children}
    </div>
  );
}

/** Its title: with an `href` a link that covers the card. role: the type it wears; on the large card it has a small title's */
export const CardTitle = ({ article: { title, lang, href }, role = 't-heading', className }) => (
  <h2 className={cx('blog-card__title', useContext(IsLarge) ? 't-title-s' : role, className)} lang={lang}>
    {href ? <a className="blog-card__link" href={href}><span>{title}</span></a> : <span>{title}</span>}
  </h2>
);

/** What it is about, in the talks' own words. */
export const CardSubject = ({ article: { topics }, role = 't-meta', className }) => topics[0] && <p className={cx('blog-card__subject', role, className)}>{topics[0]}</p>;

export const CardDay = ({ article: { published, day } }) => <time dateTime={published}>{day}</time>;

/** A few words of it, on at most --lines lines; where there are more, the last ones fade. children: what stands at their end */
export function CardText({ text, lang, role = 't-body', className, children }) {
  const { says, isCut } = useIsCut(text);
  return (
    <div className={cx('blog-card__text', role, lang === 'hi' && 't-hindi', className)} data-cut={isCut || undefined}>
      <div className="blog-card__says" ref={says}>
        <p lang={lang}>
          {text}
          {children && <> {children}</>}
        </p>
      </div>
      {isCut && children}
    </div>
  );
}

export const CardArrow = () => <ArrowIcon className="blog-card__arrow" />;
