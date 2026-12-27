import { ON_SITE, standingOf } from './piece.js';
import './status.css';

/** How a version stands: on the site, picked for it, in a study, or not picked; nothing of one that is only here. */
export function Status({ piece, version }) {
  const { status } = standingOf(piece, version);
  if (!status) return null;
  return (
    <span className="status t-meta" data-status={status === ON_SITE ? 'site' : undefined}>
      {status}
    </span>
  );
}
