import { ON_SITE, standingOf } from './piece.js';
import './status.css';

/** How a version stands: on the site, picked for it, in a study, or not picked; nothing of one that is only here. isLink: it leads there. */
export function Status({ piece, version, isLink = false }) {
  const { status, address } = standingOf(piece, version);
  if (!status) return null;
  return (
    <span className="status t-meta" data-status={status === ON_SITE ? 'site' : undefined}>
      {isLink && address ? <a className="playground__link" href={address}>{status}</a> : status}
    </span>
  );
}
