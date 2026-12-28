import { Photo } from '#components/Photo.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { cx } from '#lib/cx.js';
import { Words } from '../../given/Words.jsx';
import './plain.css';

/** How each kind of block is drawn (given/blocksOf.js). */
const DRAWN = {
  paragraph: ({ html }) => <Words html={html} />,
  heading: ({ html, id }) => <Words as="h2" id={id} className="t-heading" html={html} />,
  'small-heading': ({ html, id }) => <Words as="h3" id={id} className="t-strong" html={html} />,
  quotation: ({ html, name }) => (
    <figure className="plain__quotation">
      <Words as="blockquote" html={html} />
      {name && <figcaption className="t-meta">{name}</figcaption>}
    </figure>
  ),
  verse: ({ html }) => <Words as="blockquote" html={html} />,
  list: ({ items, isNumbered, start }) => {
    const List = isNumbered ? 'ol' : 'ul';
    return <List className="plain__list" start={isNumbered ? start : undefined}>{items.map((html, i) => <Words key={i} as="li" html={html} />)}</List>;
  },
  photo: ({ photo, caption }) => (
    <figure>
      <Photo photo={photo} sizes="min(92vw, 640px)" className="plain__photo" />
      {caption && <figcaption className="t-meta">{caption}</figcaption>}
    </figure>
  ),
  stroke: () => <StrokesAround as="div"><Ornament name="bead" /></StrokesAround>,
  signature: ({ blessing, name }) => <p>{blessing} {name}</p>,
};

/** A trial of the place: every kind of block, and hardly a look. It goes when the real styles come. */
export default function Plain({ title, lang, photo, facts, blocks }) {
  return (
    <article className={cx('plain t-body', lang === 'hi' && 't-hindi')} lang={lang}>
      <h1 className="t-title-s">{title}</h1>
      <p className="t-meta">{[facts.subject.name, facts.day, facts.minutes, facts.language, facts.from].filter(Boolean).join(' · ')}</p>
      {photo && <Photo photo={photo} sizes="min(92vw, 640px)" className="plain__photo" eager />}
      {blocks.map(({ kind, ...block }, i) => {
        const Block = DRAWN[kind];
        return <Block key={i} {...block} />;
      })}
    </article>
  );
}
