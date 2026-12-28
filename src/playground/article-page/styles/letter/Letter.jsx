import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { LetterClose } from '#studies/article/letter/LetterClose.jsx';
import { Words } from '../../given/Words.jsx';
import './letter.css';

const LaidIn = ({ photo, caption, eager }) => (
  <figure className="letter__photo" style={{ '--own': `${photo.width}px`, '--shape': photo.width / photo.height, '--tint': photo.tint }}>
    <Photo photo={photo} sizes="min(92vw, 600px)" eager={eager} />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

/** How each kind of block is written (given/blocksOf.js). The last words are LetterClose's. */
const WRITTEN = {
  paragraph: ({ html, isStrong }) => <Words className={cx(isStrong && 'letter__who')} html={html} />,
  heading: ({ html, id }) => <Words as="h2" id={id} html={html} />,
  'small-heading': ({ html, id }) => <Words as="h3" id={id} html={html} />,
  quotation: ({ html, name }) => (
    <figure className="letter__quotation">
      <Words as="blockquote" html={html} />
      {name && <figcaption>{name}</figcaption>}
    </figure>
  ),
  verse: ({ html }) => <Words as="blockquote" className="letter__verse" html={html} />,
  list: ({ items, isNumbered, start = 1 }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return (
      <List className="letter__list" start={isNumbered ? start : undefined}>
        {items.map((html, i) => (
          <li key={i}>
            {isNumbered ? <span className="letter__number" aria-hidden="true">{start + i}</span> : <Ornament name="dot" className="letter__dot" />}
            <Words as="div" html={html} />
          </li>
        ))}
      </List>
    );
  },
  photo: LaidIn,
  stroke: () => <Ornament name="rule-m" className="letter__pause" />,
};

/**
 * The article as a letter on a paler sheet: the day at the top right, one narrow column in the serif with wide open lines, its photo laid in
 * after the first paragraph, and nothing beside it to press. All of it goes towards the name at its end, which stands under the day, to the right.
 */
export default function Letter({ title, lang, photo, facts, blocks, site }) {
  const { subject, day, date, minutes, language, from } = facts;
  const signature = blocks.find(({ kind }) => kind === 'signature');
  const text = blocks.filter((block) => block !== signature);
  // Where it opens with a quotation, that is not yet the letter
  const photoAfter = text.findIndex(({ kind }) => kind === 'paragraph');
  return (
    <div className="letter">
      <article className="letter__sheet">
        <header className="letter__head">
          <div className="letter__facts t-meta">
            <p><a className="letter__subject" href={subject.href}>{subject.name}</a>{` · ${[minutes, language].filter(Boolean).join(' · ')}`}</p>
            <p><time dateTime={date}>{day}</time></p>
          </div>
          <h1 className="letter__title" lang={lang}>{title}</h1>
          {from && <p className="letter__from t-meta">{from}</p>}
        </header>
        <div className="letter__text" lang={lang}>
          {text.flatMap(({ kind, ...block }, i) => {
            const Written = WRITTEN[kind];
            const written = <Written key={i} {...block} />;
            return photo && i === photoAfter ? [written, <LaidIn key="photo" photo={photo} eager />] : written;
          })}
        </div>
        <LetterClose {...signature} lang={lang} />
      </article>
      <div className="letter__after container">
        <div className="letter__tools" data-share-in>
          <ArticleTools {...site.tools} />
        </div>
        <ArticleNext articles={site.next} words={site.words} base={site.base} />
      </div>
    </div>
  );
}
