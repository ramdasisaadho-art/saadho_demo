import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { BrushMarks } from '#components/brushed/BrushMarks.jsx';
import { strokeOf } from '#components/brushed/brush.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Words } from '../../given/Words.jsx';
import './marked.css';

/** A short touch of the same brush: before a thing in a list, and as a pause. */
function Touch({ width, height, seed, className }) {
  const { paint } = strokeOf({ width, height, seed });
  return (
    <svg className={cx('marked__touch', className)} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <path d={paint} />
    </svg>
  );
}

/** How each kind of block is drawn (given/blocksOf.js). */
const DRAWN = {
  paragraph: ({ html }) => <Words html={html} />,
  heading: ({ html, id }) => <Words as="h2" id={id} className="marked__part t-title-s" html={html} />,
  'small-heading': ({ html, id }) => <Words as="h3" id={id} className="marked__name t-heading" html={html} />,
  quotation: ({ html, name }) => (
    <figure className="marked__quotation">
      <Words as="blockquote" className="t-statement-l" data-brush="large" html={html} />
      {name && <figcaption className="t-meta">{name}</figcaption>}
    </figure>
  ),
  verse: ({ html }) => (
    <blockquote className="marked__verse">
      <span className="marked__beside" aria-hidden="true"><Touch width={120} height={7} seed={5} /></span>
      <Words as="div" html={html} />
    </blockquote>
  ),
  list: ({ items, isNumbered, start }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return (
      <List className="marked__list" start={isNumbered ? start : undefined}>
        {items.map((html, i) => (
          <li key={i}>
            <span className="marked__sign" aria-hidden="true">
              <Touch width={isNumbered ? 30 : 22} height={isNumbered ? 24 : 9} seed={i * 5 + 2} />
              {isNumbered && <span className="marked__number">{(start ?? 1) + i}</span>}
            </span>
            <Words as="div" html={html} />
          </li>
        ))}
      </List>
    );
  },
  photo: ({ photo, caption }) => (
    <figure className="marked__picture">
      <Photo photo={photo} sizes="min(92vw, 640px)" className="marked__photo" />
      {caption && <figcaption className="t-meta">{caption}</figcaption>}
    </figure>
  ),
  stroke: () => <Touch className="marked__pause" width={130} height={14} seed={11} />,
  signature: ({ blessing, name }) => <p className="marked__close t-statement-l" data-brush="last">{[blessing, name].filter(Boolean).join(' ')}</p>,
};

/** A page someone read before you, and marked for you with a brush: what is bold, what is quoted and the last words. */
export default function Marked({ title, lang, photo, facts, blocks, site: { base, next, words, tools } }) {
  const { subject, day, date, minutes, language, from } = facts;
  return (
    <article className="marked container">
      <div className="marked__page">
        <div className="marked__top" data-share-in>
          <a className="marked__back t-meta" href={base} data-yields><ArrowIcon /> {words.article.back}</a>
          <ArticleTools {...tools} />
        </div>
        <header className={cx('marked__head', photo && photo.width < photo.height && 'marked__head--beside')}>
          <div className="marked__says">
            <h1 className="marked__title t-title" lang={lang}><span data-brush="title">{title}</span></h1>
            <p className="marked__facts t-meta">
              <a href={subject.href}>{subject.name}</a>
              {[day, minutes, language].filter(Boolean).map((fact) => (
                <span key={fact}>{fact === day ? <time dateTime={date}>{day}</time> : fact}</span>
              ))}
              {from && <span>{from}</span>}
            </p>
          </div>
          {photo && <Photo photo={photo} sizes="min(100vw, 640px)" className="marked__photo marked__opening" style={{ '--shape': photo.width / photo.height }} eager />}
          <BrushMarks marks="strong, [data-brush]" />
        </header>
        <div className={cx('marked__text t-body', lang === 'hi' && 't-hindi')} lang={lang}>
          {blocks.map(({ kind, ...block }, i) => {
            const Block = DRAWN[kind];
            return <Block key={i} {...block} />;
          })}
          <BrushMarks marks="strong, [data-brush]" />
        </div>
        <div className="marked__foot" data-share-in><ArticleTools {...tools} /></div>
      </div>
      <ArticleNext articles={next} words={{ article: words.article, card: words.card }} base={base} />
    </article>
  );
}
