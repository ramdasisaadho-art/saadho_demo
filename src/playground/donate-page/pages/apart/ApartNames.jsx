import { useEffect, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import './apart-names.css';

const STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/**
 * The names of what one can give to: under each other, and on a phone in one row that a finger moves. The brush's line lies under the one that is chosen.
 * One stop for the keyboard; the arrow keys, Home and End go from name to name, and choose. label: what the choice is, read out
 */
export function ApartNames({ slides, now, onChoose, label }) {
  const row = useRef(null);

  // In the row, the chosen name comes to the middle
  useEffect(() => {
    const name = row.current.querySelector('[aria-selected="true"]');
    row.current.scrollTo({ left: name.offsetLeft - (row.current.clientWidth - name.offsetWidth) / 2, behavior: 'smooth' });
  }, [now]);

  const onKeyDown = (e) => {
    const last = slides.length - 1;
    const at = slides.findIndex(({ key }) => key === now);
    const to = { Home: 0, End: last }[e.key] ?? (STEPS[e.key] && (at + STEPS[e.key] + slides.length) % slides.length);
    if (to === undefined) return;
    e.preventDefault();
    onChoose(slides[to].key);
    row.current.children[to].focus({ preventScroll: true });
  };

  return (
    <div className="apart-names no-bar" role="tablist" aria-label={label} ref={row} onKeyDown={onKeyDown}>
      {slides.map(({ key, title }) => (
        <button
          key={key}
          type="button"
          role="tab"
          id={`apart-tab-${key}`}
          className="apart-names__name"
          aria-selected={key === now}
          aria-controls={`apart-${key}`}
          tabIndex={key === now ? 0 : -1}
          onClick={() => onChoose(key)}
        >
          <span className="apart-names__word t-statement-s">{title}<BrushLine /></span>
        </button>
      ))}
    </div>
  );
}
