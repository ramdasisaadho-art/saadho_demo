import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { photoOf } from './photos.js';
import './walk-ways.css';

// One for each way, in their order. On the site the content names them
const PHOTOS = [photoOf('seva-moment-wa0056', '50% 90%'), photoOf('nav-teachings', '45% 50%'), photoOf('seva-meal', '50% 50%')];

/** Tan, man, dhan: three pictures that go down like three steps, each smaller than the last, its words under it. */
export function WalkWays({ eyebrow, heading, intro, items, button }) {
  return (
    <Section id="ways" column={false}>
      <SectionHead id="ways" eyebrow={eyebrow} title={heading} intro={intro} />
      <ul className="walk-ways">
        {items.map(({ title, gloss, text, link }, i) => (
          <li key={title} className="walk-ways__way">
            <div className="walk-ways__plate">
              <Photo photo={PHOTOS[i]} sizes="(min-width: 821px) 42vw, 85vw" />
            </div>
            <h3 className="walk-ways__name section-item__name t-title-s">{title}</h3>
            <p className="walk-ways__gloss t-highlight">{gloss}</p>
            <p className="walk-ways__words section-item__words t-body">{text}</p>
            {link && <MoreLink className="walk-ways__link" {...link} />}
          </li>
        ))}
      </ul>
      <div className="walk-ways__cta">
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </Section>
  );
}
