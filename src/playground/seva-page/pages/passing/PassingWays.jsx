import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import './passing-ways.css';

// One for each way, in their order, and how it is framed on a laptop and on a phone. On the site the content names them
const PHOTOS = [
  { photo: 'seva-moment-settlement', at: '36% 60%', narrow: '36% 60%' },
  { photo: 'seva-cloth', at: '52% 40%', narrow: '52% 40%' },
  { photo: 'seva-kit-caps', at: '50% 5%', narrow: '50% 14%' },
];

/** Tan, man, dhan: three photographs from edge to edge, the name of each large at its foot. */
export function PassingWays({ eyebrow, heading, intro, items, button }) {
  return (
    <section className="passing-ways program-section program-section--sand" id="ways" aria-labelledby={headingId('ways')}>
      <div className="container">
        <SectionHead id="ways" eyebrow={eyebrow} title={heading} intro={intro} />
      </div>
      <ul className="passing-ways__all">
        {items.map(({ title, gloss, text, link }, i) => (
          <li key={title} className="passing-ways__one" style={{ '--at': PHOTOS[i].at, '--at-narrow': PHOTOS[i].narrow }}>
            <div className="passing-ways__plate">
              <Photo photo={photoOf(PHOTOS[i].photo)} className="passing-ways__photo" style={{ objectPosition: undefined }} />
              <h3 className="passing-ways__name t-display">{title}</h3>
            </div>
            <div className="passing-ways__words">
              <p className="passing-ways__gloss t-highlight">{gloss}</p>
              <p className="passing-ways__text t-body">{text}</p>
              {link && <MoreLink className="passing-ways__link" {...link} />}
            </div>
          </li>
        ))}
      </ul>
      <div className="passing-ways__call container">
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </section>
  );
}
