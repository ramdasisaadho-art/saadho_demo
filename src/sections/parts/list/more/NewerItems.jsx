import { useListContext } from '#components/ListContext.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './newer-items.css';

/**
 * Over a list that begins further on: the newer talks, added above it, and the way back to the newest
 * of all. Nothing where it begins with those.
 */
export function NewerItems({ newer, link }) {
  const { words } = useListContext();
  if (!newer) return null;
  return (
    <div className="newer-items t-body-s">
      <button type="button" className="newer-items__press" onClick={newer}>
        <PenIcon name="down" className="newer-items__up" />
        {words.more.newer}
      </button>
      <a className="newer-items__press" {...link(null)}>
        {words.more.toNewest}
      </a>
    </div>
  );
}
