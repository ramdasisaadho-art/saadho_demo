import { useEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import './apart-causes.css';

/**
 * What one can give to: small names under each other, and on a phone in one row that a finger moves. The one that is pressed has the brush's line under it,
 * and what it is comes to light below, in a place that is always as high as the longest; pressed again, it is let go.
 * chosen: its key, or null;  label: what the choice is, read out
 */
export function ApartCauses({ slides, chosen, onChoose, label }) {
  const row = useRef(null);

  // In the row, the chosen name comes to the middle
  useEffect(() => {
    const name = row.current.querySelector('[aria-pressed="true"]');
    if (name) row.current.scrollTo({ left: name.offsetLeft - (row.current.clientWidth - name.offsetWidth) / 2, behavior: 'smooth' });
  }, [chosen]);

  return (
    <div className="apart-causes">
      <div className="apart-causes__names no-bar" role="group" aria-label={label} ref={row} data-swipes-itself>
        {slides.map(({ key, title }) => (
          <button key={key} type="button" className="apart-causes__name" aria-pressed={key === chosen} onClick={() => onChoose(key === chosen ? null : key)}>
            <span className="apart-causes__word t-statement-s">{title}<BrushLine /></span>
          </button>
        ))}
      </div>
      <div className="apart-causes__lines" aria-live="polite">
        {slides.map(({ key, line }) => (
          <p key={key} className="apart-causes__line t-body-s" data-on={key === chosen || undefined} aria-hidden={key !== chosen}>{line}</p>
        ))}
      </div>
    </div>
  );
}
