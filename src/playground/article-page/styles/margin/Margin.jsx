import { useRef } from 'react';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Words } from '../../given/Words.jsx';
import { lessonsOf } from './lessonsOf.js';
import './margin.css';

/** A stroke of the brush along its place, laid as one comes to it. */
function Stroke({ className }) {
  const place = useRef(null);
  const isHere = useInView(place);
  return (
    <span ref={place} className={cx('margin__stroke', className)}>
      <Ornament name="rule-l" stretch drawn={isHere} />
    </span>
  );
}

/** What stands in the text's own column (given/blocksOf.js). */
const IN_TEXT = {
  paragraph: ({ html }) => <Words html={html} />,
  verse: ({ html }) => <Words as="blockquote" className="margin__verse t-highlight" html={html} />,
  list: ({ items, isNumbered, start }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return (
      <List className="margin__list" start={isNumbered ? start : undefined}>
        {items.map((html, i) => (
          <li key={i}>
            <span className="margin__sign" aria-hidden="true">{isNumbered ? (start ?? 1) + i : <Ornament name="dot" />}</span>
            <Words as="div" html={html} />
          </li>
        ))}
      </List>
    );
  },
};

/** What goes over both columns. */
const WIDE = {
  quotation: ({ html, name }) => (
    <figure className="margin__quotation">
      <Words as="blockquote" className="t-statement-l" html={html} />
      {name && <figcaption className="t-meta">{name}</figcaption>}
    </figure>
  ),
  photo: ({ photo, caption }) => (
    <figure className="margin__row margin__picture">
      {caption && <figcaption className="margin__side t-meta">{caption}</figcaption>}
      <Photo photo={photo} sizes="min(92vw, 600px)" className="margin__photo" />
    </figure>
  ),
  stroke: () => <Stroke className="margin__pause" />,
};

const Lesson = ({ name, id, as, blocks }) => (
  <section className="margin__row margin__lesson">
    {name && <Words as={as} id={id} className="margin__side margin__name t-heading" html={name} />}
    <div className="margin__text">
      {blocks.map(({ kind, ...block }, i) => {
        const Block = IN_TEXT[kind];
        return <Block key={i} {...block} />;
      })}
    </div>
  </section>
);

const Part = ({ html, id }) => (
  <div className="margin__row margin__part">
    <Stroke className="margin__lead" />
    <Words as="h2" id={id} className="margin__part-name t-title-s" html={html} />
  </div>
);

/** The last lesson: its name is the blessing, and its text who gives it. */
const Close = ({ blessing, name, tools }) => (
  <div className="margin__close">
    <Stroke />
    <div className="margin__row margin__signed">
      {blessing && <p className="margin__side margin__blessing t-statement-l">{blessing}</p>}
      <div className="margin__by" data-share-in>
        {name && <p className="t-statement-l">{name}</p>}
        <ArticleTools {...tools} />
      </div>
    </div>
  </div>
);

/** A quiet study book: the names of the lessons stand in the margin, beside their text, and stay there as long as it is read. */
export default function Margin({ title, lang, photo, facts, blocks, site: { base, next, words, tools } }) {
  const { subject, day, date, minutes, language, from } = facts;
  return (
    <article className="margin container">
      <div className="margin__page">
        <div className="margin__top" data-share-in>
          <a className="margin__back t-meta" href={base} data-yields><ArrowIcon /> {words.article.back}</a>
          <ArticleTools {...tools} />
        </div>
        <header className="margin__row margin__head">
          <h1 className="margin__title t-title" lang={lang}>{title}</h1>
          <div className="margin__side margin__facts t-meta">
            <a className="margin__subject t-label" href={subject.href}>{subject.name}</a>
            <time dateTime={date}>{day}</time>
            <span>{[minutes, language].filter(Boolean).join(' · ')}</span>
            {from && <span>{from}</span>}
          </div>
          {photo && <Photo photo={photo} sizes="min(100vw, 600px)" className="margin__photo margin__opening" style={{ '--shape': photo.width / photo.height }} eager />}
        </header>
        <div className={cx('margin__body t-body', lang === 'hi' && 't-hindi')} lang={lang}>
          {lessonsOf(blocks).map(({ part, wide, ...lesson }, i) => {
            if (part) return <Part key={i} {...part} />;
            if (!wide) return <Lesson key={i} {...lesson} />;
            const { kind, ...block } = wide;
            if (kind === 'signature') return <Close key={i} {...block} tools={tools} />;
            const Block = WIDE[kind];
            return <Block key={i} {...block} />;
          })}
        </div>
      </div>
      <ArticleNext articles={next} words={{ article: words.article, card: words.card }} base={base} />
    </article>
  );
}
