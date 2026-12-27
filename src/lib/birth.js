/*
  A date of birth as people type it, in three parts: { day: '24', month: '3', year: '1984' }. Its month may be a figure
  or a word ("mar", "March"), and is shown as a word once it is there, so that nobody has to wonder which of two figures
  is the month.
*/
export const NO_BIRTH = { day: '', month: '', year: '' };
const PARTS = Object.keys(NO_BIRTH);
const OLDEST = 120;

const MONTHS = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date(2000, i)));

const numberIn = (text) => (/^\d+$/.test(text.trim()) ? Number(text) : NaN);

/** 1 to 12, of "3", "03", "mar" or "March"; else NaN. */
function monthIn(text) {
  const word = text.trim().toLowerCase().replace(/\.$/, '');
  if (word.length >= 3) {
    const i = MONTHS.findIndex((month) => month.toLowerCase().startsWith(word) || (word === 'sept' && month === 'September'));
    return i < 0 ? NaN : i + 1;
  }
  const n = numberIn(text);
  return n >= 1 && n <= 12 ? n : NaN;
}

/** "84" is 1984, and "05" 2005: the latest such year that has been. */
function yearIn(text) {
  const n = numberIn(text);
  if (text.trim().length !== 2 || Number.isNaN(n)) return n;
  const now = new Date().getFullYear();
  const century = now - (now % 100);
  return century + n > now ? century - 100 + n : century + n;
}

/** The same date, tidily written: the month as a word, the year in full. What isn't understood stays as it was typed. */
export function tidyBirth({ day, month, year }) {
  const m = monthIn(month);
  const y = yearIn(year);
  return {
    day: day.trim().replace(/^0(?=\d)/, ''),
    month: m ? MONTHS[m - 1] : month.trim(),
    year: y ? String(y) : year.trim(),
  };
}

/** What isn't right yet: { error: 'missing' | 'invalid', part: the first part it is about }; nothing if it is a real day, in the past. */
export function birthFault(birth) {
  const empty = PARTS.find((part) => !birth[part].trim());
  if (empty) return { error: 'missing', part: empty };
  const [day, month, year] = [numberIn(birth.day), monthIn(birth.month), yearIn(birth.year)];
  if (!month) return { error: 'invalid', part: 'month' };
  const today = new Date();
  if (!(year >= today.getFullYear() - OLDEST && year <= today.getFullYear())) return { error: 'invalid', part: 'year' };
  const date = new Date(year, month - 1, day);
  if (!day || date.getMonth() !== month - 1) return { error: 'invalid', part: 'day' };
  return date > today ? { error: 'invalid', part: 'year' } : undefined;
}

/** "1984-03-24", of one without a fault. */
export const birthDate = (birth) => [String(yearIn(birth.year)), monthIn(birth.month), numberIn(birth.day)].map((n) => String(n).padStart(2, '0')).join('-');
