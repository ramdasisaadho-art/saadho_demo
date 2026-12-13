import { formatDay, formatLocalStart, formatShortDay, formatWhen, viewerZone } from '../../lib/satsang.js';
import { cx } from '../../lib/cx.js';
import './satsang-strip.css';

/**
 * The next Satsang as four facts, each the same shape: a value and one quiet line.
 *   date      · countdown (or "The doors are open" / "Live now")
 *   time      · "Every Sunday" (or the viewer's own time, outside India)
 *   language  · the following Sunday's language, so the alternation reads naturally
 *   format    · when the link opens
 * Labels stay for screen readers only. tone: 'light' over a photo, 'dark' on cream.
 * arrive: it arrives as the page opens: its hairline is drawn, then the facts come one after
 *   another (the parent sets when, --arrive, and may hold it, --arrive-play: paused).
 */
export function SatsangStrip({ session, following, status, now, tone = 'light', arrive = false, className }) {
  const zone = viewerZone();

  const facts = [
    {
      label: 'Next Satsang',
      value: formatDay(session.start),
      sub: formatWhen(session, status, now),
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
    <dl className={cx('strip', `strip--${tone}`, arrive && 'strip--arrive', className)} aria-label="Next Satsang">
      {facts.map((f, i) => (
        <div key={f.label} style={{ '--i': i }}>
          <dt className="visually-hidden">{f.label}</dt>
          <dd className="strip__value t-statement-s">{f.value}</dd>
          <dd className="strip__sub t-meta">{f.sub}</dd>
        </div>
      ))}
    </dl>
  );
}
