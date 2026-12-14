import { useMemo, useRef } from 'react';
import { SCHEDULE_SPREAD } from '../../../lib/breakpoints.js';
import { cx } from '../../../lib/cx.js';
import { useInView, useMediaQuery } from '../../../lib/hooks.js';
import { useViewerZone } from '../../../lib/viewerZone.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { Tabs } from '../../Tabs.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { ScheduleNotes } from './ScheduleNotes.jsx';
import { ScheduleTime } from './ScheduleTime.jsx';
import { daysAcross, leadOf, showsLocal } from './scheduleFormat.js';
import { useBatch } from './useBatch.js';
import './schedule-agenda.css';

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
 * The batches' sessions as rows of one timetable, one row per set of days, in the order the
 * days come, each with a session (or none) for every batch: batches that meet on the same days
 * share the row and its date.
 */
function rowsOf(batches) {
  const rows = new Map();
  batches.forEach((b, col) => {
    for (const s of b.sessions) {
      const key = s.on.join(' ');
      if (!rows.has(key)) rows.set(key, { key, on: s.on, cells: batches.map(() => null) });
      rows.get(key).cells[col] ??= s;
    }
  });
  return [...rows.values()].sort((a, b) => a.on[0].localeCompare(b.on[0]) || a.key.localeCompare(b.key));
}

/**
 * The schedule as an agenda, led by the date (Stitch's itinerary, Luma's event pages): in a
 * column on the left, each set of days large in the serif ("23 Jan", "Sundays", "5 Mar"),
 * with its weekday or every one of its days small beneath, and beside it the session and its
 * time, the viewer's own first where it differs (ScheduleTime). Under the title the whole
 * span is drawn as one long stroke of the brush, its length measured to the column, with a
 * marker on it for every day that holds a session, where that day falls among the 42: the
 * opening and completion as drops at its two ends, the Sundays as dabs between. As it comes
 * into view the stroke is drawn from the first day to the last, the days passing, and each
 * marker is put down as the brush reaches it. The
 * batches are chosen with plain-word tabs; where there is room (SCHEDULE_SPREAD), or only
 * one batch, they stand side by side as columns of one timetable, sharing its dates. Same
 * props as SchedulePlain.
 */
export function ScheduleAgenda({ id, eyebrow, title, summary, zone, batches, batchesLabel, localTime, notes }) {
  const [batch, choose] = useBatch(id, batches);
  const spread = useMediaQuery(SCHEDULE_SPREAD) || batches.length === 1;
  const viewer = useViewerZone();
  const ruler = useRef(null);
  const drawn = useInView(ruler, 0.6);
  const span = useMemo(() => spanOf(batches), [batches]);

  const mark = span.length > 0 && (
    <div ref={ruler} className="schedule-agenda__span" aria-hidden="true">
      <Ornament className="schedule-agenda__stroke" name="rule-l" stretch drawn={drawn} />
      {span.map((d) => (
        <span key={d.iso} className={`schedule-agenda__day schedule-agenda__day--${d.mark}`} style={{ '--at': d.at }}>
          <Ornament name={d.mark} drawn={drawn} />
        </span>
      ))}
    </div>
  );

  // Side by side (`headed`), each batch's column is headed by its name, which a screen reader
  // hears with each session instead; under tabs, the tab names it
  const agenda = (shown, headed) => (
    <div className="schedule-agenda__table" style={{ '--n': shown.length }}>
      {headed && (
        <div className="schedule-agenda__heads" aria-hidden="true">
          <span />
          {shown.map((b) => (
            <p key={b.id} className="schedule-agenda__batch t-label">
              {b.label}
            </p>
          ))}
        </div>
      )}
      <ol className="schedule-agenda__list">
        {rowsOf(shown).map((row) => {
          const { lead, weekday, days } = leadOf(row.on);
          return (
            <li key={row.key} className="schedule-agenda__row">
              <div className="schedule-agenda__when">
                <p className="schedule-agenda__lead t-heading">{lead}</p>
                {weekday && <p className="schedule-agenda__weekday t-label">{weekday}</p>}
                {days && <p className="schedule-agenda__days t-body-s">{days}</p>}
              </div>
              {row.cells.map((s, col) =>
                s ? (
                  <div key={col} className="schedule-agenda__what">
                    {headed && <p className="visually-hidden">{shown[col].label}</p>}
                    <h3 key={s.name} className="schedule-agenda__name t-body arrive">
                      {s.name}
                    </h3>
                    <ScheduleTime session={s} zone={zone} size="body-s" />
                  </div>
                ) : (
                  <div key={col} />
                ),
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <Section id={id} column={!spread} className={cx('schedule-agenda', spread && 'schedule-agenda--spread')}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={summary} align="center" mark={mark} />
      {spread ? (
        agenda(batches, true)
      ) : (
        <Tabs label={batchesLabel} items={batches} value={batch.id} onChange={choose}>
          {agenda([batch], false)}
        </Tabs>
      )}
      <ScheduleNotes localTime={localTime} notes={notes} localShown={showsLocal(batches, zone.offset, viewer)} />
    </Section>
  );
}
