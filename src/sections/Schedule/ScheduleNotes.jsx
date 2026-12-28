import { cx } from '#lib/cx.js';
import { RichText } from '#components/RichText.jsx';
import '#sections/parts/quiet-card.css';
import './schedule-notes.css';

/**
 * What follows a schedule's sessions in its designs: the notes, each a small label over its
 * words, each on a quiet card (a hairline and a tint of the section's ink, so it reads on paper and on the night), on the section's centred axis, then the line to the viewer's own time. That line is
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
            <div key={n.label} className="schedule-notes__note quiet-card">
              <dt className="schedule-notes__label t-highlight">
                <svg className="schedule-notes__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  <path d="M10.1 2.4C14.3 2.3 17.7 5.8 17.6 10 17.5 14.3 14.1 17.7 9.9 17.6 5.7 17.5 2.3 14.1 2.4 9.9 2.5 5.7 5.9 2.5 10.1 2.4ZM10 5.4Q9.8 7.8 10 10.2 11.6 11.2 13.2 11.8" />
                </svg>
                <span>{n.label}</span>
              </dt>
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
