import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/parts/section-item.css';
import { photoOf } from './photos.js';
import './field-ways.css';

// One for each way, in their order, and where its colour begins. On the site the content names them
const PHOTOS = [
  { ...photoOf('seva-tree'), focus: '46% 40%' },
  { ...photoOf('seva-hands'), focus: '50% 50%' },
  { ...photoOf('seva-meal'), focus: '50% 50%' },
];

/** Tan, man, dhan: three ways, a photograph over each. */
export function FieldWays({ eyebrow, heading, intro, items, button }) {
  return (
    <Section id="ways" column={false}>
      <SectionHead id="ways" eyebrow={eyebrow} title={heading} intro={intro} align="center" mark={<TitleMark className="field-ways__stroke" name="rule-m" />} />
      <ul className="field-ways">
        {items.map(({ title, gloss, text, link }, i) => (
          <li key={title} className="field-ways__way">
            <div className="field-ways__plate">
              <BloomPhoto className="field-ways__photo" photo={PHOTOS[i]} sizes="(min-width: 900px) 30vw, (min-width: 540px) 40vw, 92vw" inView />
            </div>
            <div className="field-ways__words">
              <h3 className="section-item__name t-title-s">{title}</h3>
              <p className="field-ways__gloss t-highlight">{gloss}</p>
              <p className="section-item__words t-body">{text}</p>
              {link && <MoreLink className="field-ways__link" {...link} />}
            </div>
          </li>
        ))}
      </ul>
      <SectionCta cta={{ label: button.label, href: button.to }} />
    </Section>
  );
}
