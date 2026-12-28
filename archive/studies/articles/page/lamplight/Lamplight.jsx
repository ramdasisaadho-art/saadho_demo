import { useRef } from 'react';
import { ArticleNext } from '#components/articles/ArticleNext.jsx';
import { ArticleTools } from '#components/articles/ArticleTools.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useArrival, useNear } from '#lib/hooks.js';
import { BurningLamp } from '#sections/Prose/BurningLamp.jsx';
import { Lamplight as Light } from '#sections/parts/Lamplight.jsx';
import { Words } from '../../given/Words.jsx';
import { roomsOf } from './roomsOf.js';
import './lamplight-page.css';

/** Evening: one lesson is lit, then the next, with the dark between them. At its end a lamp burns, and the ground warms back into paper. */
export default function Lamplight({ title, lang, photo, facts, blocks, site }) {
  const rooms = roomsOf(blocks);
  return (
    <article className="lamplight-page">
      <div className="lamplight-page__night" lang={lang} data-nav="dark">
        <a className="lamplight-page__back t-meta" href={site.base} lang="en"><ArrowIcon /> {site.words.article.back}</a>
        <header className="lamplight-page__head">
          <p className="lamplight-page__subject t-label"><a href={facts.subject.href}>{facts.subject.name}</a></p>
          <h1 className="lamplight-page__title">{title}</h1>
          <p className="lamplight-page__day t-meta">
            <time dateTime={facts.date}>{facts.day}</time>
            {[facts.minutes, facts.language].filter(Boolean).map((fact) => ` · ${fact}`)}
          </p>
          {facts.from && <p className="lamplight-page__day t-meta">{facts.from}</p>}
        </header>
        {photo && <Room kind="photo"><Shown photo={photo} eager /></Room>}
        {rooms.map(({ kind, ...room }, i) => {
          if (kind === 'end') return <End key={i} {...room} />;
          const Inside = INSIDE[kind];
          return <Room key={i} kind={kind === 'alone' ? room.block.kind : kind}><Inside {...room} /></Room>;
        })}
      </div>
      <div className="lamplight-page__dawn" aria-hidden="true" />
      <div className="lamplight-page__day-again container">
        <div className="lamplight-page__tools"><ArticleTools {...site.tools} /></div>
        <ArticleNext articles={site.next} words={{ article: site.words.article, card: site.words.card }} base={site.base} />
      </div>
    </article>
  );
}

/** What is lit at once. It is dim until one is well into it (the spark is where), and stays lit. */
function Room({ kind, children }) {
  const spark = useRef(null);
  const { arrived, mark } = useArrival(spark, 0);
  return (
    <section className={cx('lamplight-page__room', `lamplight-page__room--${kind}`, arrived && 'is-lit')} data-arrived={mark}>
      <i ref={spark} className="lamplight-page__spark" aria-hidden="true" />
      {children}
    </section>
  );
}

const INSIDE = {
  lesson: ({ name, blocks }) => (
    <>
      {name && <Words as={name.as} id={name.id} className="lamplight-page__name" html={name.html} />}
      {blocks.map(({ kind, ...block }, i) => {
        const Block = SAID[kind];
        return <Block key={i} {...block} />;
      })}
    </>
  ),
  chapter: ({ html, id }) => <Words as="h2" id={id} className="lamplight-page__chapter" html={html} />,
  alone: ({ block: { kind, ...block } }) => {
    const Alone = ALONE[kind];
    return <Alone {...block} />;
  },
};

const SAID = {
  paragraph: ({ html }) => <Words html={html} />,
  list: ({ items, isNumbered, start = 1 }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return (
      <List className="lamplight-page__list" start={isNumbered ? start : undefined}>
        {items.map((html, i) => (
          <li key={i}>
            <span className="lamplight-page__at" aria-hidden="true">{isNumbered ? start + i : <Ornament name="dot" />}</span>
            <Words as="div" html={html} />
          </li>
        ))}
      </List>
    );
  },
};

const ALONE = {
  quotation: ({ html, name }) => (
    <figure className="lamplight-page__quotation">
      <Words as="blockquote" html={html} />
      {name && <figcaption className="t-meta">{name}</figcaption>}
    </figure>
  ),
  verse: ({ html }) => <Words as="blockquote" className="lamplight-page__verse" html={html} />,
  photo: Shown,
};

function Shown({ photo, caption, eager }) {
  return (
    <figure className="lamplight-page__photo" style={{ '--shape': photo.width / photo.height, '--own': `${photo.width}px` }}>
      <Photo photo={photo} sizes="min(92vw, 640px)" eager={eager} />
      {caption && <figcaption className="t-meta">{caption}</figcaption>}
    </figure>
  );
}

/** The site's own lamp (sections/Prose), with the last words in its light. */
function End({ blessing, signedBy }) {
  const end = useRef(null);
  const words = useRef(null);
  const { arrived, mark } = useArrival(words, 0.2);
  const isNear = useNear(end, arrived);
  return (
    <div ref={end} className={cx('lamplight-page__end', arrived && 'is-lit', !isNear && 'is-away')} data-arrived={mark}>
      <Light lit={arrived} blend="add" />
      <BurningLamp className="lamplight-page__lamp" name="diya-brush" lit={arrived} />
      <div ref={words} className="lamplight-page__signed">
        {blessing && <p className="lamplight-page__blessing">{blessing}</p>}
        {signedBy && <p className="lamplight-page__by">{signedBy}</p>}
      </div>
    </div>
  );
}
