import { Fragment, useRef } from 'react';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { Words } from '../../given/Words.jsx';
import { isPause, walksOf } from './walksOf.js';
import './walks.css';

/** One walks a little, rests, walks on: short parts with a stroke of the brush between them, each known by its first words. */
export default function Walks({ title, lang, photo, facts, blocks, site }) {
  const way = walksOf(blocks);
  const first = way.find(({ kind }) => kind === 'walk');
  return (
    <article className="walks">
      <div className="walks__column" lang={lang}>
        <header className="walks__head">
          <a className="walks__back t-meta" href={site.base} lang="en"><ArrowIcon /> {site.words.article.back}</a>
          <h1 className="walks__title">{title}</h1>
          <div className="walks__facts t-meta">
            <p>
              <a className="walks__subject" href={facts.subject.href}>{facts.subject.name}</a>
              {' · '}
              <time dateTime={facts.date}>{facts.day}</time>
              {[facts.minutes, facts.language].filter(Boolean).map((fact) => ` · ${fact}`)}
              {facts.from && <span className="walks__from">{facts.from}</span>}
            </p>
            <ArticleTools {...site.tools} />
          </div>
        </header>
        {photo && <Shown photo={photo} eager />}
        {way.map((part, i) => {
          const Part = PARTS[part.kind];
          return (
            <Fragment key={i}>
              {isPause(way[i - 1], part) && <Pause isLast={part.kind === 'end'} />}
              <Part {...part} isFirst={part === first} />
            </Fragment>
          );
        })}
      </div>
      <div className="container">
        <ArticleNext articles={site.next} words={{ article: site.words.article, card: site.words.card }} base={site.base} />
      </div>
    </article>
  );
}

/** The stroke between two walks, brushed in as one comes to it. The last is longer: one doesn't walk on. */
function Pause({ isLast }) {
  const ref = useRef(null);
  const { arrived, mark } = useArrival(ref, 0);
  return (
    <div ref={ref} className={cx('walks__pause', isLast && 'walks__pause--last')} data-arrived={mark}>
      <Ornament name={isLast ? 'rule-l' : 'rule-m'} drawn={arrived} />
    </div>
  );
}

const PARTS = {
  walk: Walk,
  chapter: ({ html, id }) => <Words as="h2" id={id} className="walks__chapter" html={html} />,
  rest: ({ block }) => {
    const Rest = RESTS[block.kind];
    return <Rest {...block} />;
  },
  end: ({ blessing, signedBy }) => (
    <div className="walks__end">
      {blessing && <p className="walks__blessing">{blessing}</p>}
      {signedBy && <p className="walks__signed">{signedBy}</p>}
    </div>
  ),
};

/** A sign after the last word of a name, which parts it from what follows. */
const ENDS = /[:;.,?!।—–](<\/[a-z]+>)*$/;

/** A first paragraph of a sentence or two says what the article is about, and is set larger: so many signs at the most. */
const LEDE_AT_MOST = 260;

/** Its name is the first words of its first paragraph; over a list it has a line of its own. */
function Walk({ name, blocks, isFirst }) {
  const [first, ...others] = blocks;
  const isRunIn = name && first?.kind === 'paragraph';
  return (
    <div className="walks__walk">
      {name && !isRunIn && <Words as={name.as} id={name.id} className="walks__name" html={name.html} />}
      {isRunIn && (
        <div className="walks__first">
          <Words as={name.as} id={name.id} className={cx('walks__name', !ENDS.test(name.html) && 'walks__name--open')} html={name.html} /> <Words html={first.html} />
        </div>
      )}
      {(isRunIn ? others : blocks).map(({ kind, ...block }, i) => {
        const Block = SAID[kind];
        return <Block key={i} {...block} isLede={isFirst && !name && i === 0 && block.html?.length < LEDE_AT_MOST} />;
      })}
    </div>
  );
}

const SAID = {
  paragraph: ({ html, isLede }) => <Words className={cx('walks__paragraph', isLede && 'walks__lede')} html={html} />,
  list: ({ items, isNumbered, start = 1 }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return (
      <List className="walks__list" start={isNumbered ? start : undefined}>
        {items.map((html, i) => (
          <li key={i}>
            <span className="walks__at" aria-hidden="true">{isNumbered ? start + i : <Ornament name="dot" />}</span>
            <Words as="div" html={html} />
          </li>
        ))}
      </List>
    );
  },
};

const RESTS = {
  quotation: ({ html, name }) => (
    <figure className="walks__rest walks__quotation">
      <Words as="blockquote" html={html} />
      {name && <figcaption className="t-meta">{name}</figcaption>}
    </figure>
  ),
  verse: ({ html }) => <Words as="blockquote" className="walks__rest walks__verse" html={html} />,
  photo: Shown,
};

function Shown({ photo, caption, eager }) {
  return (
    <figure className="walks__rest walks__photo" style={{ '--shape': photo.width / photo.height, '--own': `${photo.width}px` }}>
      <Photo photo={photo} sizes="min(92vw, 720px)" eager={eager} />
      {caption && <figcaption className="t-meta">{caption}</figcaption>}
    </figure>
  );
}
