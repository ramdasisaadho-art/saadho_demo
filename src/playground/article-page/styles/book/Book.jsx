import { useRef } from 'react';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Words } from '../../given/Words.jsx';
import './book.css';

/** The headings that are this book's chapters: those of the first kind of which there are several. A lone one is only a name. */
const chaptersOf = (blocks) => ['heading', 'small-heading'].find((kind) => blocks.filter((block) => block.kind === kind).length > 1);

function List({ items, isNumbered, start = 1 }) {
  const Tag = isNumbered ? 'ol' : 'ul';
  return (
    <Tag className={cx('book__list', isNumbered && 'book__list--numbered')} style={{ counterReset: `book-item ${start - 1}` }}>
      {items.map((html, i) => (
        <li key={i} className="book__item">
          {!isNumbered && <Ornament name="dot" className="book__dot" />}
          <Words as="div" html={html} />
        </li>
      ))}
    </Tag>
  );
}

/** How each kind of block is drawn (given/blocksOf.js). opens: it is the first. */
const DRAWN = {
  paragraph: ({ html, isStrong }) => <Words className={cx('book__paragraph', isStrong && 'book__paragraph--name')} html={html} />,
  heading: ({ html, id, isChapter }) => <Words as="h2" id={id} className={cx('book__heading', isChapter ? 'book__chapter' : 'book__part')} html={html} />,
  'small-heading': ({ html, id, isChapter }) => <Words as="h3" id={id} className={cx('book__heading', isChapter ? 'book__chapter' : 'book__thing')} html={html} />,
  quotation: ({ html, name, opens }) => (
    <figure className={cx('book__quotation', opens && 'book__quotation--opens')}>
      <Words as="blockquote" className="book__says" html={html} />
      {name && <figcaption className="book__by">{name}</figcaption>}
    </figure>
  ),
  verse: ({ html }) => <Words as="blockquote" className="book__verse" html={html} />,
  list: List,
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

/** A small book: a pale sheet on sand, short lines, no gaps between paragraphs, and numbered chapters with white round them. */
export default function Book({ title, lang, photo, facts, blocks, parts, site }) {
  const chapters = chaptersOf(blocks);
  const signature = blocks.find(({ kind }) => kind === 'signature');
  const text = blocks.filter(({ kind }) => kind !== 'signature');
  return (
    <article className="book">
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
        <div className="book__text" lang={lang}>
          {text.map(({ kind, ...block }, i) => {
            const Block = DRAWN[kind];
            return <Block key={i} {...block} opens={i === 0} isChapter={kind === chapters} />;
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
