import './moment-line.css';

/** Two beads nearer than this, of the line's length, are one. */
const APART = 0.012;

/**
 * A film as one stroke of the brush from its beginning to its end, with a bead for each time that something is
 * said in it, and a larger one at the moment on show, which glides there. For the eye: the words beside it say it.
 * moments: as useMoments gives them
 */
export function MomentLine({ moments: { along, n } }) {
  const beads = [];
  for (const where of along) if (!beads.length || where - beads.at(-1) > APART) beads.push(where);
  return (
    <span className="moment-line" aria-hidden="true">
      {beads.map((where) => (
        <i key={where} className="moment-line__bead" style={{ '--at': where.toFixed(4) }} />
      ))}
      <i className="moment-line__now" style={{ '--at': along[n].toFixed(4) }} />
    </span>
  );
}
