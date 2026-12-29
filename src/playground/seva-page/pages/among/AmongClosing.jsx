import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import './among-closing.css';

const AROUND = [
  photoOf('nav-programs', '58% 40%'),
  photoOf('seva-moment-wa0056', '50% 88%'),
  photoOf('gurudev-folded-hands', '44% 40%'),
  photoOf('seva-field', '50% 40%'),
  photoOf('seva-moment-8520', '34% 30%'),
  photoOf('seva-cloth', '58% 40%'),
];

/** The page's last words, and round them a few of the many once more, small; each goes by at a pace of its own as one scrolls. */
export function AmongClosing({ heading, line, button }) {
  return (
    <section className="among-closing" aria-labelledby="among-closing-title">
      <div className="container among-closing__inner">
        {AROUND.map((photo, i) => (
          <div key={photo.name} className={`among-closing__photo among-closing__photo--${i + 1}`}>
            <Photo photo={{ ...photo, alt: '' }} sizes="(min-width: 701px) 200px, 33vw" />
          </div>
        ))}
        <div className="among-closing__words">
          <h2 className="t-display" id="among-closing-title">{heading}</h2>
          <p className="among-closing__line t-highlight">{line}</p>
          <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
        </div>
      </div>
    </section>
  );
}
