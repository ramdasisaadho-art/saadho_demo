/* The days a steps section runs over (its `span`) and the days each step falls on (`on`), worked
   out for the designs that draw them: a calendar of the span, a step's time in words, and the
   whole of it as one sentence for screen readers. Dates are the program's calendar days, read
   as UTC days (scheduleFormat.js), so they never shift with the reader's zone. */
import { dateOf, formatDates } from '../schedule/scheduleFormat.js';

const DAY_MS = 86400000;
// Marks this far past the span's end are still drawn (the night after the last day); later
// ones would leave a stretch of empty weeks, and are only said in words
const AFTER = 7;

const SHORT = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const LONG = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const FULL = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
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
 * When a step happens, in a few words for a small label: "Day 1 · 23 Jan" (one day in the
 * span), "6 March" (one day outside it), "Sundays · 31 Jan – 28 Feb" (several, sharing a
 * weekday), "Days 1 – 42" (none: it runs through the span). Empty when there's nothing to say.
 */
export function whenOf(step, span) {
  const on = step.on ?? [];
  if (!on.length) return span ? `Days 1 – ${span.days}` : '';
  if (on.length === 1) {
    const day = span ? dayOf(span, on[0]) : -1;
    return day >= 0 && day < span.days ? `Day ${day + 1} · ${SHORT.format(dateOf(on[0]))}` : LONG.format(dateOf(on[0]));
  }
  const dates = on.map(dateOf);
  const range = `${SHORT.format(dates[0])} – ${SHORT.format(dates[dates.length - 1])}`;
  const weekdays = new Set(dates.map((d) => WEEKDAY_LONG.format(d)));
  return weekdays.size === 1 ? `${WEEKDAY_LONG.format(dates[0])}s · ${range}` : range;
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
