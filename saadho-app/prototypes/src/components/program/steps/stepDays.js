/* The days a steps section runs over (its `span`) and the days each step falls on (`on`), worked
   out for the designs that draw them: a calendar of the span, a step's time in words or as a
   figure to set large, the span as a ribbon of each step's days, and the whole of it as one
   sentence for screen readers. Dates are the program's calendar days, read
   as UTC days (scheduleFormat.js), so they never shift with the reader's zone. */
import { datesOf, dateOf, formatDates } from '../schedule/scheduleFormat.js';

const DAY_MS = 86400000;
// Marks this far past the span's end are still drawn (the night after the last day); later
// ones would leave a stretch of empty weeks, and are only said in words
const AFTER = 7;

const SHORT = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const LONG = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const FULL = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const DAY_SHORT = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
const COUNTS = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten' };
const WEEKDAY = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short' });
const WEEKDAY_LONG = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long' });

/** Which day of the span an ISO date is (0 is the first; negative before it). */
const dayOf = (span, iso) => Math.round((dateOf(iso) - dateOf(span.start)) / DAY_MS);
const dateAt = (span, day) => new Date(dateOf(span.start).getTime() + day * DAY_MS);

/**
 * The span as a calendar: weeks of seven days from its first, each day with the step it
 * belongs to (the first step whose `on` names it), and after the last day only the days a
 * step names (up to a week on). The weekdays head the columns; each week is labelled by the
 * date it starts on.
 * Returns { weekdays: string[7], weeks: { label, days: ({ day, step? } | null)[] }[] }.
 */
export function calendarOf(span, steps) {
  const marked = new Map();
  steps.forEach((s, i) =>
    s.on?.forEach((iso) => {
      const day = dayOf(span, iso);
      if (day >= 0 && day < span.days + AFTER && !marked.has(day)) marked.set(day, i);
    }),
  );
  const last = Math.max(span.days - 1, ...marked.keys());
  const weeks = [];
  for (let start = 0; start <= last; start += 7) {
    const days = Array.from({ length: 7 }, (_, k) => {
      const day = start + k;
      if (day > last || (day >= span.days && !marked.has(day))) return null;
      return { day, step: marked.get(day) };
    });
    weeks.push({ label: SHORT.format(dateAt(span, start)), days });
  }
  const weekdays = Array.from({ length: 7 }, (_, k) => WEEKDAY.format(dateAt(span, k)).slice(0, 2));
  return { weekdays, weeks };
}

/**
 * When a step happens, in a few words for a small label: "Day 1 · Sat 23 Jan" (one day in the span),
 * "Sat 6 Mar" (one day outside it), "Five Sundays · 31 Jan, 7, 14, 21, 28 Feb" (several, sharing a
 * weekday), "Days 1 – 42 · 23 Jan – 5 Mar" (none: it runs through the span). Empty when there's nothing to say.
 */
export function whenOf(step, span) {
  const on = step.on ?? [];
  if (!on.length) {
    if (!span) return '';
    return `Days 1 – ${span.days} · ${SHORT.format(dateOf(span.start))} – ${SHORT.format(dateAt(span, span.days - 1))}`;
  }
  if (on.length === 1) {
    const day = span ? dayOf(span, on[0]) : -1;
    const date = DAY_SHORT.format(dateOf(on[0]));
    return day >= 0 && day < span.days ? `Day ${day + 1} · ${date}` : date;
  }
  const dates = on.map(dateOf);
  // Every day is named, the month said once where they run on within it: "31 Jan, 7, 14, 21, 28 Feb"
  const days = datesOf(on).days;
  const weekdays = new Set(dates.map((d) => WEEKDAY_LONG.format(d)));
  const count = COUNTS[on.length] ?? String(on.length);
  return weekdays.size === 1 ? `${count} ${WEEKDAY_LONG.format(dates[0])}s · ${days}` : days;
}

