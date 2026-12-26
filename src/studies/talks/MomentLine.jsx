import './moment-line.css';

/** Two beads nearer than this, of the line's length, are one. */
const APART = 0.012;
/** A line on the paper is about 250px long at its shortest: this far apart each bead has 24px to be pressed in. */
const ROOM = 0.1;

/**
 * A film as one stroke of the brush from its beginning to its end, with a bead for each time that something is
 * said in it, and a larger one at the moment on show, which glides there. For the eye and the hand: the words beside
 * it say it, and the keyboard has "next".
 * moments: as useMoments gives them
 * go(n):   a bead is pressed, the n-th; only where every one of them has room for a finger (may be left out)
 */
export function MomentLine({ moments: { along, n }, go }) {
  const isLoose = go && along.every((where, i) => !i || where - along[i - 1] >= ROOM);
  const beads = [];
  for (const where of along) if (!beads.length || where - beads.at(-1) > APART) beads.push(where);
  return (
    <span className="moment-line" aria-hidden="true">
      {beads.map((where, i) => {
        const bead = { className: 'moment-line__bead', style: { '--at': where.toFixed(4) } };
        // Where they are loose none is left out, so the i-th bead is the i-th moment
        return isLoose ? <button key={where} type="button" tabIndex={-1} onClick={() => go(i)} {...bead} /> : <i key={where} {...bead} />;
      })}
      <i className="moment-line__now" style={{ '--at': along[n].toFixed(4) }} />
    </span>
  );
}
