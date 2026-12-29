import { MoreLink } from '#components/MoreLink.jsx';
import { Call } from '#sections/parts/Call.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { BrushTitle } from './BrushTitle.jsx';
import { PaintedPhoto } from './PaintedPhoto.jsx';
import { photo } from './photos.js';
import { stroke } from './strokes.js';
import './brush-ways.css';

/** Tan, man, dhan: what is seen of each, in one stroke there and one back. The shawl from its top edge: below, a child stands before it. */
const SEEN = [photo('seva-tree'), { ...photo('seva-winter-drive'), position: '50% 0%' }, photo('seva-meal')].map((seen, i) => ({
  photo: seen,
  strokes: ['right', 'left'].map((goes, nth) => ({ goes, style: { '--stroke': stroke(`way-${i + 1}-${nth + 1}`) } })),
}));

/** The three ways to offer seva, each under its photograph. */
export function BrushWays({ words: { eyebrow, heading, intro, items, button } }) {
  return (
    <Section id="ways" column={false} className="seva-brush-part">
      <SectionHead id="ways" eyebrow={eyebrow} title={<BrushTitle>{heading}</BrushTitle>} intro={intro} />
      <ul className="seva-brush-ways">
        {items.map(({ title, gloss, text, link }, i) => (
          <li key={title} className="seva-brush-ways__one" style={{ '--way': i }}>
            <PaintedPhoto {...SEEN[i % SEEN.length]} sizes="(width >= 700px) 34vw, 100vw" className="seva-brush-ways__photo" />
            <h3 className="t-title-s">{title}</h3>
            <p className="seva-brush-ways__gloss t-highlight">{gloss}</p>
            <p className="seva-brush-ways__text t-body">{text}</p>
            {link && <MoreLink {...link} className="seva-brush-ways__link" />}
          </li>
        ))}
      </ul>
      <Call cta={{ label: button.label, href: button.to }} />
    </Section>
  );
}
