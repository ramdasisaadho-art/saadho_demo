import { useLayoutEffect, useRef } from 'react';
import { ArticleEnd } from '#components/articles/ArticleEnd.jsx';
import { ArticleHead } from '#components/articles/ArticleHead.jsx';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { HowFar } from '#components/articles/HowFar.jsx';
import '#components/articles/article-page.css';
import '#components/articles/article-text.css';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { setBeside } from '#studies/article/margin/beside.js';
import { BetweenMargin } from '#studies/article/margin/BetweenMargin.jsx';
import { QuoteMargin } from '#studies/article/margin/QuoteMargin.jsx';
import '#studies/article/study-article.css';
import '#studies/article/between.css';
import '#studies/article/letters-airy.css';
import '#studies/article/margin/margin.css';
import '#studies/article/margin/head-margin.css';
import '#studies/article/margin/headings-margin.css';
import '#studies/article/margin/end-margin.css';
import { Words } from '../../given/Words.jsx';

/** A name, and in it the place over it, as an article's study has them (studies/article/StudyPartName.astro). */
function Name({ as: Tag, id, html }) {
  const place = useRef(null);
  const { arrived, mark } = useArrival(place, 0);
  return (
    <Tag id={id}>
      <span className="article-between" aria-hidden="true">
        <span ref={place} className="article-between__mark" data-arrived={mark}><BetweenMargin drawn={arrived} /></span>
      </span>
      <Words as="span" className="article-name" html={html} />
    </Tag>
  );
}

/** How each kind of block is drawn (given/blocksOf.js): as the article's own page has it, so that the studies' sheets set it. */
const DRAWN = {
  paragraph: ({ html }) => <Words html={html} />,
  heading: (name) => <Name as="h2" {...name} />,
  'small-heading': (name) => <Name as="h3" {...name} />,
  quotation: ({ html, name }) => (
    <div className="study-article__part">
      <QuoteMargin name={name} className="article-text__quote"><Words as="div" html={html} /></QuoteMargin>
    </div>
  ),
  verse: ({ html }) => <Words as="blockquote" html={html} />,
  list: ({ items, isNumbered, start }) => {
    const Tag = isNumbered ? 'ol' : 'ul';
    return <Tag start={isNumbered ? start : undefined}>{items.map((html, i) => <Words key={i} as="li" html={html} />)}</Tag>;
  },
  photo: ({ photo, caption }) => (
    <figure className="article-text__photo" style={{ '--own': `${photo.width}px`, '--shape': photo.width / photo.height }}>
      <Photo photo={photo} sizes="min(92vw, 680px)" />
      {caption && <figcaption className="t-meta">{caption}</figcaption>}
    </figure>
  ),
  stroke: () => <hr />,
};

/** The studies this style is made of now (#studies/article/margin), as an address would ask for them. */
const CHOICES = Object.fromEntries(['head', 'headings', 'between', 'quote', 'end'].map((part) => [`data-article-${part}`, 'margin']));

/** A quiet study book: the names of the lessons stand in the margin, beside their text, and stay there as long as it is read. It is the page of the site, with six of its parts in other designs. */
export default function Margin({ lang, blocks, site: { base, article, next, words, tools, signed } }) {
  const text = useRef(null);
  useLayoutEffect(() => setBeside(text.current), []);
  return (
    <div {...CHOICES} data-article-letters="airy">
      <article className="article-page container">
        <HowFar />
        <div className="article-page__opening" data-share-in>
          <div className="article-page__top">
            <a className="article-page__back t-meta" href={base} data-yields><ArrowIcon /> {words.article.back}</a>
            <ArticleTools {...tools} />
          </div>
          <ArticleHead article={article} words={words} base={base} />
        </div>
        <div ref={text} className={cx('article-page__text article-text t-body', lang === 'hi' && 't-hindi')} lang={lang}>
          {blocks.filter(({ kind }) => kind !== 'signature').map(({ kind, ...block }, i) => {
            const Block = DRAWN[kind];
            return <Block key={i} {...block} />;
          })}
        </div>
        <ArticleEnd {...tools} signed={signed} lang={lang} />
        <ArticleNext articles={next} words={{ article: words.article, card: words.card }} base={base} />
      </article>
    </div>
  );
}
