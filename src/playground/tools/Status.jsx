import { PICKED } from './pieces.js';
import './status.css';

/** Whether a piece is on the site, picked for it, being tried, or was not picked; with the version that is, and the way to where it stands. */
export function Status({ piece: { status, places, picked }, every = false }) {
  const shown = every ? places : places.slice(0, 1);
  return (
    <p className="status t-meta" data-status={status}>
      {status}{status === PICKED && `: “${picked}”, on its way to the site`}
      {shown.map(({ version, address, isSite }) => (
        <a key={`${version} ${address}`} className="status__place" href={address}>
          {[version && `“${version}”`, isSite ? 'on its page' : 'in its study'].filter(Boolean).join(' ')}
        </a>
      ))}
    </p>
  );
}
