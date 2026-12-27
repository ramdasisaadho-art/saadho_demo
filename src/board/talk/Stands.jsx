import { COLUMNS, columnOfTask, isOnSite } from '../cards.js';
import { Done } from './Done.jsx';
import './stands.css';

/** Where the task stands, among the columns it can be brought to. What is on the site can't be set aside: with nothing left to do on it, it is done. */
export function Stands({ card, task, acts: { move, done } }) {
  const column = columnOfTask(task, card);
  const never = card.versions.some(isOnSite) && 'aside';
  return (
    <div className="stands t-meta" role="group" aria-label="Where it stands">
      {Object.entries(COLUMNS).filter(([key]) => key !== never).map(([key, name]) => (
        <button key={key} type="button" className="stands__one" aria-pressed={key === column} onClick={() => key !== column && move(key)}>{name}</button>
      ))}
      <span className="stands__done" role="status">{done?.at === 'stands' && <Done done={done} />}</span>
    </div>
  );
}
