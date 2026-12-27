import { PHONE } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';
import { words } from '../tools/shared/useSubjects.js';

const BEADS = 6;

/**
 * The row as it rests, in each of its homes. What is chosen and isn't one of its words has a place all the same: on the
 * paper the last word gives it its own, on the painting the last bead, "Every subject", takes its name.
 * Returns { row, pen: the one on show, all: [the way back], where the row has one, every: the last word (Chooser) }
 */
export function useRest(data, chosen, beads) {
  const phone = useMediaQuery(PHONE);
  const small = useMediaQuery('(max-width: 899px)');
  const { every } = words.subjects;
  const named = (key) => ({ key, name: words.short[key] ?? data.one(key).name });
  if (beads) {
    const row = words.first.slice(0, BEADS).map(named);
    const isIn = row.some(({ key }) => key === chosen);
    return { row, pen: chosen, all: [], every: chosen && !isIn ? { name: data.one(chosen).name, key: chosen } : { name: every } };
  }
  const all = { key: 'all', name: words.line.all };
  const own = words.line.words.slice(0, phone ? 3 : small ? 7 : 8).map(named);
  const isIn = !chosen || own.some(({ key }) => key === chosen);
  const row = isIn ? own : [...own.slice(0, phone ? 1 : -1), { key: chosen, name: data.one(chosen).name }];
  return { row: [all, ...row], pen: chosen ?? 'all', all: [all], every: { name: every, short: words.line.more } };
}
