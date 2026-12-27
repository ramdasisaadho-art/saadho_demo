/* How far a press goes on, and what it leads to. Of a list as src/lib/talks/times.js tells it. */

/** How many talks a press adds. */
export const STEP = 12;
/** So few that a press of their own would be a poor one: they come with those before them (as in times.js). */
const A_FEW = 3;

const holding = (list, at) => list.find((time) => at < time.at + time.count);

/** How many stand on show, counted from the newest of all, once a step is added to `end`: a step goes no further than the
    end of a year, so what comes next is a chapter, and takes in the last few of one. */
export function stepTo({ times, total }, end, step = STEP) {
  const year = holding(times, end);
  const stop = year ? year.at + year.count : total;
  return end + step + A_FEW >= stop ? stop : end + step;
}

/** The same in whole months, as many as it takes to be worth a press: { to, last: the last of them }. */
export function monthsTo({ times, total }, end, enough = 6) {
  const year = holding(times, end);
  if (!year) return { to: total, last: null };
  const months = year.months.filter((month) => month.at + month.count > end);
  let last = months.find((month) => month.at + month.count - end >= enough) ?? months.at(-1);
  // What is left of the year isn't left alone
  if (year.at + year.count - (last.at + last.count) <= A_FEW) last = months.at(-1);
  return { to: last.at + last.count, last };
}

/**
 * What comes after `end` talks, null where nothing does or the list has no years:
 *   time     "2025" where a year begins, else the month, "2026-10"
 *   begins   it is a year that begins
 *   year, month   the two it is in, of `times`
 */
export function nextOf({ times }, end) {
  const year = holding(times, end);
  if (!year) return null;
  const month = holding(year.months, end);
  const begins = year.at === end;
  return { time: begins ? year.key : month.key, begins, year, month };
}

/** The year a list has come to with `end` talks, "2026": that of the last of them. */
export const yearOf = ({ times }, end) => holding(times, end - 1)?.key;

const LONG = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });
/** A time by its own name, the year being plain: "2025", "October". */
export const nameOf = (time) => (time.length === 4 ? time : LONG.format(new Date(time)));
