import { useRef } from 'react';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Words } from '../../given/Words.jsx';
import { Land, Place } from './Place.jsx';
import './sky.css';

/** A quotation of more letters than this is read, not seen at once: it is set a step smaller. */
const LONG = 170;
const lettersOf = (html) => html.replace(/<[^>]*>|\p{M}/gu, '').length;

function List({ items, isNumbered, start = 1 }) {
  const Tag = isNumbered ? 'ol' : 'ul';
  return (
    <Tag className="sky__list" start={isNumbered ? start : undefined}>
      {items.map((html, i) => (
        <li key={i} className="sky__item">
          {isNumbered ? <span className="sky__figure">{start + i}</span> : <Ornament name="dot" className="sky__dot" />}
          <Words as="div" html={html} />
        </li>
      ))}
    </Tag>
  );
}

/** How each kind of block is drawn (given/blocksOf.js). */
const DRAWN = {
  paragraph: ({ html, isStrong }) => <Words className={cx('sky__paragraph', isStrong && 'sky__paragraph--name')} html={html} />,
  heading: ({ html, id }) => <Words as="h2" id={id} className="sky__heading" html={html} />,
  'small-heading': ({ html, id }) => <Words as="h3" id={id} className="sky__heading sky__heading--small" html={html} />,
  quotation: ({ html, name, opens }) => (
    <figure className={cx('sky__quotation', lettersOf(html) > LONG && 'sky__quotation--long', opens && 'sky__quotation--opens')}>
      <Words as="blockquote" className="sky__says" html={html} />
      {name && <figcaption className="sky__by t-meta">{name}</figcaption>}
      {opens && <Ornament name="rule-s" className="sky__stroke" />}
    </figure>
  ),
  verse: ({ html }) => <Words as="blockquote" className="sky__verse" html={html} />,
  list: List,
  photo: ({ photo, caption }) => (
    <figure className="sky__picture">
      <Place photo={photo} within />
      {caption && <figcaption className="t-meta">{caption}</figcaption>}
    </figure>
  ),
  stroke: () => <Ornament name="rule-m" className="sky__pause sky__stroke" />,
};

/** The last words, in the sky over the same land, which comes up out of the paper once more. An article nobody signs ends with the brush. */
function End({ signature, photo, lang }) {
  const end = useRef(null);
  const isHere = useInView(end, 0.5);
  return (
    <div ref={end} className={cx('sky__end', isHere && 'is-here')}>
      {signature ? (
        <p className="sky__signed" lang={lang}>
          {signature.blessing && <span className="sky__blessing">{signature.blessing}</span>}
          {signature.name && <span className="sky__name">{signature.name}</span>}
        </p>
      ) : (
        <Ornament name="rule-m" className="sky__stroke" drawn={isHere} />
      )}
      {signature && photo && <Land photo={photo} />}
    </div>
  );
}

/** Land and sky: one stands in the place first, then the words come out of its mist; at the end it is there again, pale and low. */
export default function Sky({ title, lang, photo, facts, blocks, site }) {
  const signature = blocks.find(({ kind }) => kind === 'signature');
  const text = blocks.filter(({ kind }) => kind !== 'signature');
  return (
    <article className={cx('sky', !photo && 'sky--bare')} style={{ '--sky-tint': photo?.tint }}>
      {photo && <Place photo={photo} eager />}
      <header className="sky__head">
        <h1 className="sky__title" lang={lang}>{title}</h1>
        <p className="sky__facts t-meta">
          <a href={facts.subject.href}>{facts.subject.name}</a>
          {' · '}
          <time dateTime={facts.date}>{facts.day}</time>
          {[facts.minutes, facts.language].filter(Boolean).map((fact) => ` · ${fact}`)}
        </p>
        {facts.from && <p className="sky__from t-meta">{facts.from}</p>}
      </header>
      <div className="sky__text" lang={lang}>
        {text.map(({ kind, ...block }, i) => {
          const Block = DRAWN[kind];
          return <Block key={i} {...block} opens={i === 0} />;
        })}
      </div>
      <End signature={signature} photo={photo} lang={lang} />
      <div className="sky__tools" data-share-in><ArticleTools {...site.tools} /></div>
      <div className="container"><ArticleNext articles={site.next} words={site.words} base={site.base} /></div>
    </article>
  );
}
