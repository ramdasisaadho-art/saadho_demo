import { useEffect, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { OpeningRow } from '#components/rows/OpeningRow.jsx';
import { cutBy } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import { drawn } from '#lib/motion.js';
import { shortOf } from '#sections/Articles/card/shorts.js';
import { smallBody } from '#sections/Articles/card/ShortText.jsx';
import './article-opening.css';

/** How far across its photo the square is cut, from 0 to 1: at what it is of (assets/images.yaml, band, else position). */
const cutAt = ({ position = '50% 50%', band = position }) => parseFloat(band) / 100;

/**
 * An article as a row that opens where it stands (rows/OpeningRow.jsx): its photo, its summary, what it says in short, in its own kind
 * (sections/Articles/card/shorts.js), and the way to it, which its open photo is too.
 * article: as lib/articles/listed.js has it;  words: a card's, in its language;  open, onTurn(slug): useOpenRows's
 */
export function ArticleOpening({ article, words, open, onTurn }) {
  const { slug, href, title, lang, topics, published, day, minutes, summary, picture } = article;
  return (
    <OpeningRow
      data-next
      style={picture && { '--left': cutAt(picture) }}
      title={title}
      lang={lang}
      href={href}
      turnLabel={words.inShort}
      turnLang={lang}
      tint={picture?.tint}
      picture={
        // For the hand and the eye: the keyboard and a screen reader have the title
        <a className="article-opening__photo" href={href} tabIndex={-1} aria-hidden="true" data-lights>
          {picture && <Photo photo={picture} sizes={`calc(${cutBy(picture, 16 / 9)} * min(92vw, 640px))`} />}
        </a>
      }
      line={
        <>
          {topics[0]} · <time dateTime={published}>{day}</time>
          {` · ${minutes} ${words.minutes}`}
        </>
      }
      open={open}
      onTurn={() => onTurn(slug)}
    >
      {summary && <p className={cx('opening-row__summary', smallBody(lang))} lang={lang}>{summary}</p>}
      <InShort article={article} words={words} open={open} />
      <MoreLink
        className="opening-row__onward"
        href={href}
        label={
          <span lang={lang}>
            {words.read}
            <span className="visually-hidden">: {title}</span>
          </span>
        }
      />
    </OpeningRow>
  );
}

/** What it says in short: its parts come one after the other, as in its card, once the row that opens has been drawn with it. */
function InShort({ article, words, open }) {
  const Short = shortOf(article);
  const [isOpen, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    let isHere = true;
    drawn().then(() => isHere && setOpen(true));
    return () => {
      isHere = false;
      setOpen(false);
    };
  }, [open]);
  return Short && (
    <div className={cx('article-opening__short', isOpen && 'is-open')}>
      <Short article={article} opening={{ isOpen }} words={words} />
    </div>
  );
}
