import { useMemo, useRef } from 'react';
import { useInView } from '../../../lib/hooks.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { daysAcross } from './scheduleFormat.js';
import './schedule-span.css';

/** A session's brush marker: a drop for a day of its own (an opening, a completion), a dab for each of a run of days */
const markOf = (session) => (session.on.length === 1 ? 'drop' : 'dot');

/**
 * Every day the schedule holds, placed along its span (0 at the first day, 1 at the last),
 * each with its marker; a day of its own outranks a day in a run. Empty when it is one day.
 */
function spanOf(batches) {
  const marks = new Map();
  for (const b of batches)
    for (const s of b.sessions) for (const iso of s.on) if (marks.get(iso) !== 'drop') marks.set(iso, markOf(s));
  const days = [...marks.keys()].sort();
  const length = daysAcross(days[0], days[days.length - 1]);
  if (length < 2) return [];
  return days.map((iso) => ({ iso, mark: marks.get(iso), at: (daysAcross(days[0], iso) - 1) / (length - 1) }));
}

/**
 * The whole span of a schedule drawn as one long stroke of the brush, its length measured to
 * the column, with a marker on it for every day that holds a session, where that day falls
 * among them all: the opening and completion as drops at its two ends, the Sundays as dabs
 * between. As it comes into view the stroke is drawn from the first day to the last, the days
 * passing, and each marker is put down as the brush reaches it. Decorative. Draws nothing for
 * a schedule of one day. Set under a section's title (SectionHead's `mark`); a design tunes its
 * colours with --span-ink (the markers) and --span-line (the stroke).
 */
export function ScheduleSpan({ batches }) {
  const ruler = useRef(null);
  const drawn = useInView(ruler, 0.6);
  const span = useMemo(() => spanOf(batches), [batches]);
  if (!span.length) return null;
  return (
    <div ref={ruler} className="schedule-span" aria-hidden="true">
      <Ornament className="schedule-span__stroke" name="rule-l" stretch drawn={drawn} />
      {span.map((d) => (
        <span key={d.iso} className={`schedule-span__day schedule-span__day--${d.mark}`} style={{ '--at': d.at }}>
          <Ornament name={d.mark} drawn={drawn} />
        </span>
      ))}
    </div>
  );
}
