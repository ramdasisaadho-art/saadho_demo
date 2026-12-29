import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { BesidePart } from './BesidePart.jsx';
import { PHOTOS } from './photo.js';
import './beside-ways.css';

/** Tan, man, dhan: each way begins as a sentence, "Tan through your physical effort". words: `ways` */
export const BesideWays = ({ words: { eyebrow, heading, intro, items, button } }) => (
  <BesidePart id="ways" name="ways" photo={PHOTOS.ways}>
    <SectionHead id="ways" eyebrow={eyebrow} title={heading} intro={intro} className="seva-beside-ways__head" />
    <ul className="seva-beside-ways">
      {items.map(({ title, gloss, text, link }) => (
        <li key={title} ref={arrives}>
          <h3 className="seva-beside-ways__name t-title-s">
            <span className="seva-beside-ways__word">{title}</span> {gloss}
          </h3>
          <p className="seva-beside-ways__text t-body">{text}</p>
          {link && <MoreLink className="seva-beside-ways__link" {...link} />}
        </li>
      ))}
    </ul>
    <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
  </BesidePart>
);
