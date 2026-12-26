import { z } from 'astro/zod';

/* A day as a file writes it, 2026-12-08. A YAML reader may hand it over already as a date. */

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

/** The text of a day, or null if the text isn't a real day (2027-02-30 is not). */
export function dayText(value) {
  if (value instanceof Date) return Number.isNaN(+value) ? null : value.toISOString().slice(0, 10);
  const m = DAY.exec(String(value));
  if (!m) return null;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.toISOString().slice(0, 10) === value ? value : null;
}

/** Tomorrow's date in UTC: where the world's first morning already is, so a talk put up this
    morning in India isn't called a day too early. */
export const lastDay = () => new Date(Date.now() + DAY_MS).toISOString().slice(0, 10);

/** A real day, written like "2026-12-08", not after today. */
export const day = z
  .union([z.string(), z.date()], { error: 'is a day, like "2026-12-08"' })
  .transform((value, ctx) => {
    const text = dayText(value);
    if (!text) {
      // 15-05-2026 (the day first, as it is said in India), 2026-5-15, 2026/05/15
      const text = String(value).trim();
      const [, d1, m1, y1] = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(text) ?? [];
      const [, y2, m2, d2] = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text) ?? [];
      const pad = (n) => String(n).padStart(2, '0');
      const instead = y1 ? dayText(`${y1}-${pad(m1)}-${pad(d1)}`) : y2 ? dayText(`${y2}-${pad(m2)}-${pad(d2)}`) : null;
      ctx.addIssue({ code: 'custom', message: `is "${value}", which is not a day. A day is written year first, like "2026-12-08".${instead ? ` Did you mean "${instead}"?` : ''}` });
      return z.NEVER;
    }
    if (text > lastDay()) {
      ctx.addIssue({ code: 'custom', message: `is ${text}, which is still to come. A talk is dated the day it was put up` });
      return z.NEVER;
    }
    return text;
  });
