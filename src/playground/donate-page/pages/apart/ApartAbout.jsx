import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Button } from '#components/Button.jsx';
import { Facts } from '../../given/Facts.jsx';
import './apart-about.css';

/**
 * What the chosen one is, in small words: they come to light in a place that is always as high as the longest, so nothing moves.
 * slides: the page's words, each with its line, and what else it says: `last`, `facts`, and a second button that leads on;
 * chosen: a key, or null;  named: the key of the one whose name is told here, because it stands nowhere else
 */
export function ApartAbout({ slides, chosen, named }) {
  const place = useRef(null);

  // In a low window the place lies under its lower edge: the page goes on just so far that it is seen
  useEffect(() => {
    if (chosen) place.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [chosen]);

  return (
    <div className="apart-about" ref={place} aria-live="polite">
      {slides.map(({ key, title, line, lineOr, last, facts, buttons: [, more] }) => (
        <div key={key} className="apart-about__one t-body-s" data-on={key === chosen || undefined} inert={key !== chosen}>
          {key === named && <p className="apart-about__name t-statement-s">{title}</p>}
          {/* The document has two texts for the ashram: this is the one that speaks of giving */}
          <p>{lineOr ?? line}</p>
          {last && <p>{last}</p>}
          {facts && <Facts facts={facts} whole className="apart-about__facts" />}
          {more && <Button variant="text" size="sm" href={more.to} iconAfter={<ArrowIcon />}>{more.label}</Button>}
        </div>
      ))}
    </div>
  );
}
