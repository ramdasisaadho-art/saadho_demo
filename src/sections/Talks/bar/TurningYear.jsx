import { useState } from 'react';
import './turning-year.css';

/** A year that turns softly into the next: the one goes as the other comes, in one place; once it has come, the old one is gone. */
export function TurningYear({ year }) {
  const [turn, setTurn] = useState({ year, before: null });
  if (turn.year !== year) setTurn({ year, before: turn.year });
  return (
    <span className="turning-year">
      {turn.before && <span key={turn.before} className="turning-year__before" aria-hidden="true">{turn.before}</span>}
      <span
        key={turn.year}
        className={turn.before ? 'turning-year__now' : undefined}
        onAnimationEnd={() => turn.before && setTurn({ year, before: null })}
      >
        {turn.year}
      </span>
    </span>
  );
}
