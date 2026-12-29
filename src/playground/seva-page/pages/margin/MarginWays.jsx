import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { MarginPart, MarginPhoto } from './MarginPart.jsx';
import { photoOf } from './photos.js';
import './margin-ways.css';

/** Tan, man, dhan: three entries, as in a book of words. words: `ways` */
export const MarginWays = ({ words: { eyebrow, heading, intro, items, button } }) => (
  <MarginPart id="ways" eyebrow={eyebrow} heading={heading} stroke={2} className="seva-margin-ways-part" beside={<MarginPhoto photo={photoOf('seva-shawl')} />}>
    <p>{intro}</p>
    <dl className="seva-margin-ways">
      {items.map(({ title, gloss, text, link }) => (
        <div key={title} className="seva-margin-ways__one">
          <dt className="seva-margin-ways__word t-title">{title}</dt>
          <dd>
            <p className="seva-margin-ways__gloss">{gloss}</p>
            <p className="seva-margin-ways__text">{text}</p>
            {link && <MoreLink label={link.label} href={link.href} className="seva-margin-ways__link" />}
          </dd>
        </div>
      ))}
    </dl>
    <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
  </MarginPart>
);
