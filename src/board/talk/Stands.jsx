import { ON_SITE } from '../../playground/tools/piece.js';
import { COLUMNS } from '../cards.js';
import { Done } from './Done.jsx';
import './stands.css';

/**
 * Where the card stands, among the columns it can be brought to. A component that is on the site is done when nothing is left to do on it,
 * and one that isn't is set aside then (cards.js): only the one of the two that would be true is offered.
 */
export function Stands({ card, acts: { move, done } }) {
  const isOnSite = card.versions.some(({ standing }) => standing.status === ON_SITE);
  const never = card.versions.length > 0 && (isOnSite ? 'aside' : 'done');
  return (
    <div className="stands t-meta" role="group" aria-label="Where it stands">
      {Object.entries(COLUMNS).filter(([key]) => key !== never || key === card.column).map(([key, name]) => (
        <button key={key} type="button" className="stands__one" aria-pressed={key === card.column} onClick={() => key !== card.column && move(key)}>{name}</button>
      ))}
      <span className="stands__done" role="status">{done?.at === 'stands' && <Done done={done} />}</span>
    </div>
  );
}
