/* The closing's count of days to a date: whole calendar days from the viewer's own today, and
   that count in words, as the browser's language says it ("in 37 days", "tomorrow", "today"). */

const DAY = 24 * 60 * 60 * 1000;

/** Whole days from `now`'s calendar day, where the viewer is, to `iso` (YYYY-MM-DD): 0 on
    the day itself, negative once it has passed. */
export function daysUntil(iso, now = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
}

const formats = new Map();

/** `days` from today in words, in the page's language: "in 37 days", "tomorrow", "today". */
export function inDays(days, locale = document.documentElement.lang || 'en') {
  if (!formats.has(locale)) formats.set(locale, new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }));
  return formats.get(locale).format(days, 'day');
}
