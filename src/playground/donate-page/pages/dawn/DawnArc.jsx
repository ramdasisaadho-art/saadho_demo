import { DawnRound } from './DawnRound.jsx';
import './dawn-arc.css';

/**
 * The suns of the opening on their arc: the one in front large, its neighbours smaller, lower and paler (useArc.js). A press on a neighbour brings it to the
 * front. For the keyboard the arc itself is one stop, with ← and → (DawnHero); the dots under it name them.
 */
export function DawnArc({ arc, photos, label }) {
  return (
    <div ref={arc.stage} className="dawn-arc" role="group" aria-label={label} tabIndex={0}>
      {photos.map((photo, i) => (
        <button key={photo.name} ref={arc.sun(i)} type="button" className="dawn-arc__sun" tabIndex={-1} aria-hidden={i !== arc.front} onClick={() => arc.goTo(i)}>
          <DawnRound photo={photo} eager={i === 0} sizes="(min-width: 640px) 400px, 64vw" />
        </button>
      ))}
    </div>
  );
}
