import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { BesidePart } from './BesidePart.jsx';
import { PHOTOS } from './photo.js';
import './beside-hero.css';

/** The first screen: the page's name beside our volunteers on their way. words: `hero` */
export const BesideHero = ({ words: { eyebrow, heading, line, button } }) => (
  <BesidePart id="seva" name="hero" photo={PHOTOS.hero} className="seva-beside-hero">
    <p className="seva-beside-hero__eyebrow t-label">{eyebrow}</p>
    <h1 className="seva-beside-hero__name t-display" id={headingId('seva')}>{heading}</h1>
    <p className="seva-beside-hero__line t-body-l">{line}</p>
    <div className="seva-beside-hero__call">
      <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
    </div>
  </BesidePart>
);
