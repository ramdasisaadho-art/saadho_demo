import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import '#sections/parts/section.css';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import './between-ways.css';

const PHOTOS = [photoOf('seva-tree', '78% 40%'), photoOf('seva-cloth', '50% 40%'), photoOf('seva-moment-8432', '60% 34%')];

/**
 * Tan, man, dhan: three photographs of three lengths, and under each its name, so that the words go down like steps.
 * words: `ways`
 */
export function BetweenWays({ words: { eyebrow, heading, intro, items, button } }) {
  return (
    <section id="ways" className="seva-between-ways program-section" aria-labelledby="ways-title">
      <div className="container seva-between-ways__all">
        <SectionHead id="ways" eyebrow={eyebrow} title={heading} intro={intro} className="seva-between-ways__head" />
        {items.map(({ title, gloss, text, link }, i) => (
          <div key={title} ref={arrives} className="seva-between-way">
            <div className="seva-between-way__frame"><Photo photo={PHOTOS[i % PHOTOS.length]} /></div>
            <h3 className="seva-between-way__name t-display">{title}</h3>
            <p className="seva-between-way__gloss t-highlight">{gloss}</p>
            <p className="seva-between-way__text t-body">{text}</p>
            {link && <MoreLink label={link.label} href={link.href} className="seva-between-way__link" />}
          </div>
        ))}
        <div className="seva-between-ways__call">
          <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
        </div>
      </div>
    </section>
  );
}
