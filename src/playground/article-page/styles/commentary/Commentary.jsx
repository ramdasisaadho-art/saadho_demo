import { useRef } from 'react';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Words } from '../../given/Words.jsx';
import { lettersOf } from './lettersOf.js';
import { Verse } from './Verse.jsx';
import { VerseEnd } from './VerseEnd.jsx';
import './commentary.css';

const Picture = ({ photo, caption, eager }) => (
  <figure className="commentary__photo" style={{ '--own': `${photo.width}px`, '--shape': photo.width / photo.height, '--tint': photo.tint }}>
    <Photo photo={photo} sizes="min(92vw, 780px)" eager={eager} />
    {caption && <figcaption className="t-meta">{caption}</figcaption>}
  </figure>
);

/** A first paragraph of no more letters than this is a sentence one can stop at. */
const SHORT = 170;

/** How each kind of block is drawn (given/blocksOf.js). */
const DRAWN = {
  paragraph: ({ html, isStrong }) => <Words className={cx(isStrong && 'commentary__who')} html={html} />,
  heading: ({ html, id }) => <Words as="h2" id={id} html={html} />,
  'small-heading': ({ html, id }) => <Words as="h3" id={id} html={html} />,
  quotation: Verse,
  verse: ({ html }) => <Words as="blockquote" className="commentary__asked" html={html} />,
  list: ({ items, isNumbered, start = 1 }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return (
      <List className="commentary__list" start={isNumbered ? start : undefined}>
        {items.map((html, i) => (
          <li key={i}>
            {isNumbered && <span className="commentary__number" aria-hidden="true">{start + i}</span>}
            <Words as="div" html={html} />
          </li>
        ))}
      </List>
    );
  },
  photo: Picture,
  stroke: () => <VerseEnd className="commentary__pause" />,
  signature: Signed,
};

/** What it can open with, over the photo. */
const OPENS = {
  quotation: (first) => <Verse {...first} isFirst />,
  paragraph: ({ html }) => <Words className="commentary__opening" html={html} />,
};

/** The last words, as the last verse. */
function Signed({ blessing, name }) {
  const signed = useRef(null);
  const isHere = useInView(signed, 1);
  return (
    <div ref={signed} className={cx('commentary__signed', isHere && 'is-here')}>
      {blessing && <p className="commentary__blessing">{blessing}</p>}
      <VerseEnd name={name} drawn={isHere} className="commentary__signed-by" />
    </div>
  );
}

/**
 * The article as a verse and its commentary: what is quoted stands large and wide on the page's axis, and what explains it is a narrow,
 * quieter column in the sans under it. The quotation it opens with, or its first short sentence, is read before all else,
 * then the photo is seen.
 */
export default function Commentary({ title, lang, photo, facts, blocks, site }) {
  const { subject, day, date, minutes, language, from } = facts;
  const [first, ...others] = blocks;
  const Opens = OPENS[first.kind === 'paragraph' && lettersOf(first.html) > SHORT ? undefined : first.kind];
  // Some have no last words: the brush closes them
  const isSigned = blocks.at(-1).kind === 'signature';
  return (
    <div className="commentary container">
      <article>
        <div className="commentary__top" data-share-in>
          <a className="commentary__back t-meta" href={site.base}><ArrowIcon /> {site.words.article.back}</a>
          <ArticleTools {...site.tools} />
        </div>
        <header className="commentary__head">
          <p className="commentary__subject t-label"><a href={subject.href}>{subject.name}</a></p>
          <h1 className="commentary__title" lang={lang}>{title}</h1>
          <p className="commentary__facts t-meta"><time dateTime={date}>{day}</time>{` · ${[minutes, language].filter(Boolean).join(' · ')}`}</p>
          {from && <p className="commentary__facts t-meta">{from}</p>}
        </header>
        <div className="commentary__text" lang={lang}>
          {Opens && <Opens {...first} />}
          {photo && <Picture photo={photo} eager />}
          {(Opens ? others : blocks).map(({ kind, ...block }, i) => {
            const Block = DRAWN[kind];
            return <Block key={i} {...block} />;
          })}
          {!isSigned && <VerseEnd className="commentary__pause" />}
        </div>
      </article>
      <ArticleNext articles={site.next} words={site.words} base={site.base} />
    </div>
  );
}
