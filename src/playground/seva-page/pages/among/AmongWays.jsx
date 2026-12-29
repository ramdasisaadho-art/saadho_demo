import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import './among-ways.css';

// One for each way, in their order. On the site the content names them
const PHOTOS = [photoOf('seva-moment-8432', '78% 30%'), photoOf('flow-kirtan', '50% 50%'), photoOf('seva-moment-settlement', '34% 60%')];

/** Seva begins where you are: tan, man and dhan, photographs and words by turns, as the fields of a board. */
export function AmongWays({ eyebrow, heading, intro, items, button }) {
  return (
    <Section id="ways" column={false} className="among-ways-part">
      <SectionHead id="ways" align="center" className="among-ways__head" eyebrow={eyebrow} title={heading} intro={intro} />
      <ul className="among-ways">
        {items.map(({ title, gloss, text, link }, i) => (
          <li key={title} className="among-ways__way">
            <div className="among-ways__photo" ref={arrives}><Photo photo={PHOTOS[i]} sizes="(min-width: 701px) 33vw, 100vw" /></div>
            <div className="among-ways__words">
              <h3 className="t-display">{title}</h3>
              <p className="among-ways__gloss t-highlight">{gloss}</p>
              <p className="among-ways__text t-body">{text}</p>
              {link && <MoreLink label={link.label} href={link.href} />}
            </div>
          </li>
        ))}
      </ul>
      <div className="among-ways__on">
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </Section>
  );
}
