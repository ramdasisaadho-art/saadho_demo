import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { useViewerZone } from '#lib/viewerZone.js';
import { formatTimes, localWhen } from './scheduleFormat.js';
import './schedule-time.css';

/**
 * A session's time. In the program's zone,
 * "6:30 – 8:00 AM IST"; for a viewer elsewhere, their own time leads (it is the one they act
 * on, as Luma's event pages put it), with the day where it moves ("Fri 22 Jan, 8:00 – 9:30 PM
 * your time"), and the program's follows, quieter. When another batch is chosen, a time that
 * changes turns softly into the new one, and one that doesn't stays still.
 *
 * zone: the schedule's ({ offset, label, yours }: yours names the viewer's own time).
 */
export function ScheduleTime({ session, zone, className }) {
  const viewer = useViewerZone();
  const local = localWhen(session, zone.offset, viewer);
  const own = [formatTimes(session.from, session.to), zone.label].filter(Boolean).join(' ');
  return (
    <p className={cx('schedule-time', className)}>
      {local?.map((l, i) => (
        <span key={i} className="schedule-time__line t-body arrive">
          <Turns is={`${l.days}${l.time}`} wide>
            {/* The day, the time and its name each hold together, so a narrow column breaks
                between them, in even lines */}
            <span>
              {l.days && <span className="schedule-time__piece">{l.days},</span>}{' '}
              <span className="schedule-time__piece">{l.time}</span>{' '}
              <span className="schedule-time__piece schedule-time__yours">{zone.yours}</span>
            </span>
          </Turns>
        </span>
      ))}
      <span key="own" className={cx('schedule-time__line', local ? 'schedule-time__own t-meta' : 't-body', 'arrive')}>
        <Turns is={own} wide>
          <span>{own}</span>
        </Turns>
      </span>
    </p>
  );
}
