import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { CardBand } from '#sections/Articles/card/CardBand.jsx';
import { MiddleDay } from '#sections/Articles/card/MiddleCard.jsx';
import { aroundIn } from './shortWords.js';
import './short-card.css';

/*
  The articles' card as it is (CardBand.jsx), with another thing to read in it once it is open. Each of the four is a `Short`, made of a
  ShortText with parts in it (.short__part, each with its place in the order, --i): they come one after the other, and the way into the
  article last, in the day's place.
*/

/** The day; open, it gives way to what leads on. For the eye: the title is the link. */
function WayIn({ article, words }) {
  const { lang, minutes } = article;
  const { read, minutes: unit } = aroundIn(lang);
  return (
    <div className="way-in">
      <MiddleDay article={article} words={words} />
      <p className="way-in__read t-meta" lang={lang} aria-hidden="true">
        <span className="t-strong">{read}</span>
        <span>{`· ${minutes} ${unit}`}</span>
        <ArrowIcon className="icon-arrow--sm" />
      </p>
    </div>
  );
}

export const ShortCard = ({ Short, ...given }) => <CardBand {...given} Short={Short} Day={WayIn} />;

export const ShortText = ({ article: { lang }, opening: { isOpen, id }, className, children }) => (
  <div className={cx('short', className)} id={id} lang={lang} inert={!isOpen}>
    {children}
  </div>
);

/** The small body, in the letters of its language. */
export const smallBody = (lang) => cx('t-body-s', lang === 'hi' && 't-hindi');
