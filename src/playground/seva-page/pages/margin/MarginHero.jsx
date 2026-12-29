import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import './margin-hero.css';

/** The page's name, as a book opens: its subject in the margin, the name and its line, and one photograph. words: `hero` */
export function MarginHero({ words: { eyebrow, heading, line, button } }) {
  return (
    <header className="seva-margin-hero">
      <div className="container">
        <div className="seva-margin-hero__columns">
          <p className="seva-margin-hero__eyebrow t-label">{eyebrow}</p>
          <div className="seva-margin-hero__words">
            <h1 className="seva-margin-hero__name t-display">{heading}</h1>
            <p className="seva-margin-hero__line t-statement-m">{line}</p>
            <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
          </div>
          <div className="seva-margin-hero__photo">
            <Photo photo={photoOf('seva-ghat-close')} sizes="(min-width: 1100px) 24rem, (min-width: 821px) 40vw, 80vw" eager fetchPriority="high" />
          </div>
        </div>
      </div>
    </header>
  );
}
