import { formatCountdown, formatDay, formatLocalStart, formatShortDay, viewerZone } from '../../lib/satsang.js';
import './satsang-strip.css';

/**
 * The next Satsang as four facts, each the same shape: a value and one quiet line.
 *   date      · countdown (or "The doors are open" / "Live now")
 *   time      · "Every Sunday" (or the viewer's own time, outside India)
 *   language  · the following Sunday's language, so the alternation reads naturally
 *   format    · when the link opens
 * Labels stay for screen readers only. tone: 'light' over a photo, 'dark' on cream.
 */
export function SatsangStrip({ session, following, status, now, tone = 'light', className = '' }) {
  const zone = viewerZone();
  const countdown = formatCountdown(session.start - now);

  const facts = [
    {
      label: 'Next Satsang',
      value: formatDay(session.start),
      sub: status === 'live' ? 'Live now' : status === 'open' ? 'The doors are open' : `In ${countdown}`,
    },
    {
      label: 'Time',
      value: '8:00 – 9:00 AM IST',
      sub: zone ? `${formatLocalStart(session.start, zone)}, your time` : 'Every Sunday',
    },
    {
      label: 'Language',
      value: session.language ?? 'To be shared',
      sub: following?.language
        ? `${following.language} on ${formatShortDay(following.start)}`
        : 'Hindi and English alternate',
    },
    {
      label: 'Format',
      value: 'Live · Online · Free',
      sub: 'Link opens 7:30 AM IST',
    },
  ];

  return (
    <dl className={`strip strip--${tone} ${className}`} aria-label="Next Satsang">
      {facts.map((f) => (
        <div key={f.label}>
          <dt className="visually-hidden">{f.label}</dt>
          <dd className="strip__value">{f.value}</dd>
          <dd className="strip__sub">{f.sub}</dd>
        </div>
      ))}
    </dl>
  );
}
