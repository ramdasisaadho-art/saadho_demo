import { useRef } from 'react';
import '#components/articles/article-text.css';
import '#components/articles/look/between.css';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { QuoteSetIn } from '#studies/article/QuoteSetIn.jsx';
import '#studies/article/headings-numbered.css';
import '#studies/article/letters-book.css';
import { Words } from '../../given/Words.jsx';
import './book.css';

/** The place that is kept over a name: its number stands in it (studies/article/headings-numbered.css). */
const PLACE = '<span class="article-between" aria-hidden="true"></span>';

/** How each kind of block is drawn (given/blocksOf.js): as the article's own page has it, so that the studies' sheets set it. */
const DRAWN = {
  paragraph: ({ html, isStrong }) => <Words className={isStrong ? 'book__name-over' : undefined} html={html} />,
  heading: ({ html, id }) => <Words as="h2" id={id} html={PLACE + html} />,
  'small-heading': ({ html, id }) => <Words as="h3" id={id} html={PLACE + html} />,
  quotation: ({ html, name }) => (
    <div className="article-text__apart">
      <QuoteSetIn name={name} className="article-text__quote"><Words as="div" html={html} /></QuoteSetIn>
    </div>
  ),
  verse: ({ html }) => <Words as="blockquote" html={html} />,
  list: ({ items, isNumbered, start }) => {
    const Tag = isNumbered ? 'ol' : 'ul';
    return <Tag start={isNumbered ? start : undefined}>{items.map((html, i) => <Words key={i} as="li" html={html} />)}</Tag>;
  },
  photo: ({ photo, caption }) => (
    <figure className="book__picture">
      <span className="book__plate" style={{ '--book-shape': photo.width / photo.height }}><Photo photo={photo} sizes="min(80vw, 500px)" /></span>
      {caption && <figcaption className="book__by">{caption}</figcaption>}
    </figure>
  ),
  stroke: () => <Ornament name="rule-s" className="book__pause" />,
};

/** The last words, as a foreword is signed: the blessing at the left, the name at the right, a line lower. */
function Signed({ blessing, name, lang }) {
  const end = useRef(null);
  const isHere = useInView(end, 1);
  return (
    <p ref={end} className={cx('book__signed', isHere && 'is-here')} lang={lang}>
      {blessing && <span className="book__blessing">{blessing}</span>}
      {name && <span className="book__name">{name}</span>}
    </p>
  );
}

/** A small book: a pale sheet on sand. Its text is set by three studies of the article's page, whose choices it makes here: letters, headings and quotations (#studies/article). */
export default function Book({ title, lang, photo, facts, blocks, parts, site }) {
  const signature = blocks.find(({ kind }) => kind === 'signature');
  const text = blocks.filter(({ kind }) => kind !== 'signature');
  return (
    <article className="book" data-article-letters="book" data-article-headings="numbered">
      <div className="book__over" data-share-in>
        <a className="book__back t-meta" href={site.base}><ArrowIcon /> {site.words.article.back}</a>
        <ArticleTools {...site.tools} />
      </div>
      <div className="book__sheet">
        <header className="book__head">
          <h1 className="book__title" lang={lang}>{title}</h1>
          <p className="book__facts t-meta">
            <time dateTime={facts.date}>{facts.day}</time>
            {[facts.minutes, facts.language].filter(Boolean).map((fact) => ` · ${fact}`)}
          </p>
          {photo && (
            <div className="book__plate book__plate--first" style={{ '--book-shape': photo.width / photo.height }}>
              <Photo photo={photo} sizes="420px" eager />
            </div>
          )}
        </header>
        {parts && (
          <nav className="book__contents" aria-label={site.words.article.parts[lang]} lang={lang}>
            <ol>
              {parts.map(({ id, name }) => (
                <li key={id}><a href={`#${id}`}>{name}</a></li>
              ))}
            </ol>
          </nav>
        )}
        <div className={cx('book__text article-text t-body', lang === 'hi' && 't-hindi')} lang={lang}>
          {text.map(({ kind, ...block }, i) => {
            const Block = DRAWN[kind];
            return <Block key={i} {...block} />;
          })}
        </div>
        {signature && <Signed {...signature} lang={lang} />}
        <footer className="book__foot">
          <Ornament name="bead" className="book__bead" />
          <p className="t-meta"><a href={facts.subject.href}>{facts.subject.name}</a></p>
          {facts.from && <p className="t-meta">{facts.from}</p>}
        </footer>
      </div>
      <div className="book__under" data-share-in><ArticleTools {...site.tools} /></div>
      <div className="container"><ArticleNext articles={site.next} words={site.words} base={site.base} /></div>
    </article>
  );
}
