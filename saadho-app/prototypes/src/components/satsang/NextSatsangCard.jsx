import { Clock, Globe } from 'lucide-react';
import { formatCountdown, formatDay, formatLocalStart, viewerZone } from '../../lib/satsang.js';
import './next-satsang.css';

const LABEL = { upcoming: 'Next Satsang', open: 'Doors are open', live: 'Live now' };

/**
 * The next Sunday Satsang: date, time, language, the viewer's own time and a calm countdown.
 * Reusable on Home, the Satsang page and My Sadhana Space.
 * tone: 'glass' (over a photo) | 'paper' (on cream)
 */
export function NextSatsangCard({ session, status, now, tone = 'paper', languages, footer, className = '' }) {
  const zone = viewerZone();
  const countdown = formatCountdown(session.start - now);

  return (
    <aside className={`nsc nsc--${tone} ${className}`} aria-label="Next Satsang">
      <div className="nsc__top">
        <span className="nsc__label">
          <span className="nsc__dot" data-status={status} aria-hidden="true" />
          {LABEL[status]}
        </span>
        {session.language && <span className="nsc__lang">{session.language}</span>}
      </div>

      <p className="nsc__date">{formatDay(session.start)}</p>

      <ul className="nsc__meta">
        <li>
          <Clock aria-hidden="true" />
          8:00 to 9:00 AM IST
        </li>
        {zone && (
          <li>
            <Globe aria-hidden="true" />
            {formatLocalStart(session.start, zone)}, your time
          </li>
        )}
      </ul>

      <p className="nsc__status">
        {status === 'upcoming' && countdown && (
          <>
            Begins in <strong>{countdown}</strong>
          </>
        )}
        {status === 'open' && 'The doors are open. Settle in, and let the mind grow quiet.'}
        {status === 'live' && 'Satsang is live now.'}
      </p>

      {languages && (
        <dl className="nsc__langs">
          {languages.map((l) => (
            <div key={l.lang}>
              <dt>{l.lang}</dt>
              <dd>{l.when}</dd>
            </div>
          ))}
        </dl>
      )}

      {footer}
    </aside>
  );
}