/**
 * The calendar in words, for screen readers: "42 days, from Saturday, 23 January to Friday,
 * 5 March. Receive the Meditation: Saturday, 23 January. …", each step with its days.
 */
export function describeDays(span, steps) {
  const from = FULL.format(dateOf(span.start));
  const to = FULL.format(dateAt(span, span.days - 1));
  const parts = [span.days === 1 ? `One day: ${from}.` : `${span.days} days, from ${from} to ${to}.`];
  for (const s of steps) if (s.on) parts.push(`${s.title}: ${formatDates(s.on)}.`);
  return parts.join(' ');
}

const DAY_OF_MONTH = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric' });
const MONTH = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long' });

/**
 * When a step happens, as a figure a design may set large: a number, with the word that says
 * what it counts on the side English puts it, kept apart so the two can be sized apart, and a
 * quiet line of its dates.
 *   one day in the span        Day | 1          23 Jan
 *   none: it runs through it   Days | 1–42      23 Jan – 5 Mar
 *   several days               5 | Sundays      31 Jan – 28 Feb   (5 | days, weekdays apart)
 *   one day outside the span   6 | March        Saturday, after Day 42
 * Returns { before?, number, after?, dates }, or null when there's nothing to say.
 */
export function figureOf(step, span) {
  const on = step.on ?? [];
  if (!on.length) {
    if (!span) return null;
    const first = SHORT.format(dateOf(span.start));
    if (span.days === 1) return { before: 'Day', number: '1', dates: first };
    return { before: 'Days', number: `1–${span.days}`, dates: `${first} – ${SHORT.format(dateAt(span, span.days - 1))}` };
  }
  const dates = on.map(dateOf);
  if (on.length === 1) {
    const day = span ? dayOf(span, on[0]) : -1;
    if (span && day >= 0 && day < span.days) return { before: 'Day', number: String(day + 1), dates: SHORT.format(dates[0]) };
    const weekday = WEEKDAY_LONG.format(dates[0]);
    return {
      number: DAY_OF_MONTH.format(dates[0]),
      after: MONTH.format(dates[0]),
      dates: span && day >= span.days ? `${weekday}, after Day ${span.days}` : weekday,
    };
  }
  const weekdays = new Set(dates.map((d) => WEEKDAY_LONG.format(d)));
  return {
    number: String(on.length),
    after: weekdays.size === 1 ? `${WEEKDAY_LONG.format(dates[0])}s` : 'days',
    dates: `${SHORT.format(dates[0])} – ${SHORT.format(dates[dates.length - 1])}`,
  };
}

/**
 * The span as a ribbon of days, for a design that draws each step's days along it: the days
 * in weeks from the first; for each step, the days of the span it falls on (`own`, a Set) or
 * whether it runs through them all (`whole`, a step without days of its own); and after the
 * last week the days past the span a step names (up to a week on: the night after the last
 * day), each with its step and that step's marker.
 * Returns { weeks: number[][], own: Set<number>[], whole: boolean[], after: { day, step, mark }[] }.
 */
export function ribbonOf(span, steps) {
  const weeks = [];
  for (let start = 0; start < span.days; start += 7) {
    weeks.push(Array.from({ length: Math.min(7, span.days - start) }, (_, k) => start + k));
  }
  const after = new Map();
  steps.forEach((s, i) =>
    s.on?.forEach((iso) => {
      const day = dayOf(span, iso);
      if (day >= span.days && day < span.days + AFTER && !after.has(day)) after.set(day, { day, step: i, mark: s.mark ?? 'dot' });
    }),
  );
  return {
    weeks,
    own: steps.map((s) => new Set((s.on ?? []).map((iso) => dayOf(span, iso)).filter((d) => d >= 0 && d < span.days))),
    whole: steps.map((s) => !s.on?.length),
    after: [...after.values()].sort((a, b) => a.day - b.day),
  };
}
