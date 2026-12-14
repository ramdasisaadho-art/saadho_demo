import { cx } from '../../../lib/cx.js';
import { RichText } from '../../RichText.jsx';
import './schedule-notes.css';

/**
 * What follows a schedule's sessions in its designs: the notes, each a small label over its
 * words, on the section's centred axis, then the line to the viewer's own time. That line is
 * kept only while the times are in the program's zone alone (`localShown` false): once the
 * viewer's own times stand beside them, it would send them off to work out what they are
 * already reading.
 */
export function ScheduleNotes({ localTime, notes, localShown, className }) {
  const link = localTime && !localShown;
  if (!link && !notes?.length) return null;
  return (
    <div className={cx('schedule-notes', className)}>
      {notes?.length > 0 && (
        <dl className="schedule-notes__list">
          {notes.map((n) => (
            <div key={n.label} className="schedule-notes__note">
              <dt className="schedule-notes__label t-label">{n.label}</dt>
              <dd className="schedule-notes__text t-body-s">{n.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {link && (
        <p className="schedule-notes__local t-body-s">
          <RichText value={[{ text: localTime.label, href: localTime.href }]} />
        </p>
      )}
    </div>
  );
}
